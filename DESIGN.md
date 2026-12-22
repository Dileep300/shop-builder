# Design rules

These rules cover the builder: the start screen, the editor and the dashboard. The shop
pages buyers see are separate. Each one uses its seller's own colours, fonts and layout
(`css/shop.css`), so nothing here applies to them.

Use only the values below. The colour names are CSS variables at the top of `css/builder.css`.

## Colours

| Name | Value | Used for |
| --- | --- | --- |
| `--page`, `--surface` | `#ffffff` | Page and cards |
| Pale green | `#eaf1ed` | Large start screen bands (`css/start.css`) |
| Pale grey-green | `#f3f6f4` | Small boxes inside a card |
| Track | `#e3e9e5` | Empty part of bars and switches |
| `--ink` | `#14211b` | Text, and the chosen option in a switch |
| `--muted` | `#51605a` | Hints and captions |
| `--line`, `--line-strong` | `#dbe3de`, `#b4c2ba` | Borders; the strong one is for inputs |
| `--green` | `#234f3a` | Main buttons, links, the big green areas |
| Dark green | `#173c2b` | Main button when the pointer is on it |
| `--sage`, `--mint`, `--lime` | `#8fc3a1`, `#d9ebe0`, `#bfe3cc` | Logo mark, "done" and small tags |
| `--focus` | `#2f7d57` | Keyboard focus ring |
| `--danger` | `#b42318` | Errors and deleting |
| Sample | `#fff4d6` with `#7a5a00` | Only for made-up numbers in the dashboard |

`--sky` and `--lilac` are older names that now hold the same value as `--mint`.

## Type

One font: Public Sans, stored in `css/fonts/` (SIL Open Font License).

| Use | Size | Weight | Line height |
| --- | --- | --- | --- |
| Start headline | 2.2 to 4.75rem | 630 | 1.03 |
| "What do you sell?" | 2.2 to 4.5rem | 630 | 1.1 |
| Start section headings | 1.7 to 2.9rem | 630 | 1.1 |
| Editor and dashboard title | 1.7 to 2.3rem | 630 | 1.1 |
| Card headings | 1.2 to 1.6rem | 630 | 1.15 |
| Start screen text | 1.05 to 1.1rem | 400 | 1.5 |
| Editor text | 1rem | 400 | 1.45 |
| Labels and hints | .8 to .95rem | 600 and 400 | 1.45 |

No text under 11px. No small capital labels above headings, no italic words in headings.

## Space, corners and shadows

- Side margin on the start screen: `--side`, 1.1 to 3.5rem.
- Space above and below a start section: 3 to 7.5rem.
- Corners: buttons 999px, cards 14 to 20px, inputs 10px, pictures 12 to 16px.
- Shadows only on things that float: pop-ups, the phone preview, the Edit / Preview switch.
  The progress card has a very light one.

## Parts

- **Main button** `.btn`: green, white text. At least 44px high on phones.
- **Second button** `.btn.outline`: white with a grey-green border.
- **Switches**: the chosen side is dark (`--ink`) or white on a grey track.
- **Shop type**: product picture, name, what it asks for, then a "See a demo shop" link.
- **Help**: a small "i" next to the label opens a pop-up.
- **Start example**: always drawn by the real shop code, never a picture of it.

## Movement

Start sections slide in once. Nothing moves on its own on the start screen. Everything is
switched off for people who ask their device for reduced motion.
