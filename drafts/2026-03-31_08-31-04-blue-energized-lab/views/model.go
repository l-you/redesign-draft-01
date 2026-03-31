package views

import "strings"

type PageModel struct {
	DocumentTitle        string
	DocumentDescription  string
	ActiveSectionID      string
	RailBrandEyebrow     string
	RailBrandTitle       string
	RailBrandDescription string
	RailStatusLabel      string
	RailStatusText       string
	NavSections          []NavSection
	Hero                 HeroModel
	Boards               []BoardSectionModel
	Footer               FooterModel
}

type NavSection struct {
	ID     string
	Index  string
	Label  string
	Title  string
	Status string
}

type HeroModel struct {
	Section     NavSection
	Eyebrow     string
	Title       string
	Description string
	Note        string
	Actions     []ActionLink
	Chips       []string
	Stats       []StatPanel
}

type StatPanel struct {
	Label       string
	Value       string
	Description string
}

type BoardSectionModel struct {
	Section     NavSection
	Eyebrow     string
	Title       string
	Description string
	Actions     []ActionLink
	Cards       []CardModel
	RevealClass string
}

type CardModel struct {
	Variant          string
	SpanAll          bool
	Wide             bool
	Kicker           string
	Title            string
	PrimaryURL       string
	Description      string
	DescriptionClass string
	Media            *CardMedia
	MetaRows         []MetaRow
	Links            []ActionLink
	Chips            []string
}

type CardMedia struct {
	URL             string
	Class           string
	Title           string
	ImageURL        string
	ImageAlt        string
	PlaceholderText string
}

type MetaRow struct {
	Class string
	Items []MetaItem
}

type MetaItem struct {
	Text  string
	URL   string
	Class string
}

type ActionLink struct {
	Label string
	URL   string
	Class string
}

type FooterModel struct {
	Section     NavSection
	Eyebrow     string
	Title       string
	Description string
	Actions     []ActionLink
	Summary     FooterSummary
	Lists       []FooterList
	BottomLeft  string
	BottomRight string
}

type FooterSummary struct {
	Title      string
	TextBefore string
	LinkLabel  string
	LinkURL    string
	TextAfter  string
}

type FooterList struct {
	Class  string
	Kicker string
	Links  []FooterLink
}

type FooterLink struct {
	Label string
	URL   string
}

func firstNavSection(sections []NavSection) NavSection {
	if len(sections) == 0 {
		return NavSection{}
	}

	return sections[0]
}

func firstAction(actions []ActionLink) ActionLink {
	if len(actions) == 0 {
		return ActionLink{}
	}

	return actions[0]
}

func remainingActions(actions []ActionLink) []ActionLink {
	if len(actions) <= 1 {
		return nil
	}

	return actions[1:]
}

func joinClasses(classes ...string) string {
	filtered := make([]string, 0, len(classes))

	for _, className := range classes {
		if className == "" {
			continue
		}

		filtered = append(filtered, className)
	}

	return strings.Join(filtered, " ")
}

func boolClass(enabled bool, className string) string {
	if enabled {
		return className
	}

	return ""
}

func sectionHref(id string) string {
	return "#" + id
}

func sectionTitle(section NavSection) string {
	if section.Title != "" {
		return section.Title
	}

	return section.Label
}

func sectionNumber(section NavSection) string {
	if len(section.Index) >= 2 {
		return section.Index[:2]
	}

	return section.Index
}

func boardSectionClasses(board BoardSectionModel) string {
	return joinClasses("board", board.RevealClass)
}

func cardClasses(card CardModel) string {
	return joinClasses(
		"card",
		boolClass(card.SpanAll, "span-all"),
		boolClass(card.Wide, "wide"),
		boolClass(card.Variant == "flagship", "is-flagship"),
	)
}

func cardSlideClasses(card CardModel) string {
	return joinClasses(
		"swiper-slide",
		"card-slide",
		boolClass(card.SpanAll, "span-all"),
		boolClass(card.Wide, "wide"),
		boolClass(card.Variant == "flagship", "is-flagship"),
	)
}

func cardMediaClasses(media *CardMedia) string {
	if media == nil {
		return ""
	}

	return joinClasses("card-media", media.Class)
}

func cardMediaHref(card CardModel) string {
	if card.Media == nil {
		return ""
	}

	if card.Media.URL != "" {
		return card.Media.URL
	}

	return card.PrimaryURL
}

func cardHasMediaLink(card CardModel) bool {
	return cardMediaHref(card) != ""
}
