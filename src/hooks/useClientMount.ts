"use client";

import { useState, useEffect } from "react";

/**
 * Hook to handle SSR hydration mismatch.
 * Returns false during SSR and true after client-side mount.
 */
export function useClientMount(): boolean {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted;
}
