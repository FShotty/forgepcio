import Image from "next/image";
import { getPartImageSrc } from "@/lib/partImage";
import type { Part } from "@/lib/types";

interface PartThumbProps {
  part: Part;
  size?: number;
  className?: string;
}

export function PartThumb({ part, size = 40, className = "" }: PartThumbProps) {
  const src = getPartImageSrc(part);
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt=""
        fill
        className="object-contain p-1.5 opacity-90"
        sizes={`${size}px`}
      />
    </div>
  );
}
