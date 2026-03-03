@group(0) @binding(0) var<uniform> mvp: mat4x4f;

struct TrailVSOut {
  @builtin(position) pos: vec4f,
  @location(0) alpha: f32,
};

@vertex
fn trail_vs(
  @location(0) pos: vec4f,
  @location(1) alpha: f32,   // <-- just a float now
) -> TrailVSOut {
  var out: TrailVSOut;
  out.pos = mvp * pos;
  out.alpha = alpha;
  return out;
}

@fragment
fn trail_fs(
  @location(0) alpha: f32,
) -> @location(0) vec4f {
  return vec4f(0.5, 0.8, 1.0, alpha);
}