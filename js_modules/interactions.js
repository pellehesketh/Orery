// interactions.js
// Wires UI events to GPU buffers and app state.
// Usage shown below.

export function wireInteractions({
  controls, // from getControls()
  device,
  buffers: { phongMaterialsBuffer, phongLightBuffer },
  vars: { phongMaterialVariables, phongLightVariables, lightDir },
  state: {
    canvasColourRef, // { value: 'black' | 'white' }
    subdivideRef, // { value: number }
    toggleOrbitValueRef, // { value: boolean }
    verticesRef, // { value: Float32Array | ... }
    indicesRef, // { value: Uint32Array | ... }
  },
  geometry: { create_tetrahedron, subdivisionOfSphere },
  utils: { toggleOrbit }, // your toggle function
}) {
  const offs = [];

  // --- Sliders -> uniforms ---
  offs.push(
    on(controls.shininessSlider, "input", () => {
      phongMaterialVariables[0] = Number(controls.shininessSlider.value);
      controls.shininessDisplay.textContent = String(phongMaterialVariables[0]);
      device.queue.writeBuffer(phongMaterialsBuffer, 0, phongMaterialVariables);
    })
  );

  offs.push(
    on(controls.diffuseSlider, "input", () => {
      phongMaterialVariables[1] = Number(controls.diffuseSlider.value);
      controls.diffuseDisplay.textContent =
        phongMaterialVariables[1].toFixed(1);
      device.queue.writeBuffer(phongMaterialsBuffer, 0, phongMaterialVariables);
    })
  );

  offs.push(
    on(controls.specularSlider, "input", () => {
      phongMaterialVariables[2] = Number(controls.specularSlider.value);
      controls.specularDisplay.textContent =
        phongMaterialVariables[2].toFixed(1);
      device.queue.writeBuffer(phongMaterialsBuffer, 0, phongMaterialVariables);
    })
  );

  offs.push(
    on(controls.lightEmissionSlider, "input", () => {
      phongLightVariables[0] = Number(controls.lightEmissionSlider.value);
      controls.lightEmissionDisplay.textContent =
        phongLightVariables[0].toFixed(1);
      device.queue.writeBuffer(phongLightBuffer, 0, phongLightVariables);
    })
  );

  offs.push(
    on(controls.ambientLightSlider, "input", () => {
      phongLightVariables[1] = Number(controls.ambientLightSlider.value);
      controls.ambientLightDisplay.textContent =
        phongLightVariables[1].toFixed(1);
      device.queue.writeBuffer(phongLightBuffer, 0, phongLightVariables);
    })
  );

  // --- Canvas color toggle ---
  const bgBtn = document.getElementById("Black_WhiteCanvas");
  if (bgBtn) {
    offs.push(
      on(bgBtn, "click", () => {
        canvasColourRef.value =
          canvasColourRef.value === "white" ? "black" : "white";
        console.log("Canvas colour now:", canvasColourRef.value);
      })
    );
  }

  // --- Subdivide up/down ---
  const inc = document.getElementById("IncreaseSubdivide");
  if (inc) {
    offs.push(
      on(inc, "click", () => {
        if (subdivideRef.value < 8) subdivideRef.value += 1;
        const base = create_tetrahedron();
        const s = subdivisionOfSphere(
          base.vertices,
          base.tet_indices,
          subdivideRef.value
        );
        verticesRef.value = s.vertices;
        indicesRef.value = s.indices;
      })
    );
  }

  const dec = document.getElementById("DecreaseSubdivide");
  if (dec) {
    offs.push(
      on(dec, "click", () => {
        if (subdivideRef.value > 0) subdivideRef.value -= 1;
        const base = create_tetrahedron();
        const s = subdivisionOfSphere(
          base.vertices,
          base.tet_indices,
          subdivideRef.value
        );
        verticesRef.value = s.vertices;
        indicesRef.value = s.indices;
      })
    );
  }

  // --- Orbit toggle ---
  const tog = document.getElementById("ToggleOrbit");
  if (tog) {
    offs.push(
      on(tog, "click", () => {
        toggleOrbitValueRef.value = toggleOrbit(toggleOrbitValueRef.value);
        console.log("ToggleOrbit:", toggleOrbitValueRef.value);
      })
    );
  }

  // Optional: return a disposer to remove all listeners
  return () => offs.forEach((off) => off());
}

// Small helper to track/unsubscribe listeners
function on(el, type, fn, opts) {
  el.addEventListener(type, fn, opts);
  return () => el.removeEventListener(type, fn, opts);
}

export function toggleOrbit(toggleOrbitValue) {
  if (toggleOrbitValue) return (toggleOrbitValue = false);
  if (!toggleOrbitValue) {
    return (toggleOrbitValue = true);
  }
}
