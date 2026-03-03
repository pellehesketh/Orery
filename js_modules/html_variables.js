// controls.js
export function getControls(root = document) {
  const byId = (id) => {
    const el = root.getElementById(id);
    if (!el) throw new Error(`Missing element #${id}`);
    return el;
  };

  return {
    //shininessSlider: byId("ShininessSlider"),
    //shininessDisplay: byId("ShininessValue"),
    //diffuseSlider: byId("DiffuseReflesctionCoefficientSlider"),
    //diffuseDisplay: byId("DiffReflecCoefValue"),
    //specularSlider: byId("SpecularReflectanceSlider"),
    //specularDisplay: byId("SpecularReflectanceValue"),
    //lightEmissionSlider: byId("LightEmissionSlider"),
    //lightEmissionDisplay: byId("LightEmissionValue"),
    //ambientLightSlider: byId("AmbientLightSlider"),
    //ambientLightDisplay: byId("AmbientLightValue"),

    // Texture filtering controls
    addressModeU: byId("addressModeU"),
    addressModeV: byId("addressModeV"),
    minFilter: byId("minFilter"),
    magFilter: byId("magFilter"),
    enableMipmaps: byId("enableMipmaps"),
    mipmapFilter: byId("mipmapFilter"),
  };
}
