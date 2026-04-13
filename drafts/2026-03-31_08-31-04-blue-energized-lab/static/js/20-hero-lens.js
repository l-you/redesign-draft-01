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
  const heroLensDetailSlot =
    heroLens?.querySelector("[data-hero-lens-detail-slot]") ?? null;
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
  const heroLensBranchById = new Map(
    heroLensBranches
      .map(branch => [branch.getAttribute("data-branch-id") ?? "", branch])
      .filter(([branchId]) => branchId),
  );
  const heroLensBranchBySectionId = new Map(
    heroLensBranches
      .map(branch => [branch.getAttribute("data-section-id") ?? "", branch])
      .filter(([sectionId]) => sectionId),
  );
  const heroLensChildrenByBranchId = heroLensChildren.reduce((map, child) => {
    const branchId = child.getAttribute("data-branch-id") ?? "";

    if (!branchId) {
      return map;
    }

    const items = map.get(branchId);

    if (items) {
      items.push(child);
      return map;
    }

    map.set(branchId, [child]);
    return map;
  }, new Map());
  const heroLensOverviewState = heroLensHub
    ? {
        kicker: heroLensHubKicker?.textContent ?? "",
        title: heroLensHubTitle?.textContent ?? "",
        meta: heroLensHubMeta?.textContent ?? "",
        readout: heroLensReadout?.textContent ?? "",
      }
    : null;
  let initialized = false;
  let heroLensDetailSlotFrame = 0;
  let heroLensLayoutFrame = 0;
  let heroLensRelayoutObserver = null;

  const heroLensMobileQuery = window.matchMedia("(max-width: 720px)");
  const isHeroLensMobileLayout = () => heroLensMobileQuery.matches;

  const getHeroLensBranchElement = branchId =>
    heroLensBranchById.get(branchId) ?? null;

  const getHeroLensBranchElementBySection = sectionId =>
    heroLensBranchBySectionId.get(sectionId) ?? null;

  const getHeroLensChildElements = branchId =>
    heroLensChildrenByBranchId.get(branchId) ?? [];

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

    const graphRect = heroLensGraph?.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();
    const snapPercentToPixel = (value, size) => {
      if (!(size > 0)) {
        return value;
      }

      return (Math.round((value / 100) * size) / size) * 100;
    };
    const snappedX = snapPercentToPixel(x, graphRect?.width ?? 0);
    const snappedY = snapPercentToPixel(y, graphRect?.height ?? 0);
    const offsetX = String(Math.round((elementRect?.width ?? 0) * 0.5)) + "px";
    const offsetY = String(Math.round((elementRect?.height ?? 0) * 0.5)) + "px";
    const nextX = String(snappedX);
    const nextY = String(snappedY);

    if (
      element.dataset.nodeX === nextX &&
      element.dataset.nodeY === nextY &&
      element.style.getPropertyValue("--node-offset-x") === offsetX &&
      element.style.getPropertyValue("--node-offset-y") === offsetY
    ) {
      return;
    }

    element.style.setProperty("--node-x", snappedX + "%");
    element.style.setProperty("--node-y", snappedY + "%");
    element.style.setProperty("--node-offset-x", offsetX);
    element.style.setProperty("--node-offset-y", offsetY);
    element.dataset.nodeX = nextX;
    element.dataset.nodeY = nextY;
  };

  const clampLensPercent = value => clamp(value, 5, 95);

  const setHeroLensPathData = (path, d) => {
    if (!path || path.getAttribute("d") === d) return;

    path.setAttribute("d", d);
  };

  const setHeroLensCirclePoint = (circle, point) => {
    if (!circle || !point) return;

    const nextX = String(point.x);
    const nextY = String(point.y);

    if (circle.getAttribute("cx") === nextX && circle.getAttribute("cy") === nextY) {
      return;
    }

    circle.setAttribute("cx", nextX);
    circle.setAttribute("cy", nextY);
  };

  const setHeroLensTextContent = (element, value) => {
    if (!element || element.textContent === value) return;

    element.textContent = value;
  };

  const setHeroLensAttribute = (element, name, value) => {
    if (!element || element.getAttribute(name) === value) return;

    element.setAttribute(name, value);
  };

  const setHeroLensTabIndex = (element, value) => {
    if (!element || element.tabIndex === value) return;

    element.tabIndex = value;
  };

  const setHeroLensDataState = (element, name, value) => {
    if (!element || element.dataset[name] === value) return;

    element.dataset[name] = value;
  };

  const getHeroLensLayoutElements = activeBranchId => {
    if (state.heroLensMode === "detail" && activeBranchId) {
      const contentElements = getHeroLensChildElements(activeBranchId);

      return {
        contentElements,
        measuredElements: [
          heroLensGraph,
          heroLensHub,
          getHeroLensBranchElement(activeBranchId),
          ...contentElements,
        ],
      };
    }

    return {
      contentElements: heroLensBranches,
      measuredElements: [heroLensGraph, heroLensHub, ...heroLensBranches],
    };
  };

  const getHeroLensRectMap = elements => {
    const rectMap = new Map();

    elements.filter(Boolean).forEach(element => {
      rectMap.set(element, element.getBoundingClientRect());
    });

    return rectMap;
  };

  const getHeroLensElementRect = (element, rectMap) =>
    rectMap?.get(element) ?? element?.getBoundingClientRect() ?? null;

  const getHeroLensGraphMetrics = rect => {
    const nextRect = rect ?? heroLensGraph?.getBoundingClientRect();

    return {
      width: nextRect?.width ?? 0,
      height: nextRect?.height ?? 0,
      left: nextRect?.left ?? 0,
      top: nextRect?.top ?? 0,
    };
  };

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

  const getHeroLensNodeHeightEstimate = (elements, fallback, rectMap) => {
    const heights = elements
      .map(
        element =>
          getHeroLensElementRect(element, rectMap)?.height ?? element.offsetHeight,
      )
      .filter(height => height > 0);

    return heights.length > 0 ? Math.max(fallback, ...heights) : fallback;
  };

  const updateHeroLensGraphHeight = (activeBranchId, elements, rectMap) => {
    if (!heroLensGraph) return;

    const layout = getHeroLensColumnLayout();
    const detailMode = state.heroLensMode === "detail" && activeBranchId;
    const contentElements =
      elements ??
      (detailMode ? getHeroLensChildElements(activeBranchId) : heroLensBranches);
    const nodeHeight = getHeroLensNodeHeightEstimate(
      contentElements,
      detailMode ? layout.childFallbackHeight : layout.branchFallbackHeight,
      rectMap,
    );
    const stackHeight =
      contentElements.length > 0
        ? contentElements.length * nodeHeight +
          Math.max(0, contentElements.length - 1) * layout.rowGap
        : 0;
    const hubHeight =
      getHeroLensElementRect(heroLensHub, rectMap)?.height ??
      heroLensHub?.offsetHeight ??
      (layout.mobileLayout ? 80 : 88);
    const minHeight = detailMode ? layout.detailBaseHeight : layout.baseHeight;
    const computedHeight = Math.max(
      minHeight,
      Math.ceil(Math.max(stackHeight, hubHeight) + layout.rowGap * 1.65),
    );
    const nextHeight = String(computedHeight) + "px";

    if (heroLensGraph.style.getPropertyValue("--hero-lens-graph-height") === nextHeight) {
      return;
    }

    heroLensGraph.style.setProperty("--hero-lens-graph-height", nextHeight);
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

  const getHeroLensHalfWidthPercent = (element, metrics, rectMap) => {
    const width = getHeroLensElementRect(element, rectMap)?.width ?? element?.offsetWidth ?? 0;

    return metrics.width > 0 ? (width / metrics.width) * 50 : 0;
  };

  const getHeroLensHalfHeightPercent = (element, metrics, rectMap) => {
    const height =
      getHeroLensElementRect(element, rectMap)?.height ?? element?.offsetHeight ?? 0;

    return metrics.height > 0 ? (height / metrics.height) * 50 : 0;
  };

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

  const getHeroLensAnchorPoint = (element, metrics, side, rectMap) => {
    const centerX = Number.parseFloat(element?.dataset.nodeX ?? "50") || 50;
    const centerY = Number.parseFloat(element?.dataset.nodeY ?? "50") || 50;
    const rect = getHeroLensElementRect(element, rectMap);

    if (
      rect &&
      rect.width > 0 &&
      rect.height > 0 &&
      metrics.width > 0 &&
      metrics.height > 0
    ) {
      const insetPx = Math.max(1.5, Math.min(8, rect.width * 0.035));
      const anchorX =
        side === "right" ? rect.right - insetPx : rect.left + insetPx;

      return {
        x: clampLensPercent(((anchorX - metrics.left) / metrics.width) * 100),
        y: clampLensPercent(
          ((rect.top + rect.height * 0.5 - metrics.top) / metrics.height) * 100,
        ),
      };
    }

    const halfWidth = getHeroLensHalfWidthPercent(element, metrics, rectMap);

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

  const hasHeroLensStableMetrics = (metrics, activeBranchId, rectMap) => {
    const detailMode = state.heroLensMode === "detail" && activeBranchId;
    const visibleBranches = detailMode
      ? [getHeroLensBranchElement(activeBranchId)].filter(Boolean)
      : heroLensBranches;
    const activeChildren = detailMode ? getHeroLensChildElements(activeBranchId) : [];
    const hasSizedElement = element => {
      const rect = getHeroLensElementRect(element, rectMap);

      return (rect?.width ?? 0) > 0 && (rect?.height ?? 0) > 0;
    };

    return (
      metrics.width > 0 &&
      metrics.height > 0 &&
      hasSizedElement(heroLensHub) &&
      visibleBranches.every(hasSizedElement) &&
      (!detailMode || activeChildren.every(hasSizedElement))
    );
  };

  const scheduleLayoutHeroLens = () => {
    if (!heroLens || heroLensLayoutFrame) {
      return;
    }

    heroLensLayoutFrame = window.requestAnimationFrame(() => {
      heroLensLayoutFrame = 0;
      layoutHeroLens();
    });
  };

  const setHeroLensRoutesReady = ready => {
    setHeroLensDataState(heroLens, "heroLensRoutesReady", ready ? "true" : "false");
  };

  const getHeroLensMonotoneRouteMap = (targets, metrics, rectMap) => {
    const routes = targets
      .filter(target => target?.id && target?.targetAnchor)
      .sort(
        (left, right) =>
          left.targetAnchor.y - right.targetAnchor.y || left.index - right.index,
      );

    if (routes.length === 0) {
      return new Map();
    }

    const hubCenter = getHeroLensHubPoint();
    const hubHalfWidth = getHeroLensHalfWidthPercent(heroLensHub, metrics, rectMap);
    const hubHalfHeight = getHeroLensHalfHeightPercent(heroLensHub, metrics, rectMap);
    const hubAnchorX = clampLensPercent(hubCenter.x + hubHalfWidth - 0.9);
    const portInset = Math.max(1.3, Math.min(2.1, hubHalfHeight * 0.28));
    const portTop = clampLensPercent(
      hubCenter.y - Math.max(0, hubHalfHeight - portInset),
    );
    const portBottom = clampLensPercent(
      hubCenter.y + Math.max(0, hubHalfHeight - portInset),
    );
    const hubAnchorYs = getHeroLensDistributedValues(
      routes.length,
      portTop,
      portBottom,
    );
    const minTargetX = Math.min(...routes.map(route => route.targetAnchor.x));
    const targetSpan = Math.max(0, minTargetX - hubAnchorX);
    const approachGap = Math.max(2.4, Math.min(4.8, targetSpan * 0.22));
    const approachX = clampLensPercent(
      targetSpan > approachGap + 1.2
        ? minTargetX - approachGap
        : hubAnchorX + Math.max(1.8, targetSpan * 0.72),
    );

    return new Map(
      routes.map((route, index) => [
        route.id,
        {
          hubAnchor: {
            x: hubAnchorX,
            y: clampLensPercent(hubAnchorYs[index] ?? hubCenter.y),
          },
          targetAnchor: route.targetAnchor,
          approachX,
        },
      ]),
    );
  };

  const getHeroLensBranchRouteMap = (metrics, rectMap) =>
    getHeroLensMonotoneRouteMap(
      heroLensBranchEdges
        .map((edge, index) => {
          const branchId = edge.getAttribute("data-branch-id") ?? "";
          const branch = getHeroLensBranchElement(branchId);

          if (!branch) {
            return null;
          }

          return {
            id: branchId,
            targetAnchor: getHeroLensAnchorPoint(branch, metrics, "left", rectMap),
            index,
          };
        })
        .filter(Boolean),
      metrics,
      rectMap,
    );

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
      setHeroLensPathData(edge, `M ${hubPoint.x} ${hubPoint.y}`);
    });

    heroLensChildNodes.forEach(node => {
      setHeroLensCirclePoint(node, hubPoint);
    });
  };

  const restoreHeroLensOverviewCopy = () => {
    if (!heroLensOverviewState) return;

    setHeroLensTextContent(heroLensHubKicker, heroLensOverviewState.kicker);
    setHeroLensTextContent(heroLensHubTitle, heroLensOverviewState.title);
    setHeroLensTextContent(heroLensHubMeta, heroLensOverviewState.meta);
    setHeroLensTextContent(heroLensReadout, heroLensOverviewState.readout);
  };

  const updateHeroLensDetailCopy = branchId => {
    const branch = getHeroLensBranchElement(branchId);
    const data = getHeroLensBranchData(branch);

    if (!branch || !data.id) {
      restoreHeroLensOverviewCopy();
      return;
    }

    setHeroLensTextContent(heroLensHubKicker, "Subservice web");
    setHeroLensTextContent(heroLensHubTitle, data.label);
    setHeroLensTextContent(heroLensHubMeta, data.detail);

    if (heroLensReadout) {
      const suffix = data.childCount === 1 ? "route" : "routes";
      setHeroLensTextContent(
        heroLensReadout,
        String(data.childCount) + " live " + suffix + " • leaf nodes open links",
      );
    }

    setHeroLensTextContent(heroLensDetailLink, "Open " + data.label + " board");
    setHeroLensAttribute(heroLensDetailLink, "href", "#" + data.sectionId);
  };

  const cancelHeroLensDetailSlotFrame = () => {
    if (!heroLensDetailSlotFrame) {
      return;
    }

    window.cancelAnimationFrame(heroLensDetailSlotFrame);
    heroLensDetailSlotFrame = 0;
  };

  const syncHeroLensDetailSlot = branchId => {
    if (!heroLensDetailSlot || !heroLensDetailPanel) return;

    const isDetail = state.heroLensMode === "detail" && branchId;
    const detailState = isDetail ? branchId : "__overview__";
    const currentStyleHeight = heroLensDetailSlot.style.height;
    const targetHeight = isDetail ? heroLensDetailPanel.scrollHeight : 0;
    const nextTargetHeight = String(Math.max(0, targetHeight)) + "px";

    if (
      heroLensDetailSlot.dataset.detailState === detailState &&
      !heroLensDetailSlotFrame &&
      ((!isDetail && currentStyleHeight === "0px") ||
        (isDetail && currentStyleHeight === "auto"))
    ) {
      return;
    }

    const currentHeight =
      currentStyleHeight === "auto"
        ? heroLensDetailPanel.scrollHeight
        : heroLensDetailSlot.getBoundingClientRect().height;
    const nextCurrentHeight = String(Math.max(0, currentHeight)) + "px";

    cancelHeroLensDetailSlotFrame();
    setHeroLensDataState(heroLensDetailSlot, "detailState", detailState);

    if (currentStyleHeight !== nextCurrentHeight) {
      heroLensDetailSlot.style.height = nextCurrentHeight;
    }

    heroLensDetailSlotFrame = window.requestAnimationFrame(() => {
      if (heroLensDetailSlot.style.height !== nextTargetHeight) {
        heroLensDetailSlot.style.height = nextTargetHeight;
      }

      heroLensDetailSlotFrame = 0;
    });
  };

  const syncHeroLensDetailPanel = branchId => {
    if (!heroLens) return;

    const isDetail = state.heroLensMode === "detail" && branchId;

    setHeroLensDataState(heroLens, "mode", isDetail ? "detail" : "overview");
    setHeroLensAttribute(heroLensDetailSlot, "aria-hidden", isDetail ? "false" : "true");
    setHeroLensAttribute(heroLensDetailPanel, "aria-hidden", isDetail ? "false" : "true");
    setHeroLensTabIndex(heroLensBack, isDetail ? 0 : -1);
    setHeroLensTabIndex(heroLensDetailLink, isDetail ? 0 : -1);

    heroLensBranches.forEach(branch => {
      setHeroLensAttribute(
        branch,
        "aria-expanded",
        isDetail && branch.getAttribute("data-branch-id") === branchId
          ? "true"
          : "false",
      );
    });

    if (isDetail) {
      updateHeroLensDetailCopy(branchId);
      syncHeroLensDetailSlot(branchId);
      return;
    }

    restoreHeroLensOverviewCopy();
    syncHeroLensDetailSlot("");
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

  const positionHeroLensChildren = activeBranchId => {
    const detailMode = state.heroLensMode === "detail" && activeBranchId;
    const hubPoint = getHeroLensHubPoint();

    if (!detailMode) {
      heroLensChildren.forEach(child => {
        setHeroLensNodePosition(child, hubPoint.x, hubPoint.y);
      });

      return [];
    }

    const layout = getHeroLensColumnLayout();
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

    return activeChildren;
  };

  const layoutHeroLensChildren = (
    activeBranchId,
    activeChildren,
    metrics,
    rectMap,
    hubAnchor,
  ) => {
    const detailMode = state.heroLensMode === "detail" && activeBranchId;

    if (!detailMode) {
      setHeroLensChildrenToHub();
      return;
    }

    const nextHubAnchor =
      hubAnchor ?? getHeroLensAnchorPoint(heroLensHub, metrics, "right", rectMap);
    const activeChildrenById = new Map(
      activeChildren.map(child => [child.getAttribute("data-child-id") ?? "", child]),
    );
    const activeChildRouteMap = getHeroLensMonotoneRouteMap(
      activeChildren.map((child, index) => ({
        id: child.getAttribute("data-child-id") ?? "",
        targetAnchor: getHeroLensAnchorPoint(child, metrics, "left", rectMap),
        index,
      })),
      metrics,
      rectMap,
    );
    const hubAnchorPath = "M " + nextHubAnchor.x + " " + nextHubAnchor.y;

    heroLensChildEdges.forEach(edge => {
      if (edge.getAttribute("data-branch-id") !== activeBranchId) {
        setHeroLensPathData(edge, hubAnchorPath);
        return;
      }

      const route = activeChildRouteMap.get(
        edge.getAttribute("data-child-id") ?? "",
      );

      setHeroLensPathData(
        edge,
        !route
          ? hubAnchorPath
          : getHeroLensRoundedBranchPath(
              route.hubAnchor,
              route.targetAnchor,
              route.approachX,
            ),
      );
    });

    heroLensChildNodes.forEach(node => {
      if (node.getAttribute("data-branch-id") !== activeBranchId) {
        setHeroLensCirclePoint(node, nextHubAnchor);
        return;
      }

      const child = activeChildrenById.get(
        node.getAttribute("data-child-id") ?? "",
      );

      setHeroLensCirclePoint(
        node,
        child ? getHeroLensAnchorPoint(child, metrics, "left", rectMap) : nextHubAnchor,
      );
    });
  };

  const applyHeroLensState = () => {
    if (!heroLens) return;

    const activeBranchId = getHeroLensCurrentBranchId();
    const detailMode = state.heroLensMode === "detail" && state.heroLensSelectedBranchId;

    setHeroLensDataState(heroLens, "hasActiveBranch", activeBranchId ? "true" : "false");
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

    setHeroLensDataState(heroLens, "heroLensEnhanced", "true");

    const detailMode = state.heroLensMode === "detail" && state.heroLensSelectedBranchId;
    const activeBranchId = getHeroLensCurrentBranchId();
    const routeBranchId = detailMode ? state.heroLensSelectedBranchId : activeBranchId;

    applyHeroLensState();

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

    const activeChildren = positionHeroLensChildren(routeBranchId);
    const { contentElements, measuredElements } = getHeroLensLayoutElements(routeBranchId);
    const sizeRectMap = getHeroLensRectMap([heroLensHub, ...contentElements]);

    updateHeroLensGraphHeight(routeBranchId, contentElements, sizeRectMap);

    const rectMap = getHeroLensRectMap(measuredElements);
    const metrics = getHeroLensGraphMetrics(getHeroLensElementRect(heroLensGraph, rectMap));

    if (!hasHeroLensStableMetrics(metrics, routeBranchId, rectMap)) {
      setHeroLensRoutesReady(false);
      scheduleLayoutHeroLens();
      return;
    }

    const hubAnchor = getHeroLensAnchorPoint(heroLensHub, metrics, "right", rectMap);
    const hubAnchorPath = "M " + hubAnchor.x + " " + hubAnchor.y;
    const branchRouteMap = detailMode
      ? new Map()
      : getHeroLensBranchRouteMap(metrics, rectMap);

    heroLensBranchEdges.forEach(edge => {
      const branchId = edge.getAttribute("data-branch-id") ?? "";
      const route = branchRouteMap.get(branchId);

      setHeroLensPathData(
        edge,
        !route
          ? hubAnchorPath
          : getHeroLensRoundedBranchPath(
              route.hubAnchor,
              route.targetAnchor,
              route.approachX,
            ),
      );
    });

    heroLensBranchNodes.forEach(node => {
      const branchId = node.getAttribute("data-branch-id") ?? "";
      const branch = getHeroLensBranchElement(branchId);

      setHeroLensCirclePoint(
        node,
        !branch || detailMode
          ? hubAnchor
          : getHeroLensAnchorPoint(branch, metrics, "left", rectMap),
      );
    });

    layoutHeroLensChildren(routeBranchId, activeChildren, metrics, rectMap, hubAnchor);
    setHeroLensRoutesReady(true);
  };

  const openHeroLensBranch = (branchId, trigger = null) => {
    if (!heroLens) return;

    state.heroLensMode = "detail";
    state.heroLensSelectedBranchId = branchId;
    state.heroLensPreviewBranchId = "";
    state.heroLensLastTrigger = trigger;

    layoutHeroLens();
    scheduleLayoutHeroLens();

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
    scheduleLayoutHeroLens();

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
    setHeroLensRoutesReady(false);

    heroLensBranches.forEach(branch => {
      branch.addEventListener("mouseenter", () => {
        if (state.heroLensMode === "detail") {
          return;
        }

        state.heroLensPreviewBranchId = branch.getAttribute("data-branch-id") ?? "";
        applyHeroLensState();
      });

      branch.addEventListener("click", event => {
        const branchId = branch.getAttribute("data-branch-id") ?? "";
        const isPrimaryClick =
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey;

        if (!branchId || !isPrimaryClick) return;

        event.preventDefault();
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

    heroLensDetailSlot?.addEventListener("transitionend", event => {
      if (
        event.target !== heroLensDetailSlot ||
        event.propertyName !== "height"
      ) {
        return;
      }

      if (state.heroLensMode === "detail" && state.heroLensSelectedBranchId) {
        heroLensDetailSlot.style.height = "auto";
        return;
      }

      heroLensDetailSlot.style.height = "0px";
    });

    heroLensGraph?.addEventListener("transitionend", event => {
      if (
        event.target !== heroLensGraph ||
        event.propertyName !== "min-height"
      ) {
        return;
      }

      scheduleLayoutHeroLens();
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

    if (typeof ResizeObserver === "function") {
      heroLensRelayoutObserver = new ResizeObserver(() => {
        scheduleLayoutHeroLens();
      });

      [heroLensGraph, heroLensHub, ...heroLensBranches, ...heroLensChildren]
        .filter(Boolean)
        .forEach(element => {
          heroLensRelayoutObserver.observe(element);
        });
    }

    if (document.readyState === "complete") {
      scheduleLayoutHeroLens();
    } else {
      window.addEventListener("load", scheduleLayoutHeroLens, { once: true });
    }

    document.fonts?.ready
      ?.then(() => {
        scheduleLayoutHeroLens();
      })
      .catch(() => {});

    window.addEventListener("resize", scheduleLayoutHeroLens);

    layoutHeroLens();
    scheduleLayoutHeroLens();
  };

  Draft.heroLens = {
    initHeroLens,
    syncHeroLensBranchFromSection,
  };
})();
