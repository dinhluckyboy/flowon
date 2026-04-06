function Flowon(selector, option = {}) {
  this._container = document.querySelector(selector);
  if (!this._container) {
    console.error(`${selector} not found`);
  }
  this._opt = Object.assign(
    {
      numberSliders: 1,
      loop: false,
    },
    option
  );
  this._sliders = Array.from(this._container.children);
  this._init();
  this._currentIndex = this._opt.loop ? this._opt.numberSliders : 0;
  this._moveSliders();
}

Flowon.prototype._init = function () {
  this._container.classList.add("flowon-wrapper"); // add class wrapper
  this._createTrack(); // create track
  this._createButton(); // create button
};

Flowon.prototype._createTrack = function () {
  // create track
  this._track = document.createElement("div");
  this._track.classList.add("flowon-track");

  // add slider to track
  this._sliders.forEach((slider) => {
    slider.classList.add("flowon-slider");
    slider.style.flexBasis = `calc(100% / ${this._opt.numberSliders})`;
    // this._track.appendChild(slider);
  });

  // clone node

  this._slidersHead = this._sliders
    .slice(-3)
    .map((slider) => slider.cloneNode(true)); // head

  this._slidersTail = this._sliders
    .slice(0, 3)
    .map((slider) => slider.cloneNode(true)); // tail

  // merged
  this._sliders = [
    ...this._slidersHead,
    ...this._sliders,
    ...this._slidersTail,
  ];
  this._sliders.forEach((slider) => this._track.appendChild(slider));

  // append
  this._container.appendChild(this._track);
};

Flowon.prototype._createButton = function () {
  // create btn
  this._prevBtn = document.createElement("button");
  this._nextBtn = document.createElement("button");

  // add class
  this._prevBtn.classList.add("flowon-btn");
  this._nextBtn.classList.add("flowon-btn");
  this._prevBtn.classList.add("flowon-btn__prev");
  this._nextBtn.classList.add("flowon-btn__next");

  // set content
  this._prevBtn.textContent = "<";
  this._nextBtn.textContent = ">";

  // add to container
  this._container.append(this._prevBtn, this._nextBtn);

  // add event click
  this._prevBtn.onclick = () => {
    this._handleClickButton(-1);
  };
  this._nextBtn.onclick = () => {
    this._handleClickButton(1);
  };
};

Flowon.prototype._handleClickButton = function (step) {
  if (this._isAnimating) return;
  this._isAnimating = true;
  const maxIndex = this._sliders.length - this._opt.numberSliders;
  // init current index
  if (this._opt.loop) {
    this._currentIndex = this._currentIndex + step;
    // this._currentIndex =
    //   (this._currentIndex + step + this._sliders.length) % this._sliders.length;
    if (this._currentIndex < 0) {
      this._currentIndex = maxIndex;
    } else if (this._currentIndex > maxIndex) {
      this._currentIndex = 0;
    }
    this._track.ontransitionend = () => {
      console.log("end");

      if (this._currentIndex <= 0) {
        this._currentIndex = maxIndex - this._opt.numberSliders;
      } else if (this._currentIndex >= maxIndex) {
        this._currentIndex = this._opt.numberSliders;
      }
      this._moveSliders(true);
      this._isAnimating = false;
    };
  } else {
    this._currentIndex = this._currentIndex + step;

    // current index always > 0 && < this._sliders.length - this._opt.numberSliders
    if (this._currentIndex < 0) {
      this._currentIndex = 0;
    } else if (
      this._currentIndex >
      this._sliders.length - this._opt.numberSliders
    ) {
      this._currentIndex = this._sliders.length - this._opt.numberSliders;
    } // no loop
  }

  // move slide
  this._moveSliders();
};

Flowon.prototype._moveSliders = function (instance = false) {
  console.log(this._currentIndex);
  const percentage = -this._currentIndex * (100 / this._opt.numberSliders);
  this._track.style.transition = instance ? `none` : `transform 0.3s ease`;
  this._track.style.transform = `translateX(${percentage}%)`;
};

// 4 5 6 1 2 3 4 5 6 1 2 3
// 0 1 2 3 4 5 6 7 8 9 10 11
