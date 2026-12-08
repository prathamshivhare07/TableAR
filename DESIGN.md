# Table.AR Design System (`DESIGN.md`)

## Visual World
Warm oat-cream hospitality aesthetic: cream studio light (`#F3ECE1`), frosted linen cards (`#FAF6F0`), deep espresso ink (`#271811`), and terracotta accents (`#B56544` / `#9A4D2E`), paired with a dark espresso kitchen display (`#140F0C`).

## Color Tokens
| Role | Hex / Value | Usage |
| --- | --- | --- |
| `--canvas` | `#F3ECE1` | Primary oat-cream page ground (`.sunlit-backdrop`) |
| `--surface` | `#FAF6F0` | Elevated cards, modals, sidebar, forms |
| `--surface-tint` | `#EAE0D0` | Wells, dropzones, secondary fills, footer |
| `--espresso` | `#271811` | Primary ink, solid pill buttons, dark featured pricing, SuperAdmin header |
| `--umber` | `#6A584C` | Secondary body copy and muted labels |
| `--terracotta` | `#B56544` | Large display accents and dark-surface highlights |
| `--terracotta-ink` | `#9A4D2E` | Small accent text, prices, and badges on light surfaces |
| `--clay` | `#D29876` | Soft highlights on deep espresso surfaces |
| `--kds-bg` | `#140F0C` | High-contrast dark-roast espresso KDS background |
| `--kds-surface` | `#1C1512` | KDS kanban columns (`Incoming`, `In the Pass`, `Ready for Pickup`) |
| `--kds-card` | `#241B17` | Individual kitchen order ticket cards |

## Typography
- **Display (`.font-editorial`)**: `Newsreader Variable` (`opsz` auto, upright & true italic) for split hero display (`Kill the Menu. Serve the experience.`), dish titles, and KPI numbers.
- **UI & Body (`font-sans`)**: `Outfit Variable` for crisp wordmarks (`Table.AR`), nav links, body copy, and buttons.
- **Telemetry (`font-mono`)**: `JetBrains Mono` with `tabular-nums` for prices, order numbers, seat counts, and live KDS timers.

## Component Grammar
- **Buttons**: `rounded-full` espresso pills (`.btn-espresso`), `40px` circular outline arrow buttons (`.btn-circle-arrow`), and outlined espresso pills (`.btn-outline-espresso`). Zero hard offset shadows.
- **Surfaces**: `1px solid rgba(39, 24, 17, 0.12)` hairline borders with soft diffused elevation (`0 12px 32px -14px rgba(39, 24, 17, 0.12)`).
- **3D & Studio Assets**: Scroll-scrubbed `<FlowCanvasStage>` cinema (`Brioche_burger_levitating_upward_a753c189.mp4` into `Burger_assembling_on_plate_e756e583.mp4`) and interactive `<ModelViewer>` plates.
