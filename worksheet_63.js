"use strict";
import { create_canvas } from "./js_modules/canvas.js";
import { create_wgsl } from "./js_modules/wgsl_import.js";
import { createVP, createModelMatrix } from "./js_modules/camera.js";
import * as buffers from "./js_modules/buffers.js";
import { createRenderTargets } from "./js_modules/renderTargets.js";
import * as layouts from "./js_modules/layouts.js";
import { create_pipeline } from "./js_modules/pipeline.js";
import { create_bind_group } from "./js_modules/bind_group.js";
import * as renders from "./js_modules/render.js";
import * as tetrahedron from "./js_modules/tetrahedron.js";

window.onload = function () {
  main();
};

async function main() {
  // Setup canvas, device and variables
  const { device, context, canvas, canvasFormat } = await create_canvas();

  if (!device) {
    console.error("WebGPU device is null — WebGPU may not be supported or canvas setup failed");
    return;
  }

  const wgsl = await create_wgsl(device)
  const trailWgsl = await create_wgsl(device, "trail.wgsl");;
  const { P, V } = createVP(canvas);
  const sunModel = createModelMatrix({ translation: [0, 0, 0], scale: 1.0 });
  const mvpData  = new Float32Array([...flatten(mult(P, mult(V, sunModel)))]);

  let targets = createRenderTargets(
    device,
    canvasFormat,
    canvas.width,
    canvas.height,
    4
  );

  // ----- refs so interactions.js can mutate shared state -----
  const canvasColourRef = { value: "black" };
  const subdivideRef = { value: 4 };
  const toggleOrbitValueRef = { value: true };
  const toggleHomeRef = {value: false};

  const sunRef   = { vertices: null, indices: null };
  const earthRef = { vertices: null, indices: null };
  const moonRef = { vertices: null, indices: null };


  // Sun
  {
    const base = tetrahedron.create_tetrahedron();
    const sun = tetrahedron.subdivisionOfSphere(base.vertices, base.tet_indices, subdivideRef.value);
    sunRef.vertices = sun.vertices;   // <-- .vertices not .value
    sunRef.indices  = sun.indices;    // <-- .indices not .value
  }

  // Earth
  {
    const base = tetrahedron.create_tetrahedron();
    const earth = tetrahedron.subdivisionOfSphere(base.vertices, base.tet_indices, subdivideRef.value);
    earthRef.vertices = earth.vertices;
    earthRef.indices  = earth.indices;
  }

    // Moon
  
    const base = tetrahedron.create_tetrahedron();
    const moon = tetrahedron.subdivisionOfSphere(base.vertices, base.tet_indices, subdivideRef.value);
    moonRef.vertices = moon.vertices;
    moonRef.indices  = moon.indices;
  

  // Create uniform buffer
  const uniformBufferSun   = buffers.create_uniform_buffer(device, mvpData);
  const uniformBufferEarth = buffers.create_uniform_buffer(device, mvpData);
  const uniformBufferMoon = buffers.create_uniform_buffer(device, mvpData);

  const modelBufferSun   = buffers.create_uniform_buffer(device, new Float32Array(16));
  const modelBufferEarth = buffers.create_uniform_buffer(device, new Float32Array(16));
  const modelBufferMoon = buffers.create_uniform_buffer(device, new Float32Array(16));


  // Create dummy buffers for unused bindings
  const dummyBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM,
  });

  // ----- wire UI interactions -----
  // Toggle Orbit
  const toggleOrbitBtn = document.getElementById("ToggleOrbit");
  if (toggleOrbitBtn) {
    toggleOrbitBtn.addEventListener("click", () => {
      toggleOrbitValueRef.value = !toggleOrbitValueRef.value;
      console.log("Toggle Orbit:", toggleOrbitValueRef.value);
    });
  }


  // Toggle canvas color
  const bgBtn = document.getElementById("Black_WhiteCanvas");
  if (bgBtn) {
    bgBtn.addEventListener("click", () => {
      canvasColourRef.value =
        canvasColourRef.value === "white" ? "black" : "white";
      console.log("Canvas colour now:", canvasColourRef.value);
    });
  }


  const lightPos = new Float32Array([0.0, 0.0, 0.0, 0.0]);
  const lightBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(lightBuffer, 0, lightPos);

  // Load earth texture
  const response = await fetch("../earth.jpg");
  const blob = await response.blob();
  const img = await createImageBitmap(blob, { colorSpaceConversion: "none" });

  // Create texture with mipmaps
  const mipLevelCount = numMipLevels(img.width, img.height);

  const textureWithMipmaps = device.createTexture({
    size: [img.width, img.height, 1],
    format: "rgba8unorm",
    mipLevelCount: mipLevelCount,
    usage:
      GPUTextureUsage.COPY_DST |
      GPUTextureUsage.TEXTURE_BINDING |
      GPUTextureUsage.RENDER_ATTACHMENT,
  });

  device.queue.copyExternalImageToTexture(
    { source: img, flipY: false },
    { texture: textureWithMipmaps },
    { width: img.width, height: img.height }
  );
  generateMipmap(device, textureWithMipmaps);

  // Create texture without mipmaps
  const textureWithoutMipmaps = device.createTexture({
    size: [img.width, img.height, 1],
    format: "rgba8unorm",
    mipLevelCount: 1,
    usage:
      GPUTextureUsage.COPY_DST |
      GPUTextureUsage.TEXTURE_BINDING |
      GPUTextureUsage.RENDER_ATTACHMENT,
  });

  device.queue.copyExternalImageToTexture(
    { source: img, flipY: false },
    { texture: textureWithoutMipmaps },
    { width: img.width, height: img.height }
  );

  // Create sampler with optimal settings for minification
  const sampler = device.createSampler({
    magFilter: "linear",
    minFilter: "linear",
    mipmapFilter: "nearest",
    addressModeU: "clamp-to-edge",
    addressModeV: "clamp-to-edge",
  });

  // Use texture with mipmaps
  const texture = textureWithMipmaps;

  // 1. Create bind group layout
  const bindGroupLayout = layouts.create_bind_group_layout(device);

  // 2. Create pipeline layout
  const pipelineLayout = layouts.create_pipeline_layout(
    device,
    bindGroupLayout
  );

  const vertexBufferLayout = buffers.create_vertex_buffer_layout();

  const trianglePipeline = create_pipeline(
    device,
    pipelineLayout,
    wgsl,
    [vertexBufferLayout],
    canvasFormat,
    targets.sampleCount,
    "triangle-list",
    "back",
    true
  );

  // Create a 1x1 white texture for the sun (no earth texture)
  const whitepixel = new Uint8Array([255, 255, 255, 255]);
  const sunTexture = device.createTexture({
    size: [1, 1, 1],
    format: "rgba8unorm",
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  });
  device.queue.writeTexture(
    { texture: sunTexture },
    whitepixel,
    { bytesPerRow: 4 },
    [1, 1, 1]
  );
  const greypixel = new Uint8Array([100, 100, 100, 255]);
  const moonTexture = device.createTexture({
    size: [1, 1, 1],
    format: "rgba8unorm",
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING,
  });
  device.queue.writeTexture(
    { texture: moonTexture },
    greypixel,
    { bytesPerRow: 4 },
    [1, 1, 1]
  );

  const earthTiltRad = 23.5 * Math.PI / 180.0;
  const tiltBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(tiltBuffer, 0, new Float32Array([earthTiltRad, 0, 0, 0]));

  // Sun gets zero tilt
  const zeroTiltBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(zeroTiltBuffer, 0, new Float32Array([0, 0, 0, 0]));


  const emissiveBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(emissiveBuffer, 0, new Float32Array([1.0, 0, 0, 0]));

  const nonEmissiveBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(nonEmissiveBuffer, 0, new Float32Array([0.0, 0, 0, 0]));


  const toggleHome = document.getElementById("ToggleHome");
  if (toggleHome) {
    toggleHome.addEventListener("click", () => {
      toggleHomeRef.value = !toggleHomeRef.value;
      console.log("Toggle Home:", toggleHomeRef.value);
    });
  }
  
  
  let bindGroupSun   = create_bind_group(
    device, 
    bindGroupLayout, 
    uniformBufferSun,
    modelBufferSun,
    dummyBuffer, // binding 2 (unused)
    zeroTiltBuffer, // binding 3 (unused)
    emissiveBuffer, // binding 4 (unused)
    sunTexture,
    sampler);
  let bindGroupEarth = create_bind_group(
    device, 
    bindGroupLayout,
    uniformBufferEarth,
    modelBufferEarth,
    dummyBuffer, // binding 2 (unused)
    tiltBuffer, // binding 3 (unused)
    nonEmissiveBuffer, // binding 4 (unused)
    texture,
    sampler);

  let bindGroupMoon = create_bind_group(
    device, 
    bindGroupLayout,
    uniformBufferMoon,
    modelBufferMoon,
    dummyBuffer, // binding 2 (unused)
    zeroTiltBuffer, // binding 3 (unused)
    nonEmissiveBuffer, // binding 4 (unused)
    moonTexture,
    sampler);


  let currentAngleSun = 0;       // camera azimuth
  let currentAngleEarth = 0;       // camera azimuth
  let earthAngle = 0;         // earth orbit angle
  /* BASE LINE */
  const orbitTime = 10.0;
  const rotationSpeedEarth = orbitTime * 365;
  const rotationSpeedSun = 0.01;
  const orbitSpeed = -2 * Math.PI / orbitTime;   // can be different from camera speed
  let orbitRadius = 3.0;
  let lastTime = performance.now();
  /* BASE LINE */
  const sunDiameter = 1391400 // Km
  const Au_1 = 1.496 * 10**8 // Km
  console.log("One Au: ", Au_1);

  /*
    If sunDiameter is set to one, whats scaling.
    disatance between earth and sun is Au_1 / sunDiameter
    Scale of earth = 1/109
   */
  const relative_distance_earth_sun = Au_1 / sunDiameter;
  console.log("Relative distance between sun and earth: ", relative_distance_earth_sun)
  orbitRadius = relative_distance_earth_sun;
  const earth_radius = 6371;
  const relative_earth_size = 2*earth_radius / sunDiameter;
  console.log("Relative earth radius: ", relative_earth_size);
  const moon_radius = 	1737.4; // km 
  const moon_orbit_radius =   384399.0; //km
  const moon_relative_size = 2*moon_radius / sunDiameter;
  const moon_relative_distance = moon_orbit_radius / sunDiameter;

  // Trail pipeline
  const trailPipelineLayout = layouts.create_pipeline_layout(device, bindGroupLayout);
    // Trail vertex layout: pos(vec4) + alpha(f32) = 5 floats
  const trailVertexBufferLayout = {
    arrayStride: 5 * 4,
    attributes: [
      { shaderLocation: 0, offset: 0,     format: "float32x4" }, // pos
      { shaderLocation: 1, offset: 4 * 4, format: "float32" },   // alpha - not float32x1
    ],
  };
  
  const trailPositions = [];
  let trailData = new Float32Array(0); // just declare it empty


  const trailPipeline = create_pipeline(
      device, trailPipelineLayout, trailWgsl,
      [trailVertexBufferLayout],  // <-- use trail layout, not vertexBufferLayout
      canvasFormat, targets.sampleCount,
      "line-strip", "none", false,
      "trail_vs", "trail_fs"
    );

  const uniformBufferTrail = buffers.create_uniform_buffer(device, mvpData);
  const bindGroupTrail = create_bind_group(
    device,
    bindGroupLayout,
    uniformBufferTrail,
    modelBufferSun,   // dummy - not used in trail shader
    dummyBuffer,
    zeroTiltBuffer,
    nonEmissiveBuffer,
    sunTexture,       // dummy texture
    sampler
  );


  // Build orbit circle once - 360 points
  const orbitPoints = 361; // 360 + 1 to close the circle
  const orbitCircleData = new Float32Array(orbitPoints * 5);
  for (let i = 0; i < orbitPoints; i++) {
    const angle = (i / 360) * 2 * Math.PI; // 361st point = 360 = same as 0
    const base = i * 5;
    orbitCircleData[base + 0] = orbitRadius * Math.cos(angle);
    orbitCircleData[base + 1] = 0.0;
    orbitCircleData[base + 2] = orbitRadius * Math.sin(angle);
    orbitCircleData[base + 3] = 1.0;
    orbitCircleData[base + 4] = 1.0; // full alpha
  }
  const orbitVertexBuffer = buffers.create_vertex_buffer(device, orbitCircleData);




    // Animation loop
  function animate(timestamp) {
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    if (toggleOrbitValueRef.value) {
      currentAngleEarth += rotationSpeedEarth * dt; // normalized to 60fps
      currentAngleSun += rotationSpeedSun * dt;
      earthAngle   += orbitSpeed * dt;
    }

    const orbitX = orbitRadius * Math.cos(earthAngle);
    const orbitZ = orbitRadius * Math.sin(earthAngle);  
    // Sun is always at origin
    const lightDir = new Float32Array([
      -orbitX / orbitRadius,  // normalized direction toward origin
      0.0,
      -orbitZ / orbitRadius,
      0.0
    ]);
    device.queue.writeBuffer(lightBuffer, 0, lightDir); 
    //const sunWorldPos = new Float32Array([0.0, 0.0, 0.0, 1.0]);
    //device.queue.writeBuffer(lightPosBuffer, 0, sunWorldPos);

    let { P, V } = createVP(canvas, { azimuth: currentAngleSun });
    if (toggleHomeRef.value) {
      ({ P, V } = createVP(canvas, { 
        azimuth: 0.0,
        elevation: 0.3, 
        distance: 0.1,
        target: [orbitX, 0, orbitZ]  // orbit around earth
      }));
    }

    const sunModel   = createModelMatrix({ translation: [0, 0, 0], scale: 1.0 });
    const earthModel = createModelMatrix({ translation: [orbitX, 0, orbitZ], scale: relative_earth_size, tilt: 23.4 });
    const moonModel = createModelMatrix({translation: [orbitX, 0, orbitZ], scale: moon_relative_size, tilt: 23.4});

    const sunMVP   = new Float32Array([...flatten(mult(P, mult(V, sunModel)))]);
    const earthMVP = new Float32Array([...flatten(mult(P, mult(V, earthModel)))]);
    const moonMVP = new Float32Array([...flatten(mult(P, mult(V, moonModel)))]);

    device.queue.writeBuffer(uniformBufferSun,   0, sunMVP);
    device.queue.writeBuffer(uniformBufferEarth, 0, earthMVP);
    device.queue.writeBuffer(uniformBufferMoon, 0, moonMVP);

    device.queue.writeBuffer(modelBufferSun,   0, new Float32Array([...flatten(sunModel)]));
    device.queue.writeBuffer(modelBufferEarth, 0, new Float32Array([...flatten(earthModel)]));
    device.queue.writeBuffer(modelBufferMoon, 0, new Float32Array([...flatten(moonModel)]));
    // Only create trail buffer if we have enough points
    const orbitMVP = new Float32Array([...flatten(mult(P, V))]);
    device.queue.writeBuffer(uniformBufferTrail, 0, orbitMVP);

    // Render the scene
    renders.renderCurrent(
      trianglePipeline,
      bindGroupSun,
      bindGroupEarth,
      bindGroupMoon,
      sunRef,
      earthRef,
      moonRef,
      context,
      targets,
      device,
      canvasColourRef.value,
      trailPipeline, bindGroupTrail, orbitVertexBuffer, orbitPoints,
      toggleHomeRef.value
    );

    requestAnimationFrame(animate);
  }

  // Start the animation
  requestAnimationFrame(animate);
}
