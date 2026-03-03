import * as buffers from "./buffers.js";

export function render(
  pass,
  device,
  trianglePipeline,
  bindGroupSun, bindGroupEarth, bindGroupMoon,
  sunRef, earthRef, moonRef,
  trailPipeline, bindGroupTrail, trailVertexBuffer, trailCount,
  hideOrbit = false
) {
  // Create indices buffer
  const indicesBufferSun = buffers.create_indices_buffer(
    device,
    new Uint32Array(sunRef.indices)
  );
  const indicesBufferEarth = buffers.create_indices_buffer(
    device,
    new Uint32Array(earthRef.indices)
  );

  const indicesBufferMoon = buffers.create_indices_buffer(
    device,
    new Uint32Array(moonRef.indices)
  );

  // SUN
  // Generate colors based on vertex positions: c = 0.5 * p + 0.5
  const numVerticesSun = sunRef.vertices.length / 4;
  const colorsSun = new Float32Array(numVerticesSun * 4);
  for (let i = 0; i < numVerticesSun; i++) {
    const x = sunRef.vertices[i * 4 + 0];
    const y = sunRef.vertices[i * 4 + 1];
    const z = sunRef.vertices[i * 4 + 2];
    colorsSun[i * 4 + 0] =  0.5; // r
    colorsSun[i * 4 + 1] = 0.2; // g
    colorsSun[i * 4 + 2] = 0.1; // b
    colorsSun[i * 4 + 3] = 1.0; // a
  }

  // Interleave: position (4), color (4), normal (3) -> 11 floats
  const newVertexDataSun = new Float32Array(numVerticesSun * 11);
  for (let i = 0; i < numVerticesSun; i++) {
    newVertexDataSun[i * 11 + 0] = sunRef.vertices[i * 4 + 0]; // pos x
    newVertexDataSun[i * 11 + 1] = sunRef.vertices[i * 4 + 1]; // pos y
    newVertexDataSun[i * 11 + 2] = sunRef.vertices[i * 4 + 2]; // pos z
    newVertexDataSun[i * 11 + 3] = sunRef.vertices[i * 4 + 3]; // pos w
    newVertexDataSun[i * 11 + 4] = colorsSun[i * 4 + 0]; // color r
    newVertexDataSun[i * 11 + 5] = colorsSun[i * 4 + 1]; // color g
    newVertexDataSun[i * 11 + 6] = colorsSun[i * 4 + 2]; // color b
    newVertexDataSun[i * 11 + 7] = colorsSun[i * 4 + 3]; // color a
    // Normals: normalize position
    const len = Math.sqrt(
      sunRef.vertices[i * 4] ** 2 + sunRef.vertices[i * 4 + 1] ** 2 + sunRef.vertices[i * 4 + 2] ** 2
    );
    newVertexDataSun[i * 11 + 8] = sunRef.vertices[i * 4] / len; // normal x
    newVertexDataSun[i * 11 + 9] = sunRef.vertices[i * 4 + 1] / len; // normal y
    newVertexDataSun[i * 11 + 10] = sunRef.vertices[i * 4 + 2] / len; // normal z
  }

  // EARTH
  // Generate colors based on vertex positions: c = 0.5 * p + 0.5
  const numVerticesEarth = earthRef.vertices.length / 4;
  const colorsEarth = new Float32Array(numVerticesEarth * 4);
  for (let i = 0; i < numVerticesEarth; i++) {
    const x = earthRef.vertices[i * 4 + 0];
    const y = earthRef.vertices[i * 4 + 1];
    const z = earthRef.vertices[i * 4 + 2];
    colorsEarth[i * 4 + 0] = 0.5 * x + 0.5; // r
    colorsEarth[i * 4 + 1] = 0.5 * y + 0.5; // g
    colorsEarth[i * 4 + 2] = 0.5 * z + 0.5; // b
    colorsEarth[i * 4 + 3] = 1.0; // a
  }

  // MOON
  // Generate colors based on vertex positions: c = 0.5 * p + 0.5
  const numVerticesMoon = sunRef.vertices.length / 4;
  const colorsMoon = new Float32Array(numVerticesMoon * 4);
  for (let i = 0; i < numVerticesMoon; i++) {
    const x = moonRef.vertices[i * 4 + 0];
    const y = moonRef.vertices[i * 4 + 1];
    const z = moonRef.vertices[i * 4 + 2];
    colorsMoon[i * 4 + 0] =  0.5; // r
    colorsMoon[i * 4 + 1] = 0.2; // g
    colorsMoon[i * 4 + 2] = 0.1; // b
    colorsMoon[i * 4 + 3] = 1.0; // a
  }

  // Interleave: position (4), color (4), normal (3) -> 11 floats
  const newVertexDataMoon = new Float32Array(numVerticesMoon * 11);
  for (let i = 0; i < numVerticesMoon; i++) {
    newVertexDataMoon[i * 11 + 0] = moonRef.vertices[i * 4 + 0]; // pos x
    newVertexDataMoon[i * 11 + 1] = moonRef.vertices[i * 4 + 1]; // pos y
    newVertexDataMoon[i * 11 + 2] = moonRef.vertices[i * 4 + 2]; // pos z
    newVertexDataMoon[i * 11 + 3] = moonRef.vertices[i * 4 + 3]; // pos w
    newVertexDataMoon[i * 11 + 4] = colorsMoon[i * 4 + 0]; // color r
    newVertexDataMoon[i * 11 + 5] = colorsMoon[i * 4 + 1]; // color g
    newVertexDataMoon[i * 11 + 6] = colorsMoon[i * 4 + 2]; // color b
    newVertexDataMoon[i * 11 + 7] = colorsMoon[i * 4 + 3]; // color a
    // Normals: normalize position
    const len = Math.sqrt(
      moonRef.vertices[i * 4] ** 2 + moonRef.vertices[i * 4 + 1] ** 2 + moonRef.vertices[i * 4 + 2] ** 2
    );
    newVertexDataMoon[i * 11 + 8] = moonRef.vertices[i * 4] / len; // normal x
    newVertexDataMoon[i * 11 + 9] = moonRef.vertices[i * 4 + 1] / len; // normal y
    newVertexDataMoon[i * 11 + 10] = moonRef.vertices[i * 4 + 2] / len; // normal z
  }

  // Interleave: position (4), color (4), normal (3) -> 11 floats
  const newVertexDataEarth = new Float32Array(numVerticesEarth * 11);
  for (let i = 0; i < numVerticesEarth; i++) {
    newVertexDataEarth[i * 11 + 0] = earthRef.vertices[i * 4 + 0]; // pos x
    newVertexDataEarth[i * 11 + 1] = earthRef.vertices[i * 4 + 1]; // pos y
    newVertexDataEarth[i * 11 + 2] = earthRef.vertices[i * 4 + 2]; // pos z
    newVertexDataEarth[i * 11 + 3] = earthRef.vertices[i * 4 + 3]; // pos w
    newVertexDataEarth[i * 11 + 4] = colorsEarth[i * 4 + 0]; // color r
    newVertexDataEarth[i * 11 + 5] = colorsEarth[i * 4 + 1]; // color g
    newVertexDataEarth[i * 11 + 6] = colorsEarth[i * 4 + 2]; // color b
    newVertexDataEarth[i * 11 + 7] = colorsEarth[i * 4 + 3]; // color a
    // Normals: normalize position
    const len = Math.sqrt(
      earthRef.vertices[i * 4] ** 2 + earthRef.vertices[i * 4 + 1] ** 2 + earthRef.vertices[i * 4 + 2] ** 2
    );
    newVertexDataEarth[i * 11 + 8] = earthRef.vertices[i * 4] / len; // normal x
    newVertexDataEarth[i * 11 + 9] = earthRef.vertices[i * 4 + 1] / len; // normal y
    newVertexDataEarth[i * 11 + 10] = earthRef.vertices[i * 4 + 2] / len; // normal z
  }

  const vertexBufferSun = buffers.create_vertex_buffer(device, newVertexDataSun);
  const vertexBufferEarth = buffers.create_vertex_buffer(device, newVertexDataEarth);
  const vertexBufferMoon = buffers.create_vertex_buffer(device, newVertexDataMoon);

  // Draw filled triangles
  // Sun
  pass.setPipeline(trianglePipeline);
  pass.setBindGroup(0, bindGroupSun);
  pass.setIndexBuffer(indicesBufferSun, "uint32");
  pass.setVertexBuffer(0, vertexBufferSun);
  pass.drawIndexed(sunRef.indices.length);

  // Earth
  pass.setBindGroup(0, bindGroupEarth);
  pass.setIndexBuffer(indicesBufferEarth, "uint32");
  pass.setVertexBuffer(0, vertexBufferEarth);
  pass.drawIndexed(earthRef.indices.length);

  // Moon
  pass.setBindGroup(0, bindGroupMoon);
  pass.setIndexBuffer(indicesBufferMoon, "uint32");
  pass.setVertexBuffer(0, vertexBufferMoon);
  pass.drawIndexed(moonRef.indices.length);

  // Trail
  //console.log("trail draw count:", trailCount, "buffer:", trailVertexBuffer);
  if (!hideOrbit && trailPipeline && trailVertexBuffer && trailCount > 1) {
    pass.setPipeline(trailPipeline);
    pass.setBindGroup(0, bindGroupTrail);
    pass.setVertexBuffer(0, trailVertexBuffer);
    pass.draw(trailCount);
  }
}

export function renderCurrent(
  trianglePipeline, bindGroupSun, bindGroupEarth, bindGroupMoon, sunRef, earthRef, moonRef,
  context, targets, device, canvasColour,
  trailPipeline, bindGroupTrail, trailVertexBuffer, trailCount,
  hideOrbit = false
) {
  const encoder = device.createCommandEncoder();
  const pass = create_pass(encoder, context, targets, canvasColour);
  render(pass, device, trianglePipeline,
    bindGroupSun, bindGroupEarth, bindGroupMoon, sunRef, earthRef, moonRef,
    trailPipeline, bindGroupTrail, trailVertexBuffer, trailCount,
  hideOrbit);
  pass.end();
  device.queue.submit([encoder.finish()]);
}

export function create_pass(encoder, context, targets, canvasColour = "white") {
  const bgColor =
    canvasColour === "white"
      ? { r: 1, g: 1, b: 1, a: 1.0 }
      : { r: 0, g: 0, b: 0, a: 1.0 };

  const pass = encoder.beginRenderPass({
    colorAttachments: [
      {
        view: targets.msaaView,
        resolveTarget: context.getCurrentTexture().createView(),
        clearValue: { r: 0.1, g: 0.1, b: 0.12, a: 1 },
        loadOp: "clear",
        storeOp: "store",
        clearValue: bgColor,
      },
    ],
    depthStencilAttachment: {
      view: targets.depthView,
      depthLoadOp: "clear",
      depthClearValue: 1.0,
      depthStoreOp: "store",
    },
  });
  return pass;
}
