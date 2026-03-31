const links = document.querySelectorAll("[data-link]");
const sections = Array.from(document.querySelectorAll("[data-section]"));
const status = document.getElementById("status-text");
const mobileSectionIndex = document.getElementById("mobile-section-index");
const mobileSectionTitle = document.getElementById("mobile-section-title");
const mobileBar = document.querySelector(".mobile-bar");
const mobileSwitch = document.querySelector(".mobile-switch");
const railNav = document.querySelector(".rail-nav");
const initialSectionId = sections[0]?.getAttribute("id") ?? "dock";
const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

let activeSectionId = "";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (start, end, progress) => start + (end - start) * progress;

const sectionMeta = new Map(
  sections.map(section => [
    section.getAttribute("id"),
    {
      index: section.getAttribute("data-section-index") ?? "",
      title: section.getAttribute("data-section-title") ?? "",
      status: section.getAttribute("data-section-status") ?? "",
    },
  ]),
);

const initCardCarousels = () => {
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

const scrollMobileNavToActive = id => {
  if (!mobileSwitch || !window.matchMedia("(max-width: 1120px)").matches) {
    return;
  }

  const activeMobileLink = mobileSwitch.querySelector(
    `.mobile-link[data-link="${id}"]`,
  );

  if (!activeMobileLink) return;

  const targetLeft =
    activeMobileLink.offsetLeft -
    (mobileSwitch.clientWidth - activeMobileLink.clientWidth) / 2;

  mobileSwitch.scrollTo({
    left: Math.max(0, targetLeft),
    behavior: reduceMotionQuery.matches ? "auto" : "smooth",
  });
};

const scrollRailToActive = id => {
  if (!railNav || window.matchMedia("(max-width: 1120px)").matches) {
    return;
  }

  if (railNav.scrollHeight <= railNav.clientHeight + 1) {
    return;
  }

  const railLinks = Array.from(railNav.querySelectorAll(".rail-link"));
  const activeRailLink = railLinks.find(
    link => link.getAttribute("data-link") === id,
  );
  const activeIndex = railLinks.indexOf(activeRailLink);
  const maxTop = railNav.scrollHeight - railNav.clientHeight;

  if (!activeRailLink) return;

  if (activeIndex === 0) {
    railNav.scrollTo({
      top: 0,
      behavior: reduceMotionQuery.matches ? "auto" : "smooth",
    });
    return;
  }

  if (activeIndex === railLinks.length - 1) {
    railNav.scrollTo({
      top: Math.max(0, maxTop),
      behavior: reduceMotionQuery.matches ? "auto" : "smooth",
    });
    return;
  }

  const railRect = railNav.getBoundingClientRect();
  const linkRect = activeRailLink.getBoundingClientRect();
  const visibilityPadding = 12;
  const visibleTop = railRect.top + visibilityPadding;
  const visibleBottom = railRect.bottom - visibilityPadding;

  if (
    linkRect.top >= visibleTop &&
    linkRect.bottom <= visibleBottom
  ) {
    return;
  }

  let targetTop = railNav.scrollTop;

  if (linkRect.top < visibleTop) {
    targetTop -= visibleTop - linkRect.top;
  } else if (linkRect.bottom > visibleBottom) {
    targetTop += linkRect.bottom - visibleBottom;
  }

  railNav.scrollTo({
    top: clamp(targetTop, 0, Math.max(0, maxTop)),
    behavior: reduceMotionQuery.matches ? "auto" : "smooth",
  });
};

const updateActiveSection = (
  id,
  { scrollMobileNav = true, scrollRailNav = true } = {},
) => {
  const meta = sectionMeta.get(id);
  const isSameSection = id === activeSectionId;

  if (!meta) return;

  if (!isSameSection) {
    activeSectionId = id;

    links.forEach(link => {
      link.classList.toggle("active", link.getAttribute("data-link") === id);
    });

    if (status) {
      status.textContent = meta.status;
    }

    if (mobileSectionIndex) {
      mobileSectionIndex.textContent = meta.index;
    }

    if (mobileSectionTitle) {
      mobileSectionTitle.textContent = meta.title;
    }
  }

  if (scrollMobileNav) {
    scrollMobileNavToActive(id);
  }

  if (scrollRailNav) {
    scrollRailToActive(id);
  }
};

const getScrollOffset = () => {
  if (window.matchMedia("(max-width: 1120px)").matches) {
    return (mobileBar?.getBoundingClientRect().height ?? 0) + 28;
  }

  return 112;
};

const getDocumentProgress = () => {
  const maxScroll =
    document.documentElement.scrollHeight - window.innerHeight;

  if (maxScroll <= 0) {
    return 0;
  }

  return clamp(window.scrollY / maxScroll, 0, 1);
};

const getDetectionLineY = () => {
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight || 0;
  const headerOffset = getScrollOffset();
  const topLine = clamp(
    Math.max(headerOffset + 24, viewportHeight * 0.18),
    0,
    viewportHeight * 0.45,
  );
  const middleLine = viewportHeight * 0.5;
  const bottomLine = viewportHeight * 0.82;
  const progress = getDocumentProgress();

  if (progress <= 0.5) {
    return lerp(topLine, middleLine, progress / 0.5);
  }

  return lerp(middleLine, bottomLine, (progress - 0.5) / 0.5);
};

const getCurrentSectionId = () => {
  const lineY = getDetectionLineY();
  let currentId = sections[0]?.getAttribute("id") ?? initialSectionId;

  sections.forEach(section => {
    const rect = section.getBoundingClientRect();
    const id = section.getAttribute("id");

    if (!id) return;

    if (rect.top <= lineY && rect.bottom > lineY) {
      currentId = id;
      return;
    }

    if (rect.top <= lineY) {
      currentId = id;
    }
  });

  return currentId;
};

let ticking = false;

const syncSectionState = () => {
  ticking = false;
  updateActiveSection(getCurrentSectionId());
};

const requestSyncSectionState = () => {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(syncSectionState);
};

links.forEach(link => {
  link.addEventListener("click", () => {
    const id = link.getAttribute("data-link");
    if (!id) return;
    updateActiveSection(id, {
      scrollMobileNav: false,
      scrollRailNav: false,
    });
  });
});

window.addEventListener("scroll", requestSyncSectionState, {
  passive: true,
});
window.addEventListener("resize", requestSyncSectionState);
window.addEventListener("load", requestSyncSectionState);

requestSyncSectionState();

initCardCarousels();
