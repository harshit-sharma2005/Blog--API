import { useState, useEffect } from 'react';

/**
 * Detects scroll direction. Returns 'up' or 'down'.
 * Used for show/hide navbar on scroll.
 */
export function useScrollDirection(threshold = 10) {
  const [direction, setDirection] = useState('up');
  const [prevScroll, setPrevScroll] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      if (Math.abs(currentScroll - prevScroll) < threshold) return;

      setDirection(currentScroll > prevScroll && currentScroll > 80 ? 'down' : 'up');
      setPrevScroll(currentScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [prevScroll, threshold]);

  return direction;
}
