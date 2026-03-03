
struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) worldPos: vec3f,  // vary position across triangle
  @location(1) normal: vec3f,    // vary normal across triangle
  //@location(2) texCoord: vec2f,
};

@group(0) @binding(0) var<uniform> mvp: mat4x4f;


@group(0) @binding(1) var<uniform> modelMatrix: mat4x4f;

@group(0) @binding(2) var<uniform> eyePos: vec3f;

@group(0) @binding(3) var<uniform> tiltAngle: f32;
@group(0) @binding(4) var<uniform> isEmissive: f32;

@group(0) @binding(5) var myTexture: texture_2d<f32>;
@group(0) @binding(6) var mySampler: sampler;

// Helper rotation around Z axis
fn rotateZ(v: vec3f, angle: f32) -> vec3f {
  let c = cos(angle);
  let s = sin(angle);
  return vec3f(c*v.x - s*v.y, s*v.x + c*v.y, v.z);
}

@vertex
fn main_vs(
  @location(0) pos: vec4f,
  @location(1) color: vec4f,
  @location(2) normalIn: vec3f,
) -> VSOut {
  var out: VSOut;
  out.pos = mvp * pos;
  out.worldPos = (modelMatrix * pos).xyz;
  // Transform normal into world space using upper 3x3 of model matrix
  out.normal = normalize((modelMatrix * vec4f(normalIn, 0.0)).xyz);
  return out;
}

@fragment
fn main_fs(
  @location(0) worldPos: vec3f,
  @location(1) normal: vec3f,
  //@location(2) texCoord: vec2f
) -> @location(0) vec4f {
 // Re-normalize the interpolated normal
  let N = normalize(normal);
  let tiltedN = rotateZ(N, -tiltAngle);
  
  // Compute texture coordinates from normal using spherical coordinates
  let PI = 3.14159265359;
  let theta = atan2(tiltedN.z, tiltedN.x);
  let phi = acos(clamp(tiltedN.y, -1.0, 1.0));
  
  // Convert to UV coordinates [0, 1]
  let u = 0.5 - theta / (2.0 * PI);
  let v = phi / PI;
  
  let texCoord = vec2f(u, v);
  
  // Compute derivatives in uniform control flow (before conditionals)
  let duvdx = dpdx(texCoord);
  let duvdy = dpdy(texCoord);

  // Compute mip level from derivatives
  let delta_max_sqr = max(dot(duvdx, duvdx), dot(duvdy, duvdy));
  let d = 0.5 * log2(delta_max_sqr);

  let closeness_to_pi = abs(PI - abs(theta));

  //var color: vec3f;
  let color_level0 = textureSampleLevel(myTexture, mySampler, texCoord, 0.0).rgb;
  let color_sampled = textureSample(myTexture, mySampler, texCoord).rgb;
  let color = select(color_sampled, color_level0, closeness_to_pi < 0.5);


  // Diffuse lighting
  let L = normalize(vec3f(0.0, 0.0, 0.0) - worldPos);
  let Le = vec3f(1.0, 1.0, 1.0); // light emission
  let ambient = 0.01;
  let diffuse = max(dot(N, L), 0.0) * 0.95; 
  let lighting = select(ambient + diffuse, 1.0, isEmissive > 0.5);
  let litcolor = color * Le * lighting;
  return vec4f(litcolor, 1.0);

  }
