export function create_bind_group(
  device,
  bindGroupLayout,
  uniformBuffer,
  lightBuffer,
  eyeBuffer,
  phongMaterialsBuffer,
  phongLightBuffer,
  texture,
  sampler
) {
  const bindGroup = device.createBindGroup({
    layout: bindGroupLayout,
    entries: [
      { binding: 0, resource: { buffer: uniformBuffer } }, // MVP mat4
      { binding: 1, resource: { buffer: lightBuffer } }, // Light direction
      { binding: 2, resource: { buffer: eyeBuffer } },
      { binding: 3, resource: { buffer: phongMaterialsBuffer } },
      { binding: 4, resource: { buffer: phongLightBuffer } },
      { binding: 5, resource: texture.createView() },
      { binding: 6, resource: sampler },
    ],
  });
  return bindGroup;
}
