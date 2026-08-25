import { useEffect } from 'react';

/**
 * Locks background page scrolling while a modal or drawer is open.
 */
export const useBodyScrollLock = (isLocked: boolean) => {
  useEffect(() => {
    document.body.style.overflow = isLocked ? 'hidden' : 'auto';
  }, [isLocked]);
};
