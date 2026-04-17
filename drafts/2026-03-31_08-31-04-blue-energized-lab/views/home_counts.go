package views

import "fmt"

//go:generate go run ../cmd/generate-home-counts

func applyHomeBranchCounts(model *PageModel) {
	if model == nil {
		return
	}

	counts := map[string]string{
		"games":     pluralCount(boardCardCount(model.Boards, "games"), "game", "games"),
		"blog":      pluralCount(generatedBlogNotesTotal, "note", "notes"),
		"source":    pluralCount(generatedOpenSourceReposTotal, "repo", "repos"),
		"services":  pluralCount(boardCardCount(model.Boards, "services"), "service", "services"),
		"utilities": pluralCount(boardCardCount(model.Boards, "utilities"), "tool", "tools"),
	}

	for branchIdx := range model.Hero.Lens.Branches {
		sectionID := model.Hero.Lens.Branches[branchIdx].SectionID
		model.Hero.Lens.Branches[branchIdx].CountText = counts[sectionID]
	}
}

func boardCardCount(boards []BoardSectionModel, sectionID string) int {
	for _, board := range boards {
		if board.Section.ID == sectionID {
			return len(board.Cards)
		}
	}

	return 0
}

func pluralCount(count int, singular, plural string) string {
	if count <= 0 {
		return ""
	}
	if count == 1 {
		return fmt.Sprintf("%d %s", count, singular)
	}

	return fmt.Sprintf("%d %s", count, plural)
}
