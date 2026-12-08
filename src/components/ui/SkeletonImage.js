"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * next/image (mode `fill`) dengan skeleton berkilau selama gambar dimuat,
 * lalu gambar muncul pelan. Induknya harus `relative` (sama seperti Image fill biasa).
 * `dark` = skeleton untuk latar gelap.
 */
export default function SkeletonImage({ className = "", skeletonClassName = "", dark = false, onLoad, alt = "", ...props }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && <span aria-hidden className={`${dark ? "skeleton-dark" : "skeleton"} absolute inset-0 ${skeletonClassName}`} />}
      <Image
        alt={alt}
        {...props}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        className={`${className} transition-opacity duration-700 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
