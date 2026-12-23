import files from "./variants.json";
const variants: Record<
  string,
  { card?: string; preview?: string; width?: number; height?: number }
> = files;
export const cardImage = (src: string) => variants[src]?.card || src;
export function previewImage(src: string) {
  const info = variants[src];
  if (!info?.preview) return { src };
  return {
    src,
    width: info.width,
    height: info.height,
    srcSet:
      info.preview === src
        ? undefined
        : info.preview + " 800w, " + src + " " + info.width + "w",
    sizes: "(max-width:760px) 91vw, 1120px",
  };
}
