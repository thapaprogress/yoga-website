import { useCallback, useState } from 'react';

/**
 * Copies text to the clipboard and exposes a short-lived `copied` flag
 * for "Copied!" feedback in the UI.
 */
export const useCopyToClipboard = (resetDelayMs = 2000) => {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    (text: string) => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), resetDelayMs);
    },
    [resetDelayMs]
  );

  return { copied, copy };
};
