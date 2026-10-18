# EZ Video Compressor — Design

Compression is squeezing. The design says that once, loudly, and stays quiet everywhere else.

## Audience and job
People who need a video to be smaller right now (to send, upload or free up space) and who don't want to hand their footage to a server. The page has one job: get from "drop a file" to "download the smaller file" with no friction and no doubt about privacy.

## Color
| Token | Hex | Use |
| --- | --- | --- |
| Cobalt | `#2338FF` | Hero band, primary actions, the "original" bar, focus rings on light surfaces |
| Ink | `#0B1030` | Text on light, page background in dark mode (navy, not black) |
| Paper | `#F4F6FD` | Page background in light mode, text on dark |
| Butter | `#FFD84A` | The saved space (hatched), focus rings on dark surfaces and the hero band, selection |
| Mist | `#DDE3FA` | Hairlines and soft fills |

Cobalt and butter never change between light and dark. Warning text is red: `#C92A2A` in light mode and `#FF4D4D` in dark, so it is readable on both. Everything else flips through the semantic tokens in `src/styles/global.css`. Dark follows the device until someone presses the moon/sun button in the header; that choice is remembered on their device (`src/lib/theme.ts`).

## Type
- **Display: Bricolage Grotesque** (variable, width 75–100%). Headlines start at full width and are squeezed to 78% on load, the one orchestrated motion on the page. Japanese and Korean letters come from the device's own fonts, which can't be narrowed, so those headlines start spaced out and are pulled together by the same amount.
- **Body: Figtree** (variable). Friendly, legible, clearly different from the display face.
- Sentence case everywhere. No all-caps labels, no eyebrow text, no monospace data labels. Numbers use tabular figures.

## Layout
Left-aligned and asymmetric. A cobalt hero band carries the headline and the tool. Below it, paper sections: a real three-step sequence (numbered, because it is a sequence), a ruled feature list instead of a card grid, and an FAQ.

## The memorable moment
The result. File size is drawn as a bar: the original in cobalt, shrinking to the new size and leaving a hatched butter gap for what was saved, next to a very large "−68%". Nothing else on the page competes with it.

## Principles
1. The tool is the landing page. The drop zone is above the fold.
2. Say "your video never leaves your device" once, plainly, near the top. Don't repeat it as decoration.
3. Defaults first. One click on a preset should give a good result; everything else is optional.
4. Errors say what happened and what to do next, with no apology.
5. Motion answers an action (progress, finishing) or happens once on load. Reduced motion is respected.
6. Radius follows hierarchy: large for the tool surface, medium for controls, pill for actions.
