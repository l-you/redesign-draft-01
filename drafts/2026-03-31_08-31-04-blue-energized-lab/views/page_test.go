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
		`class="rail-link active" href="#dock" data-link="dock"`,
		`class="mobile-link active" href="#dock" data-link="dock" data-mobile-link`,
		`data-section-index="03 / Section"`,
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
}

func assertContains(t *testing.T, html, needle string) {
	t.Helper()

	if !strings.Contains(html, needle) {
		t.Fatalf("expected rendered page to contain %q", needle)
	}
}
