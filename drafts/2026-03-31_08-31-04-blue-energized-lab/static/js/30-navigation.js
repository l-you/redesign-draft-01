/* Section navigation: active section detection, sticky chrome sync, and anchor scrolling. */

(() => {
  const Draft = window.RevoDraft;

  if (!Draft) return;

  const links = Array.from(document.querySelectorAll("[data-link]"));
  const sections = Array.from(document.querySelectorAll("[data-section]"));
  const status = document.getElementById("status-text");
  const mobileSectionIndex = document.getElementById("mobile-section-index");
  const mobileSectionTitle = document.getElementById("mobile-section-title");
  const mobileSectionInlineIndex = document.getElementById(
    "mobile-section-inline-index",
  );
  const mobileSectionInlineTitle = document.getElementById(
    "mobile-section-inline-title",
  );
  const mobileBar = document.querySelector(".mobile-bar");
  const mobileSwitch = document.querySelector(".mobile-switch");
  const railBrand = document.querySelector(".brand");
  const railNav = document.querySelector(".rail-nav");
  const initialSectionId = sections[0]?.getAttribute("id") ?? "dock";
  const sectionMeta = new Map(
    sections.map(section => [
      section.getAttribute("id"),
      {
        index: section.getAttribute("data-section-index") ?? "",
        number: section.getAttribute("data-section-number") ?? "",
        title: section.getAttribute("data-section-title") ?? "",
        status: section.getAttribute("data-section-status") ?? "",
      },
    ]),
  );
  const state = Draft.state;
  const {
    DESKTOP_RAIL_CONDENSE_SCROLL_Y,
    MOBILE_BAR_CONDENSE_SCROLL_Y,
    MOBILE_NAV_SCROLL_DURATION,
    RAIL_NAV_SCROLL_DURATION,
    SECTION_JUMP_SCROLL_DURATION,
  } = Draft.constants;
  const { animateAxisScroll, animateWindowScrollTo, clamp, lerp } = Draft.utils;
  let ticking = false;

  const syncDesktopRailState = () => {
    const isDesktop = !window.matchMedia("(max-width: 1120px)").matches;
    const shouldCondense =
      isDesktop &&
      (window.scrollY > DESKTOP_RAIL_CONDENSE_SCROLL_Y ||
        state.activeSectionId !== initialSectionId);

    if (!railBrand) return;

    railBrand.classList.toggle("is-condensed", shouldCondense);
  };

  const syncMobileBarState = () => {
    if (!mobileBar) return;

    mobileBar.classList.toggle(
      "is-condensed",
      window.matchMedia("(max-width: 1120px)").matches &&
        window.scrollY > MOBILE_BAR_CONDENSE_SCROLL_Y,
    );
  };

  const scrollMobileNavToActive = id => {
    if (!mobileSwitch || !window.matchMedia("(max-width: 1120px)").matches) {
      return;
    }

    const activeMobileLink = mobileSwitch.querySelector(
      `.nav-item-mobile[data-link="${id}"]`,
    );

    if (!activeMobileLink) return;

    const targetLeft =
      activeMobileLink.offsetLeft -
      (mobileSwitch.clientWidth - activeMobileLink.clientWidth) / 2;

    animateAxisScroll(
      mobileSwitch,
      "left",
      Math.max(0, targetLeft),
      MOBILE_NAV_SCROLL_DURATION,
    );
  };

  const scrollRailToActive = id => {
    if (
      !railNav ||
      window.matchMedia("(max-width: 1120px)").matches
    ) {
      return;
    }

    if (railNav.scrollHeight <= railNav.clientHeight + 1) {
      return;
    }

    const railLinks = Array.from(railNav.querySelectorAll(".nav-item-rail"));
    const activeRailLink = railLinks.find(
      link => link.getAttribute("data-link") === id,
    );
    const activeIndex = railLinks.indexOf(activeRailLink);
    const maxTop = railNav.scrollHeight - railNav.clientHeight;

    if (!activeRailLink) return;

    if (activeIndex === 0) {
      animateAxisScroll(railNav, "top", 0, RAIL_NAV_SCROLL_DURATION);
      return;
    }

    if (activeIndex === railLinks.length - 1) {
      animateAxisScroll(
        railNav,
        "top",
        Math.max(0, maxTop),
        RAIL_NAV_SCROLL_DURATION,
      );
      return;
    }

    const railRect = railNav.getBoundingClientRect();
    const linkRect = activeRailLink.getBoundingClientRect();
    const visibilityPadding = 12;
    const visibleTop = railRect.top + visibilityPadding;
    const visibleBottom = railRect.bottom - visibilityPadding;

    if (linkRect.top >= visibleTop && linkRect.bottom <= visibleBottom) {
      return;
    }

    let targetTop = railNav.scrollTop;

    if (linkRect.top < visibleTop) {
      targetTop -= visibleTop - linkRect.top;
    } else if (linkRect.bottom > visibleBottom) {
      targetTop += linkRect.bottom - visibleBottom;
    }

    animateAxisScroll(
      railNav,
      "top",
      clamp(targetTop, 0, Math.max(0, maxTop)),
      RAIL_NAV_SCROLL_DURATION,
    );
  };

  const updateActiveSection = (
    id,
    { scrollMobileNav = true, scrollRailNav = true } = {},
  ) => {
    const meta = sectionMeta.get(id);
    const isSameSection = id === state.activeSectionId;

    if (!meta) return;

    if (!isSameSection) {
      state.activeSectionId = id;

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

      if (mobileSectionInlineIndex) {
        mobileSectionInlineIndex.textContent = meta.number
          ? `${meta.number} /`
          : "";
      }

      if (mobileSectionInlineTitle) {
        mobileSectionInlineTitle.textContent = meta.title;
      }
    }

    Draft.heroLens?.syncHeroLensBranchFromSection?.(id);
    syncDesktopRailState();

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

  const scrollSectionIntoView = id => {
    const section = document.getElementById(id);

    if (!section) return;

    const scrollMarginTop =
      parseFloat(window.getComputedStyle(section).scrollMarginTop) ||
      getScrollOffset();
    const targetTop =
      section.getBoundingClientRect().top + window.scrollY - scrollMarginTop;

    animateWindowScrollTo(targetTop, SECTION_JUMP_SCROLL_DURATION);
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

  const syncSectionState = () => {
    ticking = false;
    syncMobileBarState();
    updateActiveSection(getCurrentSectionId());
  };

  const requestSyncSectionState = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(syncSectionState);
  };

  Draft.navigation = {
    getScrollOffset,
    scrollSectionIntoView,
    syncMobileBarState,
    updateActiveSection,
  };

  links.forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("data-link");
      const href = link.getAttribute("href") ?? "";
      const isPrimaryClick =
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey;

      if (!id) return;

      updateActiveSection(id, {
        scrollMobileNav: false,
        scrollRailNav: false,
      });

      if (!isPrimaryClick || !href.startsWith("#")) {
        return;
      }

      event.preventDefault();

      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, "", `#${id}`);
      }

      scrollSectionIntoView(id);
    });
  });

  window.addEventListener("scroll", requestSyncSectionState, {
    passive: true,
  });
  window.addEventListener("resize", () => {
    syncDesktopRailState();
    requestSyncSectionState();
  });
  window.addEventListener("load", () => {
    syncDesktopRailState();
    requestSyncSectionState();
  });

  Draft.heroLens?.initHeroLens?.();
  syncDesktopRailState();
  requestSyncSectionState();
  Draft.initCardCarousels?.();
})();
