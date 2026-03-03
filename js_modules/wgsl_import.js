export async function create_wgsl(device, path = null) {
  const wgslfile = path || document.getElementById("wgsl").src;
  const wgslcode = await fetch(wgslfile, { cache: "reload" }).then((r) =>
    r.text()
  );
  const wgsl = device.createShaderModule({
    code: wgslcode,
  });
  return wgsl;
}