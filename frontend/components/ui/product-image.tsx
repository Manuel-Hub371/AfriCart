"use client";

import Image from "next/image";
import { useState } from "react";

interface ProductImageProps {
  src: string;
  alt: string;
  fallback?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  fallback,
  className = "",
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
}: ProductImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
      onErrorCapture={() => {
        if (fallback && currentSrc !== fallback) {
          setCurrentSrc(fallback);
        } else {
          setFailed(true);
        }
      }}
    >
      {failed ? (
        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
          <span className="text-2xl font-black text-gray-300">A</span>
        </div>
      ) : (
        <Image
          src={currentSrc}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
          priority={priority}
        />
      )}
    </div>
  );
}