"use client";

import { useEffect } from "react";

export function useKeydown(
  key: string,
  handler: (e: KeyboardEvent) => void,
  options?: { metaOrCtrl?: boolean }
) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const modMatch = options?.metaOrCtrl ? e.metaKey || e.ctrlKey : true;
      if (modMatch && e.key.toLowerCase() === key.toLowerCase()) {
        handler(e);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [key, handler, options?.metaOrCtrl]);
}
