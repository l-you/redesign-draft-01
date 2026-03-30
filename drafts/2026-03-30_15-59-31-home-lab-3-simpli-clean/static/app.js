const links = document.querySelectorAll("[data-link]");
      const sections = document.querySelectorAll("[data-section]");
      const status = document.getElementById("status-text");
      const mobileSectionIndex = document.getElementById("mobile-section-index");
      const mobileSectionTitle = document.getElementById("mobile-section-title");
      let activeSectionId = "dock";

      const sectionMeta = {
        dock: {
          index: "00 / Section",
          title: "Dock",
          status: "Dock online. Real RevoTale homepage structure loaded.",
        },
        games: {
          index: "01 / Section",
          title: "Games",
          status: "Browser Games active. Battleship by Link occupies the primary chamber.",
        },
        blog: {
          index: "02 / Section",
          title: "Blog",
          status: "Blog active. Notes, micro tales, and post routes are in view.",
        },
        source: {
          index: "03 / Section",
          title: "Open Source",
          status: "Open Source active. Public repositories and direct GitHub routes are in view.",
        },
        services: {
          index: "04 / Section",
          title: "Services",
          status: "Self Hosted Services active. Public routes and source links are visible.",
        },
        utilities: {
          index: "05 / Section",
          title: "Utilities",
          status: "Utilities active. Practical browser tools are in view.",
        },
        footer: {
          index: "06 / Section",
          title: "Footer",
          status: "Footer active. Languages, social routes, navigation, and privacy note are visible.",
        },
      };

      const updateActiveSection = (id, { scrollMobileNav = true } = {}) => {
        const meta = sectionMeta[id];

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

      const getScrollOffset = () =>
        window.matchMedia("(max-width: 780px)").matches ? 132 : 112;

      const getCurrentSectionId = () => {
        const offset = getScrollOffset();
        let currentId = sections[0]?.getAttribute("id") ?? "dock";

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
