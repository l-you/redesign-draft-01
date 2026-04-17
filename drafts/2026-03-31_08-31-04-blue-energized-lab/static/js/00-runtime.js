/* Shared runtime: mutable UI state, motion preferences, and scrolling helpers. */

(() => {
  const Draft = window.RevoDraft || (window.RevoDraft = {});
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scrollAnimations = new WeakMap();

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (start, end, progress) => start + (end - start) * progress;
  const easeOutCubic = progress => 1 - Math.pow(1 - progress, 3);

  const stopScrollAnimation = target => {
    const frame = scrollAnimations.get(target);

    if (typeof frame === "number") {
      window.cancelAnimationFrame(frame);
      scrollAnimations.delete(target);
    }
  };

  const animateAxisScroll = (target, axis, value, duration) => {
    if (!target) return;

    stopScrollAnimation(target);

    const read = axis === "left" ? () => target.scrollLeft : () => target.scrollTop;
    const write =
      axis === "left"
        ? next => {
            target.scrollLeft = next;
          }
        : next => {
            target.scrollTop = next;
          };
    const start = read();
    const destination = Math.round(value);

    if (
      reduceMotionQuery.matches ||
      duration <= 0 ||
      Math.abs(destination - start) < 1
    ) {
      write(destination);
      return;
    }

    const startedAt = window.performance.now();

    const tick = now => {
      const progress = clamp((now - startedAt) / duration, 0, 1);
      write(lerp(start, destination, easeOutCubic(progress)));

      if (progress < 1) {
        scrollAnimations.set(target, window.requestAnimationFrame(tick));
        return;
      }

      write(destination);
      scrollAnimations.delete(target);
    };

    scrollAnimations.set(target, window.requestAnimationFrame(tick));
  };

  const animateWindowScrollTo = (top, duration) => {
    const scrollRoot = document.scrollingElement || document.documentElement;
    const start = window.scrollY;
    const destination = Math.max(0, Math.round(top));

    stopScrollAnimation(scrollRoot);

    if (
      reduceMotionQuery.matches ||
      duration <= 0 ||
      Math.abs(destination - start) < 1
    ) {
      window.scrollTo({
        top: destination,
        behavior: "auto",
      });
      return;
    }

    const startedAt = window.performance.now();

    const tick = now => {
      const progress = clamp((now - startedAt) / duration, 0, 1);
      const next = lerp(start, destination, easeOutCubic(progress));

      window.scrollTo({
        top: next,
        behavior: "auto",
      });

      if (progress < 1) {
        scrollAnimations.set(scrollRoot, window.requestAnimationFrame(tick));
        return;
      }

      window.scrollTo({
        top: destination,
        behavior: "auto",
      });
      scrollAnimations.delete(scrollRoot);
    };

    scrollAnimations.set(scrollRoot, window.requestAnimationFrame(tick));
  };

  Draft.constants = {
    MOBILE_NAV_SCROLL_DURATION: 140,
    RAIL_NAV_SCROLL_DURATION: 160,
    DESKTOP_RAIL_CONDENSE_SCROLL_Y: 12,
    SECTION_JUMP_SCROLL_DURATION: 260,
    MOBILE_BAR_CONDENSE_SCROLL_Y: 12,
  };

  Draft.state = {
    activeSectionId: "",
    heroLensMode: "overview",
    heroLensSelectedBranchId: "",
    heroLensSectionBranchId: "",
    heroLensPreviewBranchId: "",
    heroLensLastTrigger: null,
  };

  Draft.utils = {
    animateAxisScroll,
    animateWindowScrollTo,
    clamp,
    easeOutCubic,
    lerp,
    reduceMotionQuery,
    stopScrollAnimation,
  };
})();
