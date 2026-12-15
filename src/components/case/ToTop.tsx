"use client";

import { useLayoutEffect } from "react";

/** a case study always opens at its top, wherever the page before was scrolled to */
export default function ToTop() {
  useLayoutEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, []);
  return null;
}
