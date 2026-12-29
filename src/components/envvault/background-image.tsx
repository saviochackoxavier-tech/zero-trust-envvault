"use client";

import * as React from "react";

type BackgroundImageProps = {
  src: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  fallbackClassName?: string;
  fallbackStyle?: React.CSSProperties;
};

/**
 * Renders a decorative background image that gracefully degrades to a
 * subtle gradient if the remote asset cannot be loaded (offline, blocked,
 * or the CDN is unreachable). Never renders broken-image icons.
 */
export function BackgroundImage({
  src,
  alt = "",
  className = "",
  style,
  fallbackClassName = "",
  fallbackStyle,
}: BackgroundImageProps) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div
        aria-hidden
        className={fallbackClassName}
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(16,185,129,0.14) 0%, rgba(15,23,42,0) 45%, rgba(56,189,248,0.12) 100%)",
          ...fallbackStyle,
        }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
      style={{ ...style, objectFit: "cover", objectPosition: "center" }}
    />
  );
}
