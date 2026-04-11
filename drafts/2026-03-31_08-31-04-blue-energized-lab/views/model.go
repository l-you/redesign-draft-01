package views

import (
	"strconv"
	"strings"
)

type PageModel struct {
	DocumentTitle        string
	DocumentDescription  string
	ActiveSectionID      string
	RailBrandEyebrow     string
	RailBrandTitle       string
	RailBrandDescription string
	RailStatusLabel      string
	RailStatusText       string
	MobileCaption        string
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

type NavItemVariant string

const (
	NavItemVariantRail   NavItemVariant = "rail"
	NavItemVariantMobile NavItemVariant = "mobile"
)

type NavItemModel struct {
	Section NavSection
	Variant NavItemVariant
}

type SectionShellModel struct {
	Section     NavSection
	RootClass   string
	RevealClass string
}

type SectionHeaderVariant string

const (
	SectionHeaderVariantHero   SectionHeaderVariant = "hero"
	SectionHeaderVariantBoard  SectionHeaderVariant = "board"
	SectionHeaderVariantFooter SectionHeaderVariant = "footer"
)

type SectionHeaderModel struct {
	Section     NavSection
	Variant     SectionHeaderVariant
	Eyebrow     string
	Title       string
	Description string
}

type HeroModel struct {
	Section     NavSection
	Eyebrow     string
	Title       string
	Description string
	Note        string
	Actions     []ActionLink
	Chips       []string
	Lens        HeroLensModel
	Stats       []StatPanel
}

type HeroLensModel struct {
	Kicker   string
	HubLabel string
	HubMeta  string
	Readout  string
	Branches []HeroLensBranch
}

type HeroLensBranch struct {
	ID        string
	SectionID string
	Label     string
	Detail    string
	Children  []HeroLensChild
}

type HeroLensChild struct {
	Label string
	URL   string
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

type FooterCardVariant string

const (
	FooterCardVariantLanguages  FooterCardVariant = "languages"
	FooterCardVariantReach      FooterCardVariant = "reach"
	FooterCardVariantNavigation FooterCardVariant = "navigation"
)

type FooterModel struct {
	Section     NavSection
	Eyebrow     string
	Title       string
	Description string
	Reach       FooterListModel
	Directory   []FooterListModel
	Map         FooterMapModel
	Summary     FooterSummary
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

type FooterListModel struct {
	Variant     FooterCardVariant
	Kicker      string
	Title       string
	Description string
	MailLabel   string
	Links       []FooterLink
}

type FooterMapModel struct {
	Kicker      string
	Description string
	Action      ActionLink
	ActionLabel string
}

type FooterLink struct {
	Label    string
	URL      string
	FlagCode string
}

func firstNavSection(sections []NavSection) NavSection {
	if len(sections) == 0 {
		return NavSection{}
	}

	return sections[0]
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

func fallbackString(value, fallback string) string {
	if value != "" {
		return value
	}

	return fallback
}

func navItems(sections []NavSection, variant NavItemVariant) []NavItemModel {
	items := make([]NavItemModel, 0, len(sections))

	for _, section := range sections {
		items = append(items, NavItemModel{
			Section: section,
			Variant: variant,
		})
	}

	return items
}

func sectionShellClasses(shell SectionShellModel) string {
	return joinClasses(shell.RootClass, shell.RevealClass)
}

func heroShell(hero HeroModel) SectionShellModel {
	return SectionShellModel{
		Section:   hero.Section,
		RootClass: "hero",
	}
}

func heroLensChildID(branch HeroLensBranch, index int) string {
	return branch.ID + "-child-" + strconv.Itoa(index)
}

func heroLensChildCount(branch HeroLensBranch) string {
	return strconv.Itoa(len(branch.Children))
}

func boardShell(board BoardSectionModel) SectionShellModel {
	return SectionShellModel{
		Section:     board.Section,
		RootClass:   "board",
		RevealClass: board.RevealClass,
	}
}

func footerShell(footer FooterModel) SectionShellModel {
	return SectionShellModel{
		Section:     footer.Section,
		RootClass:   "footer-zone",
		RevealClass: "reveal",
	}
}

func heroHeader(hero HeroModel) SectionHeaderModel {
	return SectionHeaderModel{
		Section:     hero.Section,
		Variant:     SectionHeaderVariantHero,
		Eyebrow:     hero.Eyebrow,
		Title:       hero.Title,
		Description: hero.Description,
	}
}

func boardHeader(board BoardSectionModel) SectionHeaderModel {
	return SectionHeaderModel{
		Section:     board.Section,
		Variant:     SectionHeaderVariantBoard,
		Eyebrow:     boardEyebrow(board),
		Title:       boardTitle(board),
		Description: board.Description,
	}
}

func footerHeader(footer FooterModel) SectionHeaderModel {
	return SectionHeaderModel{
		Section:     footer.Section,
		Variant:     SectionHeaderVariantFooter,
		Eyebrow:     footer.Eyebrow,
		Title:       footer.Title,
		Description: footer.Description,
	}
}

func footerListCardClasses(card FooterListModel) string {
	return joinClasses(
		"footer-card",
		"surface-card",
		"footer-card-"+string(card.Variant),
	)
}

func footerLinkListClasses(card FooterListModel) string {
	return joinClasses(
		"footer-link-list",
		boolClass(card.Variant == FooterCardVariantLanguages, "footer-link-list-columns"),
		boolClass(card.Variant == FooterCardVariantNavigation, "footer-link-list-nav"),
	)
}

func footerFlagIconURL(code string) string {
	return "/static/flags/4x3/" + strings.ToLower(code) + ".svg"
}

func cardClasses(card CardModel) string {
	return joinClasses("card", "surface-card")
}

func cardSlideClasses(card CardModel) string {
	return joinClasses("swiper-slide", "card-slide")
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

func boardEyebrow(board BoardSectionModel) string {
	return fallbackString(board.Eyebrow, sectionTitle(board.Section))
}

func boardTitle(board BoardSectionModel) string {
	return fallbackString(board.Title, sectionTitle(board.Section))
}
