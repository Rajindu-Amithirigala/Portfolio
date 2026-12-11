/**
 * Tracks whether an element is on screen, so an animation loop can skip its
 * work while nobody can see it (browsers already pause frames in hidden tabs).
 * Read `.visible` each frame; call `.stop()` on cleanup.
 */
export function onScreen(el: Element) {
  const state = { visible: true, stop: () => io.disconnect() };
  const io = new IntersectionObserver(([e]) => (state.visible = e.isIntersecting));
  io.observe(el);
  return state;
}
