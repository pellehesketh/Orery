export function createRenderTargets(
  device,
  canvasFormat,
  width,
  height,
  sampleCount = 4
) {
  const msaaTexture = device.createTexture({
    size: { width, height },
    format: canvasFormat,
    sampleCount,
    usage: GPUTextureUsage.RENDER_ATTACHMENT,
  });
  const depthTexture = device.createTexture({
    size: { width, height },
    format: "depth24plus",
    sampleCount,
    usage: GPUTextureUsage.RENDER_ATTACHMENT,
  });

  return {
    sampleCount,
    msaaTexture,
    msaaView: msaaTexture.createView(),
    depthTexture,
    depthView: depthTexture.createView(),
  };
}
