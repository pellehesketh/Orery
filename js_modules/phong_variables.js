export function getPhongVariables(controls) {
  const {
    shininessSlider,
    diffuseSlider,
    specularSlider,
    lightEmissionSlider,
    ambientLightSlider,
  } = controls;

  const lightDir = new Float32Array([-0.4472136, 0.8944272, 0.0, 0.0]); // L: direction from surface toward light // Light direction
  const phongMaterialVariables = new Float32Array(3);
  phongMaterialVariables[0] = parseFloat(shininessSlider.value);
  phongMaterialVariables[1] = parseFloat(diffuseSlider.value);
  phongMaterialVariables[2] = parseFloat(specularSlider.value);

  const phongLightVariables = new Float32Array(3);
  phongLightVariables[0] = parseFloat(lightEmissionSlider.value);
  phongLightVariables[1] = parseFloat(ambientLightSlider.value);

  return { lightDir, phongMaterialVariables, phongLightVariables };
}
