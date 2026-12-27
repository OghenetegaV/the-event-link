import Image, { type StaticImageData } from "next/image";

/** A photo that fills its frame. Give the frame its size with `className`. Leave `alt` empty when the photo is decorative. */
export function Photo({ src, alt = "", sizes, className = "", position, eager = false }: {
  src: StaticImageData;
  alt?: string;
  sizes: string;
  className?: string;
  position?: string;
  eager?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} placeholder="blur" loading={eager ? "eager" : "lazy"} className="object-cover" style={{ objectPosition: position }} />
    </div>
  );
}
