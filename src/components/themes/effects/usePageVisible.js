'use client';

import { useEffect, useState } from 'react';

/**
 * Returns false while the browser tab is hidden so ambient effects pause cleanly
 * and save battery on budget phones.
 */
export function usePageVisible() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const handleVisibility = () => {
      setVisible(document.visibilityState !== 'hidden');
    };

    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  return visible;
}
