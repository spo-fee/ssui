import type { Area, ImgCropProps } from './index';

export default function drawSizedCrop(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  crop: Area,
  size: NonNullable<ImgCropProps['zipImg']>,
  rotation: number,
  fillColor: string,
) {
  const { width = 670, height = 280 } = size;
  const { naturalWidth, naturalHeight } = image;
  const { canvas } = ctx;
  canvas.width = width;
  canvas.height = height;
  ctx.fillStyle = fillColor;
  ctx.fillRect(0, 0, width, height);

  // Crop coordinates are relative to the unrotated image.
  ctx.scale(width / crop.width, height / crop.height);
  ctx.translate(naturalWidth / 2 - crop.x, naturalHeight / 2 - crop.y);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(image, -naturalWidth / 2, -naturalHeight / 2);
}
