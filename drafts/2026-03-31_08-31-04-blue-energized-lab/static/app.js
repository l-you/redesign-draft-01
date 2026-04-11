const links = document.querySelectorAll("[data-link]");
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
const railNav = document.querySelector(".rail-nav");
const heroLens = document.querySelector("[data-hero-lens]");
const heroLensGraph = heroLens?.querySelector("[data-hero-lens-graph]") ?? null;
const heroLensHub = heroLens?.querySelector("[data-hero-lens-hub]") ?? null;
const heroLensHubKicker = heroLensHub?.querySelector(".hero-lens-hub-kicker") ?? null;
const heroLensHubTitle = heroLensHub?.querySelector("strong") ?? null;
const heroLensHubMeta = heroLensHub?.querySelector(".hero-lens-hub-meta") ?? null;
const heroLensReadout = heroLens?.querySelector(".hero-lens-readout") ?? null;
const heroLensDetailPanel =
  heroLens?.querySelector("[data-hero-lens-detail-panel]") ?? null;
const heroLensBack = heroLens?.querySelector("[data-hero-lens-back]") ?? null;
const heroLensDetailLink =
  heroLens?.querySelector("[data-hero-lens-detail-link]") ?? null;
const heroLensBranches = heroLens
  ? Array.from(heroLens.querySelectorAll("[data-hero-lens-branch]"))
  : [];
const heroLensChildren = heroLens
  ? Array.from(heroLens.querySelectorAll("[data-hero-lens-child]"))
  : [];
const heroLensBranchEdges = heroLens
  ? Array.from(heroLens.querySelectorAll("[data-hero-lens-branch-edge]"))
  : [];
const heroLensChildEdges = heroLens
  ? Array.from(heroLens.querySelectorAll("[data-hero-lens-child-edge]"))
  : [];
const heroLensBranchNodes = heroLens
  ? Array.from(heroLens.querySelectorAll("[data-hero-lens-branch-node]"))
  : [];
const heroLensChildNodes = heroLens
  ? Array.from(heroLens.querySelectorAll("[data-hero-lens-child-node]"))
  : [];
const heroLensOverviewState = heroLensHub
  ? {
      kicker: heroLensHubKicker?.textContent ?? "",
      title: heroLensHubTitle?.textContent ?? "",
      meta: heroLensHubMeta?.textContent ?? "",
      readout: heroLensReadout?.textContent ?? "",
    }
  : null;
const initialSectionId = sections[0]?.getAttribute("id") ?? "dock";
const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

let activeSectionId = "";
let heroLensMode = "overview";
let heroLensSelectedBranchId = "";
let heroLensSectionBranchId = "";
let heroLensPreviewBranchId = "";
let heroLensLastTrigger = null;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (start, end, progress) => start + (end - start) * progress;
const easeOutCubic = progress => 1 - Math.pow(1 - progress, 3);
const scrollAnimations = new WeakMap();
const MOBILE_NAV_SCROLL_DURATION = 140;
const RAIL_NAV_SCROLL_DURATION = 160;
const SECTION_JUMP_SCROLL_DURATION = 260;
const MOBILE_BAR_CONDENSE_SCROLL_Y = 12;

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

const syncMobileBarState = () => {
  if (!mobileBar) return;

  mobileBar.classList.toggle(
    "is-condensed",
    window.matchMedia("(max-width: 1120px)").matches &&
      window.scrollY > MOBILE_BAR_CONDENSE_SCROLL_Y,
  );
};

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
  if (!railNav || window.matchMedia("(max-width: 1120px)").matches) {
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

    if (mobileSectionInlineIndex) {
      mobileSectionInlineIndex.textContent = meta.number
        ? `${meta.number} /`
        : "";
    }

    if (mobileSectionInlineTitle) {
      mobileSectionInlineTitle.textContent = meta.title;
    }
  }

  syncHeroLensBranchFromSection(id);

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

const isHeroLensMobileLayout = () =>
  window.matchMedia("(max-width: 720px)").matches;

const getHeroLensBranchElement = branchId =>
  heroLensBranches.find(
    branch => branch.getAttribute("data-branch-id") === branchId,
  ) ?? null;

const getHeroLensBranchElementBySection = sectionId =>
  heroLensBranches.find(
    branch => branch.getAttribute("data-section-id") === sectionId,
  ) ?? null;

const getHeroLensChildElements = branchId =>
  heroLensChildren.filter(
    child => child.getAttribute("data-branch-id") === branchId,
  );

const getHeroLensCurrentBranchId = () => {
  if (heroLensMode === "detail") {
    return heroLensSelectedBranchId;
  }

  return heroLensPreviewBranchId || heroLensSectionBranchId || "";
};

const getHeroLensBranchData = branch => ({
  id: branch?.getAttribute("data-branch-id") ?? "",
  sectionId: branch?.getAttribute("data-section-id") ?? "",
  label: branch?.getAttribute("data-branch-label") ?? "",
  detail: branch?.getAttribute("data-branch-detail") ?? "",
  childCount:
    Number.parseInt(branch?.getAttribute("data-child-count") ?? "0", 10) || 0,
});

const setHeroLensNodePosition = (element, x, y) => {
  if (!element) return;

  element.style.setProperty("--node-x", `${x}%`);
  element.style.setProperty("--node-y", `${y}%`);
  element.dataset.nodeX = `${x}`;
  element.dataset.nodeY = `${y}`;
};

const clampLensPercent = value => clamp(value, 5, 95);

const setHeroLensLinePoints = (line, start, end) => {
  if (!line || !start || !end) return;

  line.setAttribute("x1", `${start.x}`);
  line.setAttribute("y1", `${start.y}`);
  line.setAttribute("x2", `${end.x}`);
  line.setAttribute("y2", `${end.y}`);
};

const setHeroLensCirclePoint = (circle, point) => {
  if (!circle || !point) return;

  circle.setAttribute("cx", `${point.x}`);
  circle.setAttribute("cy", `${point.y}`);
};

const getHeroLensGraphMetrics = () => ({
  width: heroLensGraph?.clientWidth ?? 0,
  height: heroLensGraph?.clientHeight ?? 0,
});

const getHeroLensColumnLayout = () => {
  const mobileLayout = isHeroLensMobileLayout();

  return {
    mobileLayout,
    hubX: mobileLayout ? 23.5 : 23.5,
    hubY: 50,
    overviewBranchX: mobileLayout ? 75.5 : 76.5,
    detailChildX: mobileLayout ? 79.5 : 80.5,
    verticalInset: mobileLayout ? 13 : 12,
    baseHeight: mobileLayout ? 204 : 228,
    detailBaseHeight: mobileLayout ? 192 : 212,
    branchFallbackHeight: mobileLayout ? 48 : 54,
    childFallbackHeight: mobileLayout ? 28 : 32,
    rowGap: mobileLayout ? 10 : 12,
  };
};

const getHeroLensNodeHeightEstimate = (elements, fallback) => {
  const heights = elements
    .map(element => element.offsetHeight)
    .filter(height => height > 0);

  return heights.length > 0 ? Math.max(fallback, ...heights) : fallback;
};

const updateHeroLensGraphHeight = activeBranchId => {
  if (!heroLensGraph) return;

  const layout = getHeroLensColumnLayout();
  const detailMode = heroLensMode === "detail" && activeBranchId;
  const elements = detailMode
    ? getHeroLensChildElements(activeBranchId)
    : heroLensBranches;
  const nodeHeight = getHeroLensNodeHeightEstimate(
    elements,
    detailMode ? layout.childFallbackHeight : layout.branchFallbackHeight,
  );
  const stackHeight =
    elements.length > 0
      ? elements.length * nodeHeight +
        Math.max(0, elements.length - 1) * layout.rowGap
      : 0;
  const hubHeight = heroLensHub?.offsetHeight ?? (layout.mobileLayout ? 80 : 88);
  const minHeight = detailMode ? layout.detailBaseHeight : layout.baseHeight;
  const computedHeight = Math.max(
    minHeight,
    Math.ceil(Math.max(stackHeight, hubHeight) + layout.rowGap * 1.65),
  );

  heroLensGraph.style.setProperty(
    "--hero-lens-graph-height",
    `${computedHeight}px`,
  );
};

const getHeroLensRowPositions = (count, inset) => {
  if (count <= 0) {
    return [];
  }

  if (count === 1) {
    return [50];
  }

  const start = inset;
  const end = 100 - inset;
  const step = (end - start) / (count - 1);

  return Array.from({ length: count }, (_, index) => start + step * index);
};

const getHeroLensHalfWidthPercent = (element, metrics) =>
  metrics.width > 0 ? (element.offsetWidth / metrics.width) * 50 : 0;

const getHeroLensAnchorPoint = (element, metrics, side) => {
  const centerX = Number.parseFloat(element?.dataset.nodeX ?? "50") || 50;
  const centerY = Number.parseFloat(element?.dataset.nodeY ?? "50") || 50;
  const halfWidth = getHeroLensHalfWidthPercent(element, metrics);

  return {
    x: clampLensPercent(
      side === "right"
        ? centerX + halfWidth - 0.9
        : centerX - halfWidth + 0.9,
    ),
    y: centerY,
  };
};

const getHeroLensHubPoint = () => ({
  x: Number.parseFloat(heroLensHub?.dataset.nodeX ?? "50") || 50,
  y: Number.parseFloat(heroLensHub?.dataset.nodeY ?? "50") || 50,
});

const setHeroLensChildrenToHub = () => {
  const hubPoint = getHeroLensHubPoint();

  heroLensChildren.forEach(child => {
    setHeroLensNodePosition(child, hubPoint.x, hubPoint.y);
  });

  heroLensChildEdges.forEach(edge => {
    setHeroLensLinePoints(edge, hubPoint, hubPoint);
  });

  heroLensChildNodes.forEach(node => {
    setHeroLensCirclePoint(node, hubPoint);
  });
};

const restoreHeroLensOverviewCopy = () => {
  if (!heroLensOverviewState) return;

  if (heroLensHubKicker) {
    heroLensHubKicker.textContent = heroLensOverviewState.kicker;
  }

  if (heroLensHubTitle) {
    heroLensHubTitle.textContent = heroLensOverviewState.title;
  }

  if (heroLensHubMeta) {
    heroLensHubMeta.textContent = heroLensOverviewState.meta;
  }

  if (heroLensReadout) {
    heroLensReadout.textContent = heroLensOverviewState.readout;
  }
};

const updateHeroLensDetailCopy = branchId => {
  const branch = getHeroLensBranchElement(branchId);
  const data = getHeroLensBranchData(branch);

  if (!branch || !data.id) {
    restoreHeroLensOverviewCopy();
    return;
  }

  if (heroLensHubKicker) {
    heroLensHubKicker.textContent = "Subservice web";
  }

  if (heroLensHubTitle) {
    heroLensHubTitle.textContent = data.label;
  }

  if (heroLensHubMeta) {
    heroLensHubMeta.textContent = data.detail;
  }

  if (heroLensReadout) {
    const suffix = data.childCount === 1 ? "route" : "routes";
    heroLensReadout.textContent = `${data.childCount} live ${suffix} • leaf nodes open links`;
  }

  if (heroLensDetailLink) {
    heroLensDetailLink.textContent = `Open ${data.label} board`;
    heroLensDetailLink.setAttribute("href", `#${data.sectionId}`);
  }
};

const syncHeroLensDetailPanel = branchId => {
  if (!heroLens) return;

  const isDetail = heroLensMode === "detail" && branchId;

  heroLens.dataset.mode = isDetail ? "detail" : "overview";

  if (heroLensDetailPanel) {
    heroLensDetailPanel.setAttribute("aria-hidden", isDetail ? "false" : "true");
  }

  if (heroLensBack) {
    heroLensBack.tabIndex = isDetail ? 0 : -1;
  }

  if (heroLensDetailLink) {
    heroLensDetailLink.tabIndex = isDetail ? 0 : -1;
  }

  heroLensBranches.forEach(branch => {
    branch.setAttribute(
      "aria-expanded",
      isDetail && branch.getAttribute("data-branch-id") === branchId
        ? "true"
        : "false",
    );
  });

  if (isDetail) {
    updateHeroLensDetailCopy(branchId);
    return;
  }

  restoreHeroLensOverviewCopy();
};

const syncHeroLensChildrenState = activeBranchId => {
  const detailMode = heroLensMode === "detail" && activeBranchId;

  heroLensChildren.forEach(child => {
    const isActive =
      detailMode && child.getAttribute("data-branch-id") === activeBranchId;
    child.classList.toggle("is-active", isActive);
  });

  heroLensChildEdges.forEach(edge => {
    const isActive =
      detailMode && edge.getAttribute("data-branch-id") === activeBranchId;
    edge.classList.toggle("is-active", isActive);
  });

  heroLensChildNodes.forEach(node => {
    const isActive =
      detailMode && node.getAttribute("data-branch-id") === activeBranchId;
    node.classList.toggle("is-active", isActive);
  });
};

const layoutHeroLensChildren = activeBranchId => {
  const detailMode = heroLensMode === "detail" && activeBranchId;

  if (!detailMode) {
    setHeroLensChildrenToHub();
    return;
  }

  const layout = getHeroLensColumnLayout();
  const hubPoint = getHeroLensHubPoint();
  const activeChildren = getHeroLensChildElements(activeBranchId);
  const childRows = getHeroLensRowPositions(
    activeChildren.length,
    layout.verticalInset,
  );

  heroLensChildren.forEach(child => {
    if (child.getAttribute("data-branch-id") === activeBranchId) {
      return;
    }

    setHeroLensNodePosition(child, hubPoint.x, hubPoint.y);
  });

  activeChildren.forEach((child, index) => {
    setHeroLensNodePosition(
      child,
      layout.detailChildX,
      childRows[index] ?? layout.hubY,
    );
  });

  const metrics = getHeroLensGraphMetrics();
  const hubAnchor = getHeroLensAnchorPoint(heroLensHub, metrics, "right");
  const activeChildrenById = new Map(
    activeChildren.map(child => [child.getAttribute("data-child-id") ?? "", child]),
  );

  heroLensChildEdges.forEach(edge => {
    if (edge.getAttribute("data-branch-id") !== activeBranchId) {
      setHeroLensLinePoints(edge, hubAnchor, hubAnchor);
      return;
    }

    const child = activeChildrenById.get(
      edge.getAttribute("data-child-id") ?? "",
    );

    setHeroLensLinePoints(
      edge,
      hubAnchor,
      child ? getHeroLensAnchorPoint(child, metrics, "left") : hubAnchor,
    );
  });

  heroLensChildNodes.forEach(node => {
    if (node.getAttribute("data-branch-id") !== activeBranchId) {
      setHeroLensCirclePoint(node, hubAnchor);
      return;
    }

    const child = activeChildrenById.get(
      node.getAttribute("data-child-id") ?? "",
    );

    setHeroLensCirclePoint(
      node,
      child ? getHeroLensAnchorPoint(child, metrics, "left") : hubAnchor,
    );
  });
};

const applyHeroLensState = () => {
  if (!heroLens) return;

  const activeBranchId = getHeroLensCurrentBranchId();
  const detailMode = heroLensMode === "detail" && heroLensSelectedBranchId;

  heroLens.dataset.hasActiveBranch = activeBranchId ? "true" : "false";
  syncHeroLensDetailPanel(activeBranchId);

  heroLensBranches.forEach(branch => {
    const branchId = branch.getAttribute("data-branch-id") ?? "";
    const isCurrent = branchId === activeBranchId;
    const isSelected = detailMode && branchId === heroLensSelectedBranchId;

    branch.classList.toggle("is-active", isCurrent);
    branch.classList.toggle("is-selected", isSelected);
    branch.classList.toggle("is-dimmed", detailMode && !isSelected);
  });

  heroLensBranchEdges.forEach(edge => {
    const branchId = edge.getAttribute("data-branch-id") ?? "";
    edge.classList.toggle(
      "is-active",
      !detailMode && branchId === activeBranchId,
    );
    edge.classList.toggle("is-hidden", Boolean(detailMode));
  });

  heroLensBranchNodes.forEach(node => {
    const branchId = node.getAttribute("data-branch-id") ?? "";
    node.classList.toggle("is-active", branchId === activeBranchId);
    node.classList.toggle("is-hidden", Boolean(detailMode));
  });

  syncHeroLensChildrenState(activeBranchId);
};

const layoutHeroLens = () => {
  if (!heroLens || !heroLensGraph || heroLensBranches.length === 0) return;

  heroLens.dataset.heroLensEnhanced = "true";

  const detailMode = heroLensMode === "detail" && heroLensSelectedBranchId;
  const activeBranchId = getHeroLensCurrentBranchId();

  applyHeroLensState();
  updateHeroLensGraphHeight(detailMode ? heroLensSelectedBranchId : "");

  const layout = getHeroLensColumnLayout();
  const branchRows = getHeroLensRowPositions(
    heroLensBranches.length,
    layout.verticalInset,
  );

  setHeroLensNodePosition(heroLensHub, layout.hubX, layout.hubY);

  heroLensBranches.forEach((branch, index) => {
    const branchId = branch.getAttribute("data-branch-id") ?? "";
    const point =
      detailMode && branchId === heroLensSelectedBranchId
        ? { x: layout.hubX, y: layout.hubY }
        : { x: layout.overviewBranchX, y: branchRows[index] ?? layout.hubY };

    setHeroLensNodePosition(branch, point.x, point.y);
  });

  const metrics = getHeroLensGraphMetrics();
  const hubAnchor = getHeroLensAnchorPoint(heroLensHub, metrics, "right");

  heroLensBranchEdges.forEach(edge => {
    const branchId = edge.getAttribute("data-branch-id") ?? "";
    const branch = getHeroLensBranchElement(branchId);

    setHeroLensLinePoints(
      edge,
      hubAnchor,
      !branch || detailMode
        ? hubAnchor
        : getHeroLensAnchorPoint(branch, metrics, "left"),
    );
  });

  heroLensBranchNodes.forEach(node => {
    const branchId = node.getAttribute("data-branch-id") ?? "";
    const branch = getHeroLensBranchElement(branchId);

    setHeroLensCirclePoint(
      node,
      !branch || detailMode
        ? hubAnchor
        : getHeroLensAnchorPoint(branch, metrics, "left"),
    );
  });

  layoutHeroLensChildren(detailMode ? heroLensSelectedBranchId : activeBranchId);
};

const openHeroLensBranch = (branchId, trigger = null) => {
  if (!heroLens) return;

  heroLensMode = "detail";
  heroLensSelectedBranchId = branchId;
  heroLensPreviewBranchId = "";
  heroLensLastTrigger = trigger;

  layoutHeroLens();

  if (heroLensBack) {
    window.requestAnimationFrame(() => {
      heroLensBack.focus();
    });
  }
};

const closeHeroLensBranch = ({ restoreFocus = true } = {}) => {
  if (!heroLens || heroLensMode !== "detail") return;

  heroLensMode = "overview";
  heroLensSelectedBranchId = "";
  heroLensPreviewBranchId = "";

  layoutHeroLens();

  if (
    restoreFocus &&
    heroLensLastTrigger instanceof HTMLElement &&
    document.contains(heroLensLastTrigger)
  ) {
    window.requestAnimationFrame(() => {
      heroLensLastTrigger.focus();
    });
  }
};

const syncHeroLensBranchFromSection = sectionId => {
  if (!heroLens) return;

  const branch = getHeroLensBranchElementBySection(sectionId);
  heroLensSectionBranchId = branch?.getAttribute("data-branch-id") ?? "";

  if (heroLensMode !== "detail") {
    applyHeroLensState();
  }
};

const initHeroLens = () => {
  if (!heroLens || heroLensBranches.length === 0) return;

  heroLensBranches.forEach(branch => {
    branch.addEventListener("mouseenter", () => {
      if (heroLensMode === "detail") {
        return;
      }

      heroLensPreviewBranchId = branch.getAttribute("data-branch-id") ?? "";
      applyHeroLensState();
    });

    branch.addEventListener("click", () => {
      const branchId = branch.getAttribute("data-branch-id") ?? "";

      if (!branchId) return;

      openHeroLensBranch(branchId, branch);
    });
  });

  heroLens.addEventListener("mouseleave", () => {
    if (heroLensMode === "detail") {
      return;
    }

    heroLensPreviewBranchId = "";
    applyHeroLensState();
  });

  heroLens.addEventListener("focusin", event => {
    if (heroLensMode === "detail") {
      return;
    }

    const branchId =
      event.target.closest("[data-branch-id]")?.getAttribute("data-branch-id") ??
      "";

    heroLensPreviewBranchId = branchId;
    applyHeroLensState();
  });

  heroLens.addEventListener("focusout", () => {
    if (heroLensMode === "detail") {
      return;
    }

    window.requestAnimationFrame(() => {
      const activeElement =
        document.activeElement instanceof Element ? document.activeElement : null;
      const branchId =
        activeElement
          ?.closest("[data-branch-id]")
          ?.getAttribute("data-branch-id") ?? "";

      heroLensPreviewBranchId = branchId;
      applyHeroLensState();
    });
  });

  heroLens.addEventListener("keydown", event => {
    if (event.key !== "Escape" || heroLensMode !== "detail") {
      return;
    }

    event.preventDefault();
    closeHeroLensBranch();
  });

  heroLensBack?.addEventListener("click", () => {
    closeHeroLensBranch();
  });

  heroLensDetailLink?.addEventListener("click", event => {
    const href = heroLensDetailLink.getAttribute("href") ?? "";
    const sectionId = href.startsWith("#") ? href.slice(1) : "";
    const isPrimaryClick =
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey;

    if (!sectionId) {
      return;
    }

    updateActiveSection(sectionId, {
      scrollMobileNav: false,
      scrollRailNav: false,
    });

    if (!isPrimaryClick || !href.startsWith("#")) {
      return;
    }

    event.preventDefault();

    if (window.location.hash !== href) {
      window.history.pushState(null, "", href);
    }

    scrollSectionIntoView(sectionId);
  });

  window.addEventListener("resize", layoutHeroLens);

  layoutHeroLens();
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
  syncMobileBarState();
  updateActiveSection(getCurrentSectionId());
};

const requestSyncSectionState = () => {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(syncSectionState);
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
window.addEventListener("resize", requestSyncSectionState);
window.addEventListener("load", requestSyncSectionState);

initHeroLens();
requestSyncSectionState();

initCardCarousels();
