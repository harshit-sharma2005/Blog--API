import { useState, useEffect } from 'react';

/**
 * Debounce a value — useful for search inputs.
 * Returns the debounced value after `delay` ms of inactivity.
 */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
