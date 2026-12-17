/**
 * True on phones and tablets: no hover, and a finger for a pointer. Effects that
 * only follow a mouse are skipped there, and the heaviest ones are lightened.
 */
export function isTouch() {
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}
