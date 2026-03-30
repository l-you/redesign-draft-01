const links = document.querySelectorAll("[data-link]");
const sections = Array.from(document.querySelectorAll("[data-section]"));
const status = document.getElementById("status-text");
const mobileSectionIndex = document.getElementById("mobile-section-index");
const mobileSectionTitle = document.getElementById("mobile-section-title");
const mobileBar = document.querySelector(".mobile-bar");
const initialSectionId = sections[0]?.getAttribute("id") ?? "dock";

let activeSectionId = initialSectionId;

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

const getCurrentSectionId = () => {
  const offset = getScrollOffset();
  let currentId = sections[0]?.getAttribute("id") ?? initialSectionId;

  sections.forEach(section => {
    const top = section.getBoundingClientRect().top;

    if (top - offset <= 0) {
      currentId = section.getAttribute("id");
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
