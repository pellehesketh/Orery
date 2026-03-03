export function createVP(canvas, options = {}) {
  const azimuth = options.azimuth || 0;
  const elevation = 1.0;
  const distance = options.distance || 300.0;
  const target = options.target || [0, 0, 0];
  const up = [0,1,0];


  const x = target[0] + distance * Math.cos(elevation) * Math.cos(azimuth);
  const y = target[1] + distance * Math.sin(elevation);
  const z = target[2] + distance * Math.cos(elevation) * Math.sin(azimuth);

  const center = target; 
  const eye = [x, y, z];
  const far = options.far || 1000.0;
  const aspect = canvas.width / canvas.height;
  const P = perspective(45, aspect, 0.01, far);
  const V = lookAt(eye, center, up);
  return { P, V };
}

export function createModelMatrix(options = {}) {
  const translation = options.translation || [0, 0, 0];
  const scaleFactor = options.scale || 1.0;
  const tiltDeg = options.tilt || 0.0;
  const tiltRad = tiltDeg * Math.PI / 180.0;

  const T = translate(...translation);
  const S = scalem(scaleFactor, scaleFactor, scaleFactor);
  const R = rotateZ(tiltRad);  // tilt around Z axis
  // Order: translate * tilt * scale
  return mult(T, mult(R, S));
}
