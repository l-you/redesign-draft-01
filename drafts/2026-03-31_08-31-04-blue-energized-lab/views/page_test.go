package views

import (
	"bytes"
	"context"
	"strings"
	"testing"
)

func TestPageRenderSmoke(t *testing.T) {
	t.Parallel()

	var output bytes.Buffer

	if err := Page().Render(context.Background(), &output); err != nil {
		t.Fatalf("render page: %v", err)
	}

	html := output.String()

	expectedSections := []string{
		`id="dock"`,
		`id="games"`,
		`id="blog"`,
		`id="source"`,
		`id="services"`,
		`id="utilities"`,
		`id="footer"`,
	}

	for _, sectionID := range expectedSections {
		assertContains(t, html, sectionID)
	}

	expectedHooks := []string{
		`id="status-text"`,
		`id="mobile-section-index"`,
		`id="mobile-section-title"`,
		`id="mobile-section-inline-index"`,
		`id="mobile-section-inline-title"`,
		`/static/flags/4x3/gb.svg`,
		`/static/flags/4x3/jp.svg`,
		`href="/static/swiper-bundle.min.css"`,
		`href="/static/css/00-base.css"`,
		`href="/static/css/10-layout-nav.css"`,
		`href="/static/css/20-hero.css"`,
		`href="/static/css/30-boards.css"`,
		`href="/static/css/40-footer.css"`,
		`href="/static/css/50-effects.css"`,
		`href="/static/css/60-responsive.css"`,
		`href="/static/css/70-theme-dark.css"`,
		`href="/static/css/80-motion.css"`,
		`src="/static/swiper-bundle.min.js" defer`,
		`src="/static/js/00-runtime.js" defer`,
		`src="/static/js/10-carousels.js" defer`,
		`src="/static/js/20-hero-lens.js" defer`,
		`src="/static/js/30-navigation.js" defer`,
		`class="nav-item nav-item-rail rail-link active" href="#dock" data-link="dock"`,
		`class="nav-item nav-item-mobile mobile-link active" href="#dock" data-link="dock" data-mobile-link`,
		`data-cards-carousel`,
		`class="board-carousel-controls"`,
		`class="swiper-wrapper"`,
		`class="swiper-slide card-slide"`,
		`class="swiper-scrollbar carousel-scrollbar"`,
		`class="swiper-button-prev carousel-nav carousel-nav-prev"`,
		`class="swiper-button-next carousel-nav carousel-nav-next"`,
		`data-carousel-prev`,
		`data-carousel-next`,
		`data-carousel-scrollbar`,
		`class="hero-lens-branch-count">45 notes</span>`,
		`class="hero-lens-branch-count">19 repos</span>`,
		`data-section-index="03 / Section"`,
		`data-section-number="03"`,
		`data-section-title="Open Source"`,
		`data-section-status="Utilities active. Practical browser tools are in view."`,
	}

	for _, hook := range expectedHooks {
		assertContains(t, html, hook)
	}

	representativeContent := []string{
		"Elegant solutions for demanding tasks.",
		"Battleship by Link",
		"Work in Progress: No-JS web framework",
		"Lovely Eye",
		"Watcharr",
		"Record Randomizer",
		"Open Website Navigation Map",
		"For you, sweetheart ❤️",
	}

	for _, text := range representativeContent {
		assertContains(t, html, text)
	}

	if count := strings.Count(html, `href="#games" data-link="games"`); count != 2 {
		t.Fatalf("expected games nav link in both mobile and rail nav, got %d", count)
	}

	if count := strings.Count(html, `href="#footer" data-link="footer"`); count != 2 {
		t.Fatalf("expected footer nav link in both mobile and rail nav, got %d", count)
	}

	if count := strings.Count(html, `data-cards-carousel`); count != 5 {
		t.Fatalf("expected 5 board carousels, got %d", count)
	}
}

func assertContains(t *testing.T, html, needle string) {
	t.Helper()

	if !strings.Contains(html, needle) {
		t.Fatalf("expected rendered page to contain %q", needle)
	}
}
