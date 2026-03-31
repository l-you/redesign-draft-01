const links = document.querySelectorAll("[data-link]");
const sections = Array.from(document.querySelectorAll("[data-section]"));
const status = document.getElementById("status-text");
const mobileSectionIndex = document.getElementById("mobile-section-index");
const mobileSectionTitle = document.getElementById("mobile-section-title");
const mobileBar = document.querySelector(".mobile-bar");
const initialSectionId = sections[0]?.getAttribute("id") ?? "dock";

let activeSectionId = initialSectionId;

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

const updateActiveSection = (id, { scrollMobileNav = true } = {}) => {
  const meta = sectionMeta.get(id);

  if (!meta || id === activeSectionId) return;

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

  if (!scrollMobileNav) return;

  const activeMobileLink = document.querySelector(
    `.mobile-link[data-link="${id}"]`,
  );

  activeMobileLink?.scrollIntoView({
    block: "nearest",
    inline: "center",
    behavior: "smooth",
  });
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
    updateActiveSection(id, { scrollMobileNav: false });
  });
});

window.addEventListener("scroll", requestSyncSectionState, {
  passive: true,
});
window.addEventListener("resize", requestSyncSectionState);
window.addEventListener("load", requestSyncSectionState);

requestSyncSectionState();
