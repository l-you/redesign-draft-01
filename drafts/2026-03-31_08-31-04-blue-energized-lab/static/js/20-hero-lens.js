/* Hero lens: interactive route topology with overview/detail states and branch drill-down. */

(() => {
  const Draft = window.RevoDraft;

  if (!Draft) return;

  const state = Draft.state;
  const { clamp } = Draft.utils;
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
  let initialized = false;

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
    if (state.heroLensMode === "detail") {
      return state.heroLensSelectedBranchId;
    }

    return state.heroLensPreviewBranchId || state.heroLensSectionBranchId || "";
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

  const setHeroLensPathData = (path, d) => {
    if (!path) return;

    path.setAttribute("d", d);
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
    const detailMode = state.heroLensMode === "detail" && activeBranchId;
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

  const getHeroLensHalfHeightPercent = (element, metrics) =>
    metrics.height > 0 ? (element.offsetHeight / metrics.height) * 50 : 0;

  const getHeroLensDistributedValues = (count, start, end) => {
    if (count <= 0) {
      return [];
    }

    if (count === 1) {
      return [(start + end) / 2];
    }

    const step = (end - start) / (count - 1);

    return Array.from({ length: count }, (_, index) => start + step * index);
  };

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

  const getHeroLensBranchRouteMap = metrics => {
    const routes = heroLensBranchEdges
      .map((edge, index) => {
        const branchId = edge.getAttribute("data-branch-id") ?? "";
        const branch = getHeroLensBranchElement(branchId);

        if (!branch) {
          return null;
        }

        return {
          branchId,
          branchAnchor: getHeroLensAnchorPoint(branch, metrics, "left"),
          index,
        };
      })
      .filter(Boolean)
      .sort(
        (left, right) =>
          left.branchAnchor.y - right.branchAnchor.y || left.index - right.index,
      );

    if (routes.length === 0) {
      return new Map();
    }

    const hubCenter = getHeroLensHubPoint();
    const hubHalfWidth = getHeroLensHalfWidthPercent(heroLensHub, metrics);
    const hubHalfHeight = getHeroLensHalfHeightPercent(heroLensHub, metrics);
    const hubAnchorX = clampLensPercent(hubCenter.x + hubHalfWidth - 0.9);
    const portInset = Math.max(1.3, Math.min(2.1, hubHalfHeight * 0.28));
    const portTop = clampLensPercent(hubCenter.y - Math.max(0, hubHalfHeight - portInset));
    const portBottom = clampLensPercent(
      hubCenter.y + Math.max(0, hubHalfHeight - portInset),
    );
    const hubAnchorYs = getHeroLensDistributedValues(
      routes.length,
      portTop,
      portBottom,
    );
    const minBranchX = Math.min(...routes.map(route => route.branchAnchor.x));
    const branchSpan = Math.max(0, minBranchX - hubAnchorX);
    const approachGap = Math.max(2.4, Math.min(4.8, branchSpan * 0.22));
    const approachX = clampLensPercent(
      branchSpan > approachGap + 1.2
        ? minBranchX - approachGap
        : hubAnchorX + Math.max(1.8, branchSpan * 0.72),
    );

    return new Map(
      routes.map((route, index) => [
        route.branchId,
        {
          hubAnchor: {
            x: hubAnchorX,
            y: clampLensPercent(hubAnchorYs[index] ?? hubCenter.y),
          },
          branchAnchor: route.branchAnchor,
          approachX,
        },
      ]),
    );
  };

  const getHeroLensRoundedBranchPath = (start, end, approachX) => {
    if (!start || !end) {
      return "M 0 0";
    }

    const safeApproachX = clampLensPercent(
      Math.min(end.x - 0.8, Math.max(start.x + 1.8, approachX)),
    );
    const curveSpan = safeApproachX - start.x;
    const approachSpan = end.x - safeApproachX;

    if (curveSpan <= 0.8) {
      const directSpan = Math.max(1.2, end.x - start.x);
      const directC1x = clampLensPercent(start.x + directSpan * 0.38);
      const directC2x = clampLensPercent(start.x + directSpan * 0.74);

      return `M ${start.x} ${start.y} C ${directC1x} ${start.y} ${directC2x} ${end.y} ${end.x} ${end.y}`;
    }

    const c1x = clampLensPercent(start.x + curveSpan * 0.34);
    const c2x = clampLensPercent(start.x + curveSpan * 0.82);

    return [
      `M ${start.x} ${start.y}`,
      `C ${c1x} ${start.y} ${c2x} ${end.y} ${safeApproachX} ${end.y}`,
      approachSpan > 0.04 ? `H ${end.x}` : "",
    ]
      .filter(Boolean)
      .join(" ");
  };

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

    const isDetail = state.heroLensMode === "detail" && branchId;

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
    const detailMode = state.heroLensMode === "detail" && activeBranchId;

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
    const detailMode = state.heroLensMode === "detail" && activeBranchId;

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
    const detailMode = state.heroLensMode === "detail" && state.heroLensSelectedBranchId;

    heroLens.dataset.hasActiveBranch = activeBranchId ? "true" : "false";
    syncHeroLensDetailPanel(activeBranchId);

    heroLensBranches.forEach(branch => {
      const branchId = branch.getAttribute("data-branch-id") ?? "";
      const isCurrent = branchId === activeBranchId;
      const isSelected = detailMode && branchId === state.heroLensSelectedBranchId;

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

    const detailMode = state.heroLensMode === "detail" && state.heroLensSelectedBranchId;
    const activeBranchId = getHeroLensCurrentBranchId();

    applyHeroLensState();
    updateHeroLensGraphHeight(detailMode ? state.heroLensSelectedBranchId : "");

    const layout = getHeroLensColumnLayout();
    const branchRows = getHeroLensRowPositions(
      heroLensBranches.length,
      layout.verticalInset,
    );

    setHeroLensNodePosition(heroLensHub, layout.hubX, layout.hubY);

    heroLensBranches.forEach((branch, index) => {
      const branchId = branch.getAttribute("data-branch-id") ?? "";
      const point =
        detailMode && branchId === state.heroLensSelectedBranchId
          ? { x: layout.hubX, y: layout.hubY }
          : { x: layout.overviewBranchX, y: branchRows[index] ?? layout.hubY };

      setHeroLensNodePosition(branch, point.x, point.y);
    });

    const metrics = getHeroLensGraphMetrics();
    const branchRouteMap = detailMode
      ? new Map()
      : getHeroLensBranchRouteMap(metrics);
    const fallbackHubAnchor = getHeroLensAnchorPoint(heroLensHub, metrics, "right");

    heroLensBranchEdges.forEach(edge => {
      const branchId = edge.getAttribute("data-branch-id") ?? "";
      const route = branchRouteMap.get(branchId);

      setHeroLensPathData(
        edge,
        !route
          ? `M ${fallbackHubAnchor.x} ${fallbackHubAnchor.y}`
          : getHeroLensRoundedBranchPath(
              route.hubAnchor,
              route.branchAnchor,
              route.approachX,
            ),
      );
    });

    const hubAnchor = getHeroLensAnchorPoint(heroLensHub, metrics, "right");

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

    layoutHeroLensChildren(detailMode ? state.heroLensSelectedBranchId : activeBranchId);
  };

  const openHeroLensBranch = (branchId, trigger = null) => {
    if (!heroLens) return;

    state.heroLensMode = "detail";
    state.heroLensSelectedBranchId = branchId;
    state.heroLensPreviewBranchId = "";
    state.heroLensLastTrigger = trigger;

    layoutHeroLens();

    if (heroLensBack) {
      window.requestAnimationFrame(() => {
        heroLensBack.focus();
      });
    }
  };

  const closeHeroLensBranch = ({ restoreFocus = true } = {}) => {
    if (!heroLens || state.heroLensMode !== "detail") return;

    state.heroLensMode = "overview";
    state.heroLensSelectedBranchId = "";
    state.heroLensPreviewBranchId = "";

    layoutHeroLens();

    if (
      restoreFocus &&
      state.heroLensLastTrigger instanceof HTMLElement &&
      document.contains(state.heroLensLastTrigger)
    ) {
      window.requestAnimationFrame(() => {
        state.heroLensLastTrigger.focus();
      });
    }
  };

  const syncHeroLensBranchFromSection = sectionId => {
    if (!heroLens) return;

    const branch = getHeroLensBranchElementBySection(sectionId);
    state.heroLensSectionBranchId = branch?.getAttribute("data-branch-id") ?? "";

    if (state.heroLensMode !== "detail") {
      applyHeroLensState();
    }
  };

  const initHeroLens = () => {
    if (!heroLens || heroLensBranches.length === 0 || initialized) return;

    initialized = true;

    heroLensBranches.forEach(branch => {
      branch.addEventListener("mouseenter", () => {
        if (state.heroLensMode === "detail") {
          return;
        }

        state.heroLensPreviewBranchId = branch.getAttribute("data-branch-id") ?? "";
        applyHeroLensState();
      });

      branch.addEventListener("click", () => {
        const branchId = branch.getAttribute("data-branch-id") ?? "";

        if (!branchId) return;

        openHeroLensBranch(branchId, branch);
      });
    });

    heroLens.addEventListener("mouseleave", () => {
      if (state.heroLensMode === "detail") {
        return;
      }

      state.heroLensPreviewBranchId = "";
      applyHeroLensState();
    });

    heroLens.addEventListener("focusin", event => {
      if (state.heroLensMode === "detail") {
        return;
      }

      const branchId =
        event.target.closest("[data-branch-id]")?.getAttribute("data-branch-id") ??
        "";

      state.heroLensPreviewBranchId = branchId;
      applyHeroLensState();
    });

    heroLens.addEventListener("focusout", () => {
      if (state.heroLensMode === "detail") {
        return;
      }

      window.requestAnimationFrame(() => {
        const activeElement =
          document.activeElement instanceof Element ? document.activeElement : null;
        const branchId =
          activeElement
            ?.closest("[data-branch-id]")
            ?.getAttribute("data-branch-id") ?? "";

        state.heroLensPreviewBranchId = branchId;
        applyHeroLensState();
      });
    });

    heroLens.addEventListener("keydown", event => {
      if (event.key !== "Escape" || state.heroLensMode !== "detail") {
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

      Draft.navigation?.updateActiveSection?.(sectionId, {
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

      Draft.navigation?.scrollSectionIntoView?.(sectionId);
    });

    window.addEventListener("resize", layoutHeroLens);

    layoutHeroLens();
  };

  Draft.heroLens = {
    initHeroLens,
    syncHeroLensBranchFromSection,
  };
})();
