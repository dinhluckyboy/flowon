function Flowon(selector, option = {}) {
  this._container = document.querySelector(selector);
  if (!this._container) {
    console.error(`${selector} not found`);
  }
  this._opt = Object.assign(
    {
      numberSliders: 1,
      loop: false,
      speed: 300,
      nav: true,
      controls: true,
      controlsText: ["<", ">"],
      preBtnCustom: null,
      nextBtnCustom: null,
      slideBy: 1,
      autoplay: false,
      autoplayTimeout: 3000, // default 3s
      autoplayHoverPause: false, // default false
    },
    option
  );
  this._sliders = Array.from(this._container.children);
  this._realSliders = this._sliders.length; // real slider

  this._init();
  this._currentIndex = this._opt.loop ? this._opt.numberSliders : 0;
  this._moveSliders();
}

Flowon.prototype._init = function () {
  this._container.classList.add("flowon-wrapper"); // add class wrapper
  this._createContent(); // create content
  this._createTrack(); // create track

  if (this._opt.controls) {
    this._createButton(); // create button
  }

  if (this._opt.nav) {
    this._createNav(); // create nav
  }

  // autoplay
  if (this._opt.autoplay) {
    this._startAutoplay();

    // stop auto play
    if (this._opt.autoplayHoverPause) {
      this._container.onmouseenter = () => {
        this._stopAutoplay();
        // console.log("pause");
      };
      this._container.onmouseleave = () => {
        this._startAutoplay();
      };
    }
  }
};

Flowon.prototype._createContent = function () {
  this._content = document.createElement("div");
  this._content.classList.add("flowon-content");
  this._container.appendChild(this._content); // append content to container
};

Flowon.prototype._createTrack = function () {
  // create track
  this._track = document.createElement("div");
  this._track.classList.add("flowon-track");

  // clone node
  if (this._opt.loop) {
    this._numberClones = this._opt.numberSliders + this._opt.slideBy;
    this._slidersHead = this._sliders
      .slice(-`${this._opt.numberSliders}`)
      .map((slider) => slider.cloneNode(true)); // head

    this._slidersTail = this._sliders
      .slice(0, `${this._opt.numberSliders}`)
      .map((slider) => slider.cloneNode(true)); // tail

    // merged
    this._sliders = [
      ...this._slidersHead,
      ...this._sliders,
      ...this._slidersTail,
    ];
  }

  // add slider to track
  this._sliders.forEach((slider) => {
    slider.classList.add("flowon-slider");
    slider.style.flexBasis = `calc(100% / ${this._opt.numberSliders})`;
    this._track.appendChild(slider);
  });

  // append content
  this._content.appendChild(this._track);
};

Flowon.prototype._createButton = function () {
  // create btn
  this._prevBtn = this._opt.preBtnCustom
    ? document.getElementById(this._opt.preBtnCustom)
    : document.createElement("button");
  this._nextBtn = this._opt.nextBtnCustom
    ? document.getElementById(this._opt.nextBtnCustom)
    : document.createElement("button");

  if (!this._opt.preBtnCustom) {
    // add class
    this._prevBtn.classList.add("flowon-btn");
    this._prevBtn.classList.add("flowon-btn__prev");

    // set content
    this._prevBtn.textContent = this._opt.controlsText[0];

    // add to container
    this._content.append(this._prevBtn);
  }
  if (!this._opt.nextBtnCustom) {
    // add class
    this._nextBtn.classList.add("flowon-btn");
    this._nextBtn.classList.add("flowon-btn__next");

    // set content
    this._nextBtn.textContent = this._opt.controlsText[1];

    // add to container
    this._content.append(this._nextBtn);
  }

  // add event click
  const step =
    this._opt.slideBy === "page" ? this._opt.numberSliders : this._opt.slideBy;
  this._prevBtn.onclick = () => {
    this._handleClickButton(-`${step}`);
  };
  this._nextBtn.onclick = () => {
    this._handleClickButton(step);
  };
};

Flowon.prototype._handleClickButton = function (step) {
  // Fix the continuous clicking error.
  if (this._isAnimating) return;
  this._isAnimating = true;

  const maxIndex = this._sliders.length - this._opt.numberSliders;

  this._currentIndex = this._currentIndex + step; // init current index
  if (this._currentIndex < 0) {
    this._currentIndex = 0;
  } else if (this._currentIndex > maxIndex) {
    this._currentIndex = maxIndex;
  }

  // handle loop
  setTimeout(() => {
    // ...
    if (this._opt.loop) {
      if (this._currentIndex < this._opt.numberSliders) {
        this._currentIndex = this._currentIndex + this._realSliders;
        this._moveSliders(true);
      } else if (this._currentIndex > this._realSliders) {
        this._currentIndex = this._currentIndex - this._realSliders;
        this._moveSliders(true);
      }
    }
    this._isAnimating = false; // Fix the continuous clicking error.
  }, this._opt.speed);

  // move slide
  this._moveSliders();
};

Flowon.prototype._moveSliders = function (instance = false) {
  const percentage = -this._currentIndex * (100 / this._opt.numberSliders);
  this._track.style.transition = instance
    ? `none`
    : `transform ${this._opt.speed}ms ease`;
  this._track.style.transform = `translateX(${percentage}%)`;
  if (this._opt.nav && !instance) {
    this._updateNav();
  }
}; // move slider = true => no transition

Flowon.prototype._createNav = function () {
  // create nav
  this._nav = document.createElement("div");
  this._nav.classList.add("flowon-nav");

  this._dots = document.createElement("div");
  this._dots.classList.add("flowon-dots");

  const quantity = Math.ceil(this._realSliders / this._opt.numberSliders); // quantity dots

  for (let i = 0; i < quantity; i++) {
    const dot = document.createElement("div");
    dot.classList.add("flowon-dot");
    if (i === 0) {
      dot.classList.add("flowon-dot--active");
    }
    this._dots.appendChild(dot);

    // handle click dot
    dot.onclick = () => {
      this._currentIndex = this._opt.loop
        ? i * this._opt.numberSliders + this._opt.numberSliders
        : i * this._opt.numberSliders;
      this._moveSliders();
    };
  }

  this._nav.appendChild(this._dots); // append dots to nav
  this._container.appendChild(this._nav); // append nav to container
};

Flowon.prototype._updateNav = function () {
  this._realIndex = this._opt.loop
    ? (this._currentIndex - this._opt.numberSliders + this._realSliders) %
      this._realSliders
    : this._currentIndex;

  const pageIndex = Math.floor(this._realIndex / this._opt.numberSliders);
  this._arrayDots = Array.from(this._dots.children);
  this._arrayDots.forEach((dot, index) => {
    dot.classList.toggle("flowon-dot--active", index === pageIndex);
  });
};

Flowon.prototype._startAutoplay = function () {
  if (this._autoplayTimer) return;

  this._autoplayTimer = setInterval(() => {
    this._handleClickButton(this._opt.slideBy);
  }, this._opt.autoplayTimeout);
};

Flowon.prototype._stopAutoplay = function () {
  clearInterval(this._autoplayTimer);
  this._autoplayTimer = null;
};

// 5 6 1 2 3 4 5 6 1 2
