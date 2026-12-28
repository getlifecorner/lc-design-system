/**
 * The options of `axe.run` for story-shots.mjs.
 *
 * With forced colours the contrast rule is off. The system paints text and grounds in its own
 * colours then (`color` is CanvasText), but axe takes the text's colour from
 * `-webkit-text-fill-color`, which still has the colour of the sheet: it reported the light ink of
 * a dark band as 1.14:1 on the white ground of the system. An element that keeps its own colours
 * (`forced-color-adjust: none`) needs its contrast measured, for example with --measure.
 * Every other rule stays on, and without forced colours the contrast is checked as before.
 */
export function axeOptions(tags, { forcedColors = false } = {}) {
  return {
    runOnly: { type: 'tag', values: tags },
    ...(forcedColors && { rules: { 'color-contrast': { enabled: false } } }),
  };
}
