// src/hooks/useDebounce.js

/**
 * useDebounce
 * Returns a debounced value after a delay.
 * Clean, production-ready, default export.
 */

import { useState, useEffect } from "react";

export default function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer); // cleanup on unmount or value change
  }, [value, delay]);

  return debouncedValue;
}
