package views

func DefaultPageModel() PageModel {
	navSections := defaultNavSections()

	return PageModel{
		DocumentTitle:        "RevoTale",
		DocumentDescription:  "We are a software company that specializes in building web applications. Elegant solutions for demanding tasks.",
		ActiveSectionID:      navSections[0].ID,
		RailBrandEyebrow:     "Live Site Map",
		RailBrandTitle:       "RevoTale",
		RailBrandDescription: "Games, notes, code, services, and browser tools arranged as a calm diagnostics deck.",
		RailStatusLabel:      "Status Readout",
		RailStatusText:       "Dock online. RevoTale content routed into the clean lab directory.",
		NavSections:          navSections,
		Hero:                 defaultHero(navSections[0]),
		Boards: []BoardSectionModel{
			defaultGamesBoard(navSections[1]),
			defaultBlogBoard(navSections[2]),
			defaultSourceBoard(navSections[3]),
			defaultServicesBoard(navSections[4]),
			defaultUtilitiesBoard(navSections[5]),
		},
		Footer: defaultFooter(navSections[6]),
	}
}

func defaultNavSections() []NavSection {
	return []NavSection{
		{
			ID:     "dock",
			Index:  "00 / Section",
			Label:  "Dock",
			Title:  "Dock",
			Status: "Dock online. Real RevoTale homepage structure loaded.",
		},
		{
			ID:     "games",
			Index:  "01 / Section",
			Label:  "Games",
			Title:  "Games",
			Status: "Browser Games active. Battleship by Link occupies the primary chamber.",
		},
		{
			ID:     "blog",
			Index:  "02 / Section",
			Label:  "Blog",
			Title:  "Blog",
			Status: "Blog active. Notes, micro tales, and post routes are in view.",
		},
		{
			ID:     "source",
			Index:  "03 / Section",
			Label:  "Open Source",
			Title:  "Open Source",
			Status: "Open Source active. Public repositories and direct GitHub routes are in view.",
		},
		{
			ID:     "services",
			Index:  "04 / Section",
			Label:  "Services",
			Title:  "Services",
			Status: "Self Hosted Services active. Public routes and source links are visible.",
		},
		{
			ID:     "utilities",
			Index:  "05 / Section",
			Label:  "Utilities",
			Title:  "Utilities",
			Status: "Utilities active. Practical browser tools are in view.",
		},
		{
			ID:     "footer",
			Index:  "06 / Section",
			Label:  "Footer",
			Title:  "Footer",
			Status: "Footer active. Languages, social routes, navigation, and privacy note are visible.",
		},
	}
}

func defaultHero(section NavSection) HeroModel {
	return HeroModel{
		Section: section,
		Eyebrow: "Software company / browser games / blog / open source / self hosted services / utilities",
		Title:   "Elegant solutions for demanding tasks.",
		Description: "We are a software company that specializes in building web applications. Elegant " +
			"solutions for demanding tasks.",
		Note: "RevoTale already exposes its real public structure through Browser Games, Blog, Open " +
			"Source, Self Hosted Services, and Utilities. This concept keeps that exact stack, but " +
			"recasts it as a bright lab directory with calm instrumentation, turret-inspired accents, " +
			"and a footer that feels closer to the live site.",
		Actions: []ActionLink{
			button("Search Site", "https://revotale.com/search?s="),
			ghostButton("View Notes", "https://revotale.com/blog/notes"),
			ghostButton("Open Navigation Map", "https://revotale.com/navigation-map"),
		},
		Chips: []string{
			"browser games",
			"current notes",
			"public code",
			"self hosting",
			"utilities",
		},
		Stats: []StatPanel{
			{
				Label:       "Boards",
				Value:       "5",
				Description: "Browser Games, Blog, Open Source, Services, Utilities.",
			},
			{
				Label:       "Notes",
				Value:       "10",
				Description: "Current note cards visible in the saved homepage.",
			},
			{
				Label:       "Languages",
				Value:       "8",
				Description: "Public locale entries listed in the live footer.",
			},
			{
				Label:       "Reach",
				Value:       "3",
				Description: "GitHub, Twitter, and email stay directly reachable.",
			},
		},
	}
}

func defaultGamesBoard(section NavSection) BoardSectionModel {
	return BoardSectionModel{
		Section:     section,
		Eyebrow:     "Browser Games",
		Title:       "Browser Games",
		Description: "We develop a games for browser to play online!",
		Actions: []ActionLink{
			ghostButton("Open Games Page", "https://revotale.com/browser-games"),
			button("Play Battleship by Link", "https://sea-battle.revotale.com"),
		},
		Cards: []CardModel{
			flagshipCard(
				"Current game",
				"Battleship by Link",
				"https://sea-battle.revotale.com",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/sea-battle.27ba381f.png",
				"Battleship by Link",
				"Tired of messaging boring text to your friend? Message him an invite link to join sea battle against you! No app download required. Lightweight game in browser for any device.",
				[]ActionLink{
					cardLink("Open game", "https://sea-battle.revotale.com"),
					secondaryCardLink("Browser games page", "https://revotale.com/browser-games"),
				},
				[]string{"invite by link", "no app download", "browser multiplayer"},
			),
		},
		RevealClass: "reveal",
	}
}

func defaultBlogBoard(section NavSection) BoardSectionModel {
	return BoardSectionModel{
		Section:     section,
		Eyebrow:     "Blog",
		Title:       "Blog",
		Description: "Sharing IT related stuff, news, science, experiences and thoughts.",
		Actions: []ActionLink{
			ghostButton("Open Blog", "https://revotale.com/blog"),
			button("View Notes", "https://revotale.com/blog/notes"),
			ghostButton("View Micro Tales", "https://revotale.com/blog/micro"),
		},
		Cards: []CardModel{
			notePlaceholderCard(
				"Daily Coder",
				"Mar 20, 2026 at 01:23 AM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				"Work in Progress: No-JS web framework",
				"https://revotale.com/blog/note/i-started-the-extraction-of-the-blog-web-engine",
				"I started extracting the blog's internal micro web framework into a separate project. The brand-new framework is called No-JS because it was created to eliminate JavaScript and Node.js from the server runtime.",
				"Daily Coder",
				"Open-Source Software",
			),
			noteImageCard(
				"Insights",
				"Mar 11, 2026 at 04:46 PM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				"Google indexing disabled for a blog due to accidental misconfiguration",
				"https://revotale.com/blog/note/the-same-issue-mentioned-in-httpsblogrevotalecomnoteit-took-5-days-to-index-the-personal-revotale-website-after-icorrect-robots-txthttpsblogrevotalecomnoteit-took-5-days-to-index-the-personal-revotale-website-after-icorrect-robots-txt",
				"https://revotale.com/cdn/image/s3/1920/main_/Screenshot%202026-03-11%20at%2016.49.08.png",
				"Google Search Console robots.txt issue screenshot",
				"The same robots.txt issue that previously affected the personal site occurred again after migrating the blog to a new design and tech stack, even after the infrastructure fix.",
				"Insights",
				"Daily Coder",
			),
			notePlaceholderCard(
				"Changelog",
				"Feb 8, 2026 at 12:29 AM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				"Sea Battle Game has been moved",
				"https://revotale.com/blog/note/sea-battle-game-has-been-moved-from-httpsrevotalecomsea-battle-game-url-to-httpssea-battlerevotalecomen",
				"Sea Battle moved from the old `revotale.com/sea-battle-game` route to `sea-battle.revotale.com/en/`, and the web client is now being built as a separate internal repository.",
				"Changelog",
			),
			noteImageCard(
				"Reflections",
				"Jan 12, 2026 at 02:08 AM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				"Reflection on how 55% of Reddit voters deny the bias against content containing dashes",
				"https://revotale.com/blog/note/reflection-on-how-66-of-reddit-voters-deny-the-bias-against-content-containing-dashes",
				"https://revotale.com/cdn/image/s3/1920/main_/Screenshot%202026-01-12%20at%2002.11.20.png",
				"Screenshot of the 44.5% upvote stats",
				"A follow-up reflection on the Reddit thread about dashes being mislabeled as AI, after the post settled at a 44.5% upvote ratio and the bias still felt obvious.",
				"Reflections",
			),
			noteImageCard(
				"Daily Coder",
				"Jan 5, 2026 at 03:08 PM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				"How did I fail to make lightweight NextJS runtime",
				"https://revotale.com/blog/note/how-did-i-fail-to-make-my-nextjs-runtime-lightweight",
				"https://revotale.com/cdn/image/s3/1920/main_/Screenshot%202026-01-05%20at%2015.13.54.png",
				"Git changes screenshot for the lightweight NextJS runtime attempt",
				"A postmortem on trying to replace a heavy production Next.js runtime with a lightweight Go-based setup, only to run into SEO and canonical URL constraints.",
				"Daily Coder",
			),
			notePlaceholderCard(
				"Daily Coder",
				"Dec 21, 2025 at 02:37 AM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				`How to use labels "bug", "feature", "improvement" or "chore” during development of program`,
				"https://revotale.com/blog/note/how-to-use-labels-bug-feature-improvement-or-chore-during-development-of-program",
				`Explaining when to use bug, feature, improvement, or chore labels while working on an IT project, with practical guidance for categorizing work clearly.`,
				"Daily Coder",
			),
			noteImageCard(
				"Sea Battle Game",
				"Oct 31, 2025 at 03:32 PM",
				"Grisaia",
				"https://revotale.com/blog/author/grisaia",
				"Battleship update: Chat with your opponent",
				"https://revotale.com/blog/note/battle-ship-updated-added-chatting-with-your-opponent",
				"https://revotale.com/cdn/image/s3/1920/main_/Screenshot%202025-11-03%20at%2021.10.52.png",
				"Battleship update chat screenshot",
				"Real-time chat messaging between opponents, emoji reactions, and a set of internal bug fixes and gameplay improvements for smoother Sea Battle sessions.",
				"Sea Battle Game",
				"Changelog",
			),
			notePlaceholderCard(
				"Daily Coder",
				"Oct 30, 2025 at 03:51 PM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				"Reasons to containerize the development workflow",
				"https://revotale.com/blog/note/reasons-to-containerize-development-workflow",
				"A practical argument for development containers: production parity, cleaner onboarding, fewer environment conflicts, and a more reproducible team workflow.",
				"Daily Coder",
			),
			noteImageCard(
				"AI Usage Case",
				"Oct 24, 2025 at 12:49 AM",
				"Grisaia",
				"https://revotale.com/blog/author/grisaia",
				"Liquid Glass Revotale Logo",
				"https://revotale.com/blog/note/liquid-glass-revotale-logo-chatgpt",
				"https://revotale.com/cdn/image/s3/1920/main_/ChatGPT%20Image%20Sep%2025,%202025%20at%2011_45_29%20PM.png",
				"Liquid Glass Revotale Logo",
				"Since Apple released the Liquid Glass design for their products, the project explored how a new RevoTale logo could look when generated with that direction in mind.",
				"AI Usage Case",
			),
			notePlaceholderCard(
				"Random Thought",
				"Aug 15, 2025 at 10:50 AM",
				"l-you",
				"https://revotale.com/blog/author/l-you",
				"Populism as a Consequence of Democracy",
				"https://revotale.com/blog/note/689ee6339e9e2e0a003b17c7",
				"A reflection on populism as a product of democracy itself, especially when emotional incentives, limited information, and attention-driven media shape political choice.",
				"Random Thought",
				"Politics",
			),
		},
		RevealClass: "reveal delay-1",
	}
}

func defaultSourceBoard(section NavSection) BoardSectionModel {
	return BoardSectionModel{
		Section:     section,
		Eyebrow:     "Open Source",
		Title:       "Open Source",
		Description: "Sharing the code with the open source community to help the world move forward faster.",
		Actions: []ActionLink{
			ghostButton("Open GitHub Profile", "https://github.com/RevoTale"),
		},
		Cards: []CardModel{
			imageCard(
				"GitHub",
				"Obsidian Folder By Tags Distributor Plugin",
				"https://github.com/RevoTale/obsidian-folder-by-tags-distributor",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/obsidian-tag-plugin.0e12fde3.png",
				"Obsidian Folder By Tags Distributor Plugin",
				"Automatically sort your Obsidian Vault notes between folders based on tags and keep folder structure aligned with tag structure.",
				[]ActionLink{
					cardLink("Open repository", "https://github.com/RevoTale/obsidian-folder-by-tags-distributor"),
				},
				"plugin",
				"obsidian",
			),
			imageCard(
				"GitHub",
				"Lovely Eye",
				"https://github.com/RevoTale/lovely-eye",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/lovely-eye.10fb9c8f.png",
				"Lovely Eye",
				"Privacy-first, open-source analytics with a simple dashboard that you can self-host.",
				[]ActionLink{
					cardLink("Open repository", "https://github.com/RevoTale/lovely-eye"),
				},
				"analytics",
				"privacy-first",
			),
			imageCard(
				"GitHub",
				"Google reCAPTCHA V3 for React",
				"https://github.com/RevoTale/react-grecaptcha-v3",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/recaptch-v3.48600aff.png",
				"Google reCAPTCHA V3 for React",
				"Invisible Google reCAPTCHA integration into any React application without sacrificing UX or Page Speed Score.",
				[]ActionLink{
					cardLink("Open repository", "https://github.com/RevoTale/react-grecaptcha-v3"),
				},
				"React",
				"security",
			),
			imageCard(
				"GitHub",
				"Scroll restoration for Next.js",
				"https://github.com/RevoTale/next-scroll-restorer",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/scroll-restoration.735d51f4.png",
				"Scroll restoration for Next.js",
				"Scroll restoration for Next.js built from scratch as a production-oriented replacement for buggy native behavior.",
				[]ActionLink{
					cardLink("Open repository", "https://github.com/RevoTale/next-scroll-restorer"),
				},
				"Next.js",
				"frontend",
			),
		},
		RevealClass: "reveal delay-2",
	}
}

func defaultServicesBoard(section NavSection) BoardSectionModel {
	return BoardSectionModel{
		Section:     section,
		Eyebrow:     "Self Hosted Services",
		Title:       "Self Hosted Services",
		Description: "Self-hosting open-source projects for personal use. My thanks to the authors and contributors of those projects!",
		Actions: []ActionLink{
			ghostButton("Open Services Page", "https://revotale.com/homelab"),
		},
		Cards: []CardModel{
			textCard(
				"Public service",
				"Watcharr",
				"https://tv.revotale.com/",
				"Watcharr is an open source, self-hostable watched list for movies, TV series, anime, and games with user authentication, modern UI, and very simple setup.",
				[]ActionLink{
					cardLink("Open service", "https://tv.revotale.com/"),
					secondaryCardLink("Open on GitHub", "https://github.com/sbondCo/Watcharr"),
				},
				"watch list",
				"self-hosted",
			),
			textCard(
				"Public service",
				"Gatus",
				"https://board.revotale.com/",
				"Gatus is a developer-oriented status page that monitors services with HTTP, ICMP, TCP, and DNS checks and exposes a public status view.",
				[]ActionLink{
					cardLink("Open service", "https://board.revotale.com/"),
					secondaryCardLink("Open on GitHub", "https://github.com/TwiN/gatus"),
				},
				"status board",
				"monitoring",
			),
			textCard(
				"Public service",
				"Memos",
				"https://notes.revotale.com/",
				"Memos is an open-source, lightweight note-taking solution. The pain-less way to create your meaningful notes. Your Notes, Your Way.",
				[]ActionLink{
					cardLink("Open service", "https://notes.revotale.com/"),
					secondaryCardLink("Open on GitHub", "https://github.com/usememos/memos"),
				},
				"notes",
				"lightweight",
			),
		},
		RevealClass: "reveal delay-3",
	}
}

func defaultUtilitiesBoard(section NavSection) BoardSectionModel {
	return BoardSectionModel{
		Section:     section,
		Eyebrow:     "Utilities",
		Title:       "Utilities",
		Description: "Tools that simplify the daily life of the average person.",
		Actions: []ActionLink{
			ghostButton("Open Utilities Page", "https://revotale.com/utilities"),
		},
		Cards: []CardModel{
			imageCard(
				"Utility",
				"Record Randomizer",
				"https://revotale.com/utilities/random-record-selector",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/record-randomizer.f4ca1d0a.png",
				"Record Randomizer",
				"Enter the list of records, spin the wheel and get a randomly selected line. Perfect for giveaways, decision making, or any quick random selection.",
				[]ActionLink{
					cardLink("Open tool", "https://revotale.com/utilities/random-record-selector"),
				},
				"randomizer",
				"browser tool",
			),
			imageCard(
				"Utility",
				"URL Encoder/Decoder",
				"https://revotale.com/utilities/url/encode-decode",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/encode-decode.b57f150c.png",
				"URL Encoder/Decoder",
				"Simple tool to decode or encode URL entities without programming knowledge.",
				[]ActionLink{
					cardLink("Open tool", "https://revotale.com/utilities/url/encode-decode"),
				},
				"text",
				"encode / decode",
			),
			imageCard(
				"Utility",
				"Video Speed Changer",
				"https://revotale.com/utilities/video-speed-up-slow-down",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/video-speed-changer.314e6ab3.png",
				"Video Speed Changer",
				"Change the speed of the video directly in the browser. No data is shared with any server because processing is done on your device through WASM.",
				[]ActionLink{
					cardLink("Open tool", "https://revotale.com/utilities/video-speed-up-slow-down"),
				},
				"video",
				"WASM",
			),
			imageCard(
				"Utility",
				"Screen Fill Gallery",
				"https://revotale.com/utilities/screen-fill-gallery",
				"https://revotale.com/cdn/image/relative/1920/_next/static/media/screen-fill-gallery.57246226.png",
				"Screen Fill Gallery",
				"Upload images and fill your entire screen equally while preserving aspect ratios. Perfect for immersive photo galleries.",
				[]ActionLink{
					cardLink("Open tool", "https://revotale.com/utilities/screen-fill-gallery"),
				},
				"gallery",
				"screen fill",
			),
		},
		RevealClass: "reveal delay-4",
	}
}

func defaultFooter(section NavSection) FooterModel {
	return FooterModel{
		Section:     section,
		Eyebrow:     "Footer",
		Title:       "Footer navigation, locales, and reach-out links.",
		Description: "The real footer on RevoTale does real work: locale switching, social/contact routes, website navigation, the navigation map, and the privacy note about Lovely Eye analytics.",
		Actions: []ActionLink{
			button("Open Website Navigation Map", "https://revotale.com/navigation-map"),
			ghostButton("GitHub", "https://github.com/RevoTale"),
			ghostButton("Twitter", "https://twitter.com/RevoTale"),
		},
		Summary: FooterSummary{
			Title:      "Privacy",
			TextBefore: "We care about your privacy. Analytics are powered by ",
			LinkLabel:  "Open Source software",
			LinkURL:    "https://github.com/RevoTale/lovely-eye",
			TextAfter:  ".",
		},
		Lists: []FooterList{
			{
				Class:  "footer-meta footer-meta-languages",
				Kicker: "Languages",
				Links: []FooterLink{
					{Label: "English", URL: "https://revotale.com/"},
					{Label: "Deutsch", URL: "https://revotale.com/de"},
					{Label: "Español", URL: "https://revotale.com/es"},
					{Label: "हिंदी", URL: "https://revotale.com/hi"},
					{Label: "Українська", URL: "https://revotale.com/uk"},
					{Label: "Русский", URL: "https://revotale.com/ru"},
					{Label: "日本語", URL: "https://revotale.com/ja"},
					{Label: "Français", URL: "https://revotale.com/fr"},
				},
			},
			{
				Class:  "footer-meta footer-meta-reach",
				Kicker: "Reach out to us",
				Links: []FooterLink{
					{Label: "GitHub", URL: "https://github.com/RevoTale"},
					{Label: "Twitter", URL: "https://twitter.com/RevoTale"},
					{Label: "contact@revotale.com", URL: "mailto:contact@revotale.com"},
				},
			},
			{
				Class:  "footer-meta footer-meta-nav",
				Kicker: "Navigation",
				Links: []FooterLink{
					{Label: "Services", URL: "https://revotale.com/homelab"},
					{Label: "Blog", URL: "https://revotale.com/blog"},
					{Label: "Notes", URL: "https://revotale.com/blog/notes"},
					{Label: "Classic Battleship Game", URL: "https://sea-battle.revotale.com"},
					{Label: "For you, sweetheart", URL: "https://revotale.com/love-rain"},
				},
			},
		},
		BottomLeft:  "© 2026 RevoTale. All rights reserved.",
		BottomRight: "Real routes, real content, clean lab shell.",
	}
}

func button(label, url string) ActionLink {
	return ActionLink{
		Label: label,
		URL:   url,
		Class: "btn",
	}
}

func ghostButton(label, url string) ActionLink {
	return ActionLink{
		Label: label,
		URL:   url,
		Class: "btn-ghost",
	}
}

func cardLink(label, url string) ActionLink {
	return ActionLink{
		Label: label,
		URL:   url,
		Class: "card-link",
	}
}

func secondaryCardLink(label, url string) ActionLink {
	return ActionLink{
		Label: label,
		URL:   url,
		Class: "card-link secondary",
	}
}

func flagshipCard(kicker, title, url, imageURL, imageAlt, description string, links []ActionLink, chips []string) CardModel {
	return CardModel{
		Variant:          "flagship",
		SpanAll:          true,
		Kicker:           kicker,
		Title:            title,
		PrimaryURL:       url,
		Description:      description,
		Media:            &CardMedia{Class: "is-prominent", Title: title, ImageURL: imageURL, ImageAlt: imageAlt},
		Links:            links,
		Chips:            chips,
		DescriptionClass: "",
	}
}

func imageCard(kicker, title, url, imageURL, imageAlt, description string, links []ActionLink, chips ...string) CardModel {
	return CardModel{
		Kicker:      kicker,
		Title:       title,
		PrimaryURL:  url,
		Description: description,
		Media: &CardMedia{
			Class:    "note-thumb",
			ImageURL: imageURL,
			ImageAlt: imageAlt,
		},
		Links: links,
		Chips: chips,
	}
}

func textCard(kicker, title, url, description string, links []ActionLink, chips ...string) CardModel {
	return CardModel{
		Kicker:      kicker,
		Title:       title,
		PrimaryURL:  url,
		Description: description,
		Links:       links,
		Chips:       chips,
	}
}

func noteImageCard(kicker, date, authorName, authorURL, title, url, imageURL, imageAlt, excerpt string, chips ...string) CardModel {
	return CardModel{
		Kicker:           kicker,
		Title:            title,
		PrimaryURL:       url,
		Description:      excerpt,
		DescriptionClass: "note-excerpt",
		Media: &CardMedia{
			Class:    "note-thumb",
			ImageURL: imageURL,
			ImageAlt: imageAlt,
		},
		MetaRows: noteMeta(date, authorName, authorURL),
		Links: []ActionLink{
			cardLink("Open note", url),
		},
		Chips: chips,
	}
}

func notePlaceholderCard(kicker, date, authorName, authorURL, title, url, excerpt string, chips ...string) CardModel {
	return CardModel{
		Kicker:           kicker,
		Title:            title,
		PrimaryURL:       url,
		Description:      excerpt,
		DescriptionClass: "note-excerpt",
		Media: &CardMedia{
			Class:           "note-thumb placeholder",
			PlaceholderText: "No image",
		},
		MetaRows: noteMeta(date, authorName, authorURL),
		Links: []ActionLink{
			cardLink("Open note", url),
		},
		Chips: chips,
	}
}

func noteMeta(date, authorName, authorURL string) []MetaRow {
	return []MetaRow{
		{
			Class: "note-meta",
			Items: []MetaItem{
				{Text: date, Class: "note-date"},
				{Text: authorName, URL: authorURL},
			},
		},
	}
}
