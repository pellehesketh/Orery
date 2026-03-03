export function create_pipeline(
  device, pipelineLayout, wgsl, bufferLayouts, canvasFormat,
  sampleCount = 1, topology = "triangle-list", cullMode = "back",
  depthWriteEnabled = true,
  vertexEntry = "main_vs",   // <-- add these
  fragmentEntry = "main_fs"  // <-- add these
) {
  const pipeline = device.createRenderPipeline({
    layout: pipelineLayout,
    vertex: {
      module: wgsl,
      entryPoint: vertexEntry,   // <-- use them here
      buffers: bufferLayouts,
    },
    fragment: {
      module: wgsl,
      entryPoint: fragmentEntry, // <-- and here
      targets: [{ format: canvasFormat }],
    },
    primitive: { topology, frontFace: "ccw", cullMode },
    depthStencil: {
      format: "depth24plus",
      depthWriteEnabled,
      depthCompare: "less",
    },
    multisample: { count: sampleCount },
  });
  return pipeline;
}