export async function create_canvas() {
  const gpu = navigator.gpu;
  const adapter = await gpu.requestAdapter();
  if (!adapter) throw new Error("WebGPU adapter not found");
  const device = await adapter.requestDevice();

  const canvas = document.getElementById("my-canvas");
  const context = canvas.getContext("webgpu");
  const canvasFormat = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format: canvasFormat });

  // ✅ Return all the bits main() needs
  return { device, context, canvas, canvasFormat };
}
