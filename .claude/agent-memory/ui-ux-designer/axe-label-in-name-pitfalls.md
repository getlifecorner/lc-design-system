---
name: axe-label-in-name-pitfalls
description: How axe-core 4.14 label-content-name-mismatch treats hidden text, svg images and whitespace in lc-design-system tiles; probe technique via story-shots
metadata:
  type: project
---

Measured in the browser on kit 3.22.0 (request 031, 2026-11-02):
- axe 4.14 `label-content-name-mismatch` ignores visually hidden (sr-only, clipped) text; an sr-only space separates nothing.
- It counts an `svg role="img"` name (lc-sparkline's "Sparkline: N points, …") as content of a clickable card.
- A plain `" "` text node between flex items passes and is not rendered (Δ height 0). Write it `&ngsp;` (kit pattern); never `&nbsp;` (forms an anonymous flex item, visible).
- `lc-card` `clickable` has no booleanAttribute transform: bind `[clickable]="true"`.
- 057 (3.37): `lc-card` with a `title` glues title and body in the DOM („Starteraus USM …“); the rule then fails a correctly spaced `aria-label` and passes the glued one, although `axe.commons.text.subtreeText` returns the spaced text. Judge by running the rule (`runOnly`), never by subtreeText. Probe: `tmp/story-shots/057/r1-f4c` on *Clickable*.
- 059 (3.39): `lc-list` row parts are adjacent text nodes with no whitespace, so axe reads „Lücken3 offen“ and every `aria-label` fails. My design probe had spaces the real DOM lacked: probe on the **real component DOM**. Fix that keeps the default rows byte-identical: a conditional leading space in the same text node (`{{ sep }}{{ part }}`, `''` by default). Proof: rule 3 passes; trimmed 3 violations; shots byte-identical.
- 073 (3.52): axe also glues across a **custom element** (`lc-badge`) and a `display: flex` slot box. My design claimed otherwise and was wrong. Slot text needs a leading `&ngsp;` from the consumer. A kit-side `" "` text node before the projected element also passes, and a whitespace-only node in a flex parent doesn't render (header height unchanged), but it changes the default DOM text. Probe: `tmp/story-shots/073/r1-x1.log` (CDN axe, rule-only run: as built / trimmed / kit space / restored).
- 077 (3.56): axe 4.14 `label-content-name-mismatch` runs `removeParentheticals` on the name before its word-wise match (`axe.js` l. 30809), so an `aria-label` "Open this page in English (EN)" fails for a visible "EN". Use the comma form "…, EN" (kit pattern: avatar "Menü für Johanna Müller, JM"). My 077 design had the parentheses; the developer caught it.

**Why:** these decide markup options for "Label in Name" fixes without guessing.
**How to apply:** test markup options before designing: `story-shots --measure` may mutate the DOM (wrap in role=button, insert nodes), then `--axe=wcag21a` runs on the result. See [[story-shots-usage]].
