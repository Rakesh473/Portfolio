import { CanvasTexture, SRGBColorSpace } from "three";
import { useEffect, useMemo } from "react";

export function useTextureDrawing(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(size / 1024, size / 1024);
    draw(ctx);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 2;
    return map;
  }, [size, draw]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
