import drawSizedCrop from '../drawSizedCrop';

it('draws a large rotated crop directly on the requested output canvas', () => {
  const canvas = document.createElement('canvas');
  const image = new Image();
  Object.defineProperties(image, {
    naturalWidth: { value: 3024 },
    naturalHeight: { value: 4032 },
  });
  const ctx = {
    canvas,
    fillRect: jest.fn(),
    scale: jest.fn(),
    translate: jest.fn(),
    rotate: jest.fn(),
    drawImage: jest.fn(),
  };

  drawSizedCrop(
    ctx as unknown as CanvasRenderingContext2D,
    image,
    { x: 512, y: 1016, width: 2000, height: 2000 },
    { width: 180, height: 180 },
    90,
    'white',
  );

  expect([canvas.width, canvas.height]).toEqual([180, 180]);
  expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 180, 180);
  expect(ctx.scale).toHaveBeenCalledWith(0.09, 0.09);
  expect(ctx.translate).toHaveBeenCalledWith(1000, 1000);
  expect(ctx.rotate).toHaveBeenCalledWith(Math.PI / 2);
  expect(ctx.drawImage).toHaveBeenCalledWith(image, -1512, -2016);
});
