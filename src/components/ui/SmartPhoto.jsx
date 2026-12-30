'use client';

import { useEffect, useRef, useState } from 'react';
import { ImageOff, RefreshCw } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

/**
 * Reusable photo frame that:
 * - Holds a fixed size so the surrounding layout never collapses or jumps.
 * - Shows a soft pulsing placeholder until the image has fully loaded.
 * - Fades the whole photo in at its natural aspect ratio (object-contain, never cropped).
 * - Handles load errors cleanly with a Retry button.
 */
export function SmartPhoto({
  src,
  alt = '',
  className = '',
  imgClassName = '',
  placeholderStyle,
  onLoadChange,
  eager = true,
  preloaded = false,
}) {
  const shouldReduceMotion = useReducedMotion();
  const imgRef = useRef(null);

  const [retryCount, setRetryCount] = useState(0);
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);

  const effectiveSrc = src
    ? retryCount > 0 && !src.startsWith('blob:')
      ? `${src}${src.includes('?') ? '&' : '?'}r=${retryCount}`
      : src
    : '';

  const isLoaded = Boolean(effectiveSrc && (preloaded || loadedSrc === effectiveSrc));
  const isError = Boolean(effectiveSrc && failedSrc === effectiveSrc);

  // Catch images that are already cached and complete before React attaches onLoad
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !effectiveSrc) return;
    if (img.complete && img.naturalWidth > 0) {
      setLoadedSrc(effectiveSrc);
      setFailedSrc((prev) => (prev === effectiveSrc ? null : prev));
    }
  }, [effectiveSrc]);

  useEffect(() => {
    if (typeof onLoadChange === 'function') {
      onLoadChange(isLoaded, isError);
    }
  }, [isError, isLoaded, onLoadChange]);

  function handleLoad() {
    setLoadedSrc(effectiveSrc);
    setFailedSrc((prev) => (prev === effectiveSrc ? null : prev));
  }

  function handleError() {
    setFailedSrc(effectiveSrc);
  }

  function handleRetry(event) {
    event.stopPropagation();
    setFailedSrc(null);
    setLoadedSrc(null);
    setRetryCount((prev) => prev + 1);
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={placeholderStyle}
    >
      {/* Soft loading placeholder */}
      {!isLoaded && !isError ? (
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${shouldReduceMotion ? '' : 'animate-pulse'}`}
          style={{
            backgroundColor: 'var(--theme-surface-elevated, var(--surface-elevated, #e8dfd3))',
            opacity: 0.72,
          }}
        />
      ) : null}

      {/* Error state with retry */}
      {isError ? (
        <div className="relative z-10 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <ImageOff className="h-5 w-5 opacity-60" aria-hidden="true" />
          <p className="text-xs opacity-75">Could not load this photo</p>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium"
            style={{
              borderColor: 'var(--theme-border, var(--border, #d9cab6))',
              color: 'var(--theme-text, var(--text, #221b16))',
            }}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : null}

      {/* Whole photo — never cropped */}
      {effectiveSrc && !isError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={effectiveSrc}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={handleLoad}
          onError={handleError}
          className={`h-full w-full select-none object-contain transition-opacity ${
            shouldReduceMotion ? 'duration-0' : 'duration-500'
          } ${isLoaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      ) : null}
    </div>
  );
}
