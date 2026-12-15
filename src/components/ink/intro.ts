/*
 * Shared by the preloader, the root layout (a server component, so this file
 * must stay free of "use client") and everything that waits for the reveal.
 */

/** fired on window when the preloader starts clearing the page */
export const INTRO_REVEAL = "introreveal";
export const SEEN_KEY = "ra-intro";

/**
 * Runs in <head> before first paint: on the home page only, marks <html data-preload> on the first
 * visit of the session (not on deep links), or whenever ?intro is in the URL.
 */
export const INTRO_SCRIPT = `try{var d=document.documentElement;if(location.pathname==="/"&&(location.search.indexOf("intro")>-1||(!sessionStorage.getItem("${SEEN_KEY}")&&!location.hash)))d.setAttribute("data-preload","")}catch(e){}`;

/** calls back once the page is showing: at the preloader's reveal, or straight away if there is none */
export function whenIntroRevealed(cb: () => void): () => void {
  if (document.documentElement.dataset.preload === undefined) {
    const t = setTimeout(cb, 60);
    return () => clearTimeout(t);
  }
  window.addEventListener(INTRO_REVEAL, cb, { once: true });
  return () => window.removeEventListener(INTRO_REVEAL, cb);
}
