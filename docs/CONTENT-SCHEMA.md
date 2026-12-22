# Content schema

One Markdown file per article: `src/content/articles/<slug>.md`. The slug is short, lower-case, hyphenated, in English.

```yaml
---
title: "Caching display methods on forms"
description: "One sentence, written for search results (max 160 chars)."
date: 2014-01-29            # original publication date
updated: 2026-10-10         # date of the rewrite (omit for untouched originals)
kind: article | note        # article = long piece (LinkedIn era and new ones); note = archive note from the blog
track: integrations | ai | xpp | platform
versions: ["AX 2012", "D365FO"]   # versions the content applies to
tags: ["forms", "performance"]
verdict: valid | changed | historical | to-review   # notes only: status in D365FO today
verdictNote: "One line: what changed or why it is history."
originalUrl: "https://dynamicsaxnotes.blogspot.com/..."  # where it was first published
mergedFrom: []              # other original URLs merged into this one
series: "integration-architecture"   # optional
seriesPart: 1                        # optional
pinned: false               # true = shown first on the home page
draft: false                # true = only in `npm run dev`, never in the built site
---
```

## Covers

Every article (`kind: article`) has a generated cover. `npm run covers` renders it to
`src/assets/covers/<slug>.jpg` (1280x720). The site shows it with Astro's `<Image>`
(sized WebP on cards and at the top of the article) and `getImage()` makes the
Open Graph, Twitter and JSON-LD JPEG. Notes have no cover and use `og-default.png`.
The validator fails if an article has no cover file.

**Cover card.** An article with a card, `src/content/covers/<slug>.json`, gets a
designed cover (`src/lib/cover-layouts.mjs`, site palette turned up) and a vertical
LinkedIn image, `src/assets/covers/linkedin/<slug>.jpg` (1080x1350, not used by the
site). An article without a card gets the "Notturno" cover (`src/lib/cover.mjs`):
the night sky with its title and track. The card is checked by the `covers`
collection in `src/content.config.ts`:

| Field | Meaning |
|---|---|
| `layout` | `map`, `receipt`, `number`, `split`, `plan`, `sign`, `photo` or `poster`, and the block with the same name |
| `accent` | `gold`, `violet` or `magenta` |
| `kicker`, `headline`, `sub` | the texts; `[word]` in brackets is drawn in the accent colour |
| `sources` | the sentences of the article every text comes from, copied word for word |

`poster` shows an artwork (public domain or our own, cropped to about 4:5 in
`public/images/art/`) as a tilted print, with its `credit` on the cover.

One design per article: the site cover and the LinkedIn image are the same card
(wide and tall). A LinkedIn post never gets an image the site does not have.

Every text on a cover comes from the article: the reviewer checks it against
`sources`. Two articles close in date don't share a layout.

The generated cover is the only cover: there is no `image` field, and the
validator fails if `image` or `imageAlt` appears (the original LinkedIn covers
were removed on 2026-10-12; they are in the git history).

The slug (file name) is the URL: `/articles/<slug>/` for both kinds. The schema is
enforced by `src/content.config.ts`: a note without `verdict` or a `description`
over 160 characters fails the build.

## Archive editorial pass

`src/data/editorial.json` feeds the "editorial pass" box on `/archive/`:
`retired` (reposts and link-only posts, credited or retired), `merged`
(duplicates merged into another note) and `bridges` (old notes that grew into a
new article: `{ "years": "2016 → 2026", "from": "Label translations by code",
"to": "an MCP server for X++ labels", "slug": "<article-slug>" }`). Notes kept is
counted from the content; notes on Blogger = kept + retired + merged.

## Body for a rewritten note

1. A short lead: the problem in two or three sentences.
2. `## In D365FO today` — rendered as the dark box of the design; only when the verdict is `changed` or `valid` and there is something useful to say; every claim linked to Microsoft Learn.
3. `## The original note` — the original content, cleaned up in English, code kept as it was (formatting fixed).
4. `## References` — links used.

## Body for a LinkedIn article

The author's text as published, converted to Markdown. Only formatting is fixed; wording is kept.
