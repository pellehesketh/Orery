export function create_uniform_buffer(device, mvpData) {
  const uniformBuffer = device.createBuffer({
    size: 64, // 3 matrices × 64 bytes each
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(uniformBuffer, 0, mvpData);
  return uniformBuffer;
}
export function create_eye_buffer(device, eyeData) {
  const eyeBuffer = device.createBuffer({
    size: 16, // 3 floats padded to 16 bytes for alignment
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(eyeBuffer, 0, eyeData);
  return eyeBuffer;
}

export function create_light_buffer(device, lightDir) {
  const lightBuffer = device.createBuffer({
    size: 16, // Changed from 12 to 16
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(lightBuffer, 0, lightDir);
  return lightBuffer;
}

export function create_phongLight_Buffer(device, phongLightVariables) {
  const phongLightBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(phongLightBuffer, 0, phongLightVariables);
  return phongLightBuffer;
}

export function create_phongMaterials_buffer(device, phongMaterialVariables) {
  const phongMaterialsBuffer = device.createBuffer({
    size: 32,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(phongMaterialsBuffer, 0, phongMaterialVariables);
  return phongMaterialsBuffer;
}

export function create_vertex_buffer(device, vertexData) {
  const vertexBuffer = device.createBuffer({
    size: vertexData.byteLength,
    usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    mappedAtCreation: false,
  });
  device.queue.writeBuffer(vertexBuffer, 0, vertexData);
  return vertexBuffer;
}

export function create_indices_buffer(device, indices) {
  const indicesBuffer = device.createBuffer({
    size: indices.byteLength,
    usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
    mappedAtCreation: false,
  });
  device.queue.writeBuffer(indicesBuffer, 0, indices);
  return indicesBuffer;
}

export function create_vertex_buffer_layout() {
  const vertexBufferLayout = {
    arrayStride: 11 * 4, // 8 floats (4 pos + 4 color) × 4 bytes each
    attributes: [
      // position: vec4f at location 0
      { shaderLocation: 0, offset: 0, format: "float32x4" },
      // color
      { shaderLocation: 1, offset: 16, format: "float32x4" },
      { shaderLocation: 2, offset: 8 * 4, format: "float32x3" }, // normal
    ],
  };
  return vertexBufferLayout;
}
