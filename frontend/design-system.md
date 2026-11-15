# Design system

White and minimalist, coloured by the Goodlad Twinstars logo. Every value lives
as a CSS variable in `src/index.css`.

## Colour: 60 / 30 / 10

| Share | Token | Hex | Use |
|---|---|---|---|
| 60% | `--paper` | `#FFFFFF` | Page background |
| | `--band` | `#F4F7FB` | Alternating sections, source rows |
| 30% | `--navy` | `#2E5B81` | Wordmark colour: buttons, links, headings accents, closing band |
| | `--ink` | `#14263A` | Body text |
| | `--muted` | `#4B5E73` | Secondary text |
| | `--line` | `#DBE3EC` | Rules and borders |
| 10% | `--cyan` → `--plum` | `#1ACEDE` → `#5B2475` | The logo gradient. Only for evidence: citation markers, focus rings, the sheet's top rule |
| Status | `--flag` | `#A3361F` | A mismatch amount, errors |

Cyan is never used for text on white (contrast too low). Navy on white is 7:1.

## Type

- **Zilla Slab** 600/700: headings. Echoes the logo's slab wordmark.
- **Public Sans** 400/500/600: body. Plain and legible; tabular figures so ₹ amounts align.
- Sentence case everywhere. No all-caps labels.

## Layout and structure

- Left-aligned content on a 1,160px shell; line length capped near 64 characters.
- The hero shows the job: a question, a cited answer, and its sources.
- Numbers appear only for real sequences (Upload → Ask → Check; the pilot's days).
- Lists with rules instead of grids of identical cards.

## Motion

One moment: on load, the answer and its sources settle in under the question.
Everything else is still. Reduced-motion users see no animation.

## Copy

Plain verbs, the customer's words (vouching, Day Book, GSTIN), buttons that say
what happens ("Book a pilot visit", "Add document", "Ask"). Every sample is
labelled fictional.
