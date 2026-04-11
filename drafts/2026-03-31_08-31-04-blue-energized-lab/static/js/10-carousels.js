/* Carousel setup: initializes Swiper boards without coupling them to section state. */

(() => {
  const Draft = window.RevoDraft;

  if (!Draft) return;

  const { reduceMotionQuery } = Draft.utils;

  Draft.initCardCarousels = () => {
    if (typeof Swiper === "undefined") return;

    const carousels = Array.from(document.querySelectorAll("[data-cards-carousel]"));

    carousels.forEach(carousel => {
      const section = carousel.closest("[data-section]");
      const nextEl = section?.querySelector("[data-carousel-next]");
      const prevEl = section?.querySelector("[data-carousel-prev]");
      const scrollbarEl = carousel.querySelector("[data-carousel-scrollbar]");
      const label = carousel.getAttribute("data-carousel-label") ?? "section";

      const options = {
        slidesPerView: 1,
        slidesPerGroup: 1,
        spaceBetween: 16,
        speed: reduceMotionQuery.matches ? 0 : 450,
        watchOverflow: true,
        roundLengths: true,
        grabCursor: true,
        threshold: 6,
        observer: true,
        observeParents: true,
        resizeObserver: true,
        keyboard: {
          enabled: true,
          onlyInViewport: true,
        },
        a11y: {
          enabled: true,
          prevSlideMessage: `Previous ${label} items`,
          nextSlideMessage: `Next ${label} items`,
        },
        breakpoints: {
          720: {
            slidesPerView: 2,
            spaceBetween: 18,
          },
          1280: {
            slidesPerView: 3,
            spaceBetween: 20,
          },
        },
      };

      if (nextEl && prevEl) {
        options.navigation = {
          nextEl,
          prevEl,
        };
      }

      if (scrollbarEl) {
        options.scrollbar = {
          el: scrollbarEl,
          draggable: true,
        };
      }

      try {
        new Swiper(carousel, options);
      } catch (error) {
        console.error("Failed to initialize carousel", error);
      }
    });
  };
})();
