/**
 * Kid-friendly (G4-level) explainers for generation-type infrastructure.
 * Shown via EducationalPopup when a student taps the info (ℹ️) button
 * on a Toolbox item.
 */
export const generationTutorials = {
  solar: {
    title: "Solar Energy",
    definition:
      "Solar energy comes from the Sun. Solar panels turn sunlight into electricity.",
    details:
      "They work best in sunny places without shade, such as open rooftops or large, clear areas.",
  },

  wind: {
    title: "Wind Energy",
    definition:
      "Wind energy comes from moving air. Wind spins a turbine, which helps a generator make electricity.",
    details:
      "Wind farms can produce lots of electricity in windy places. However, turbines can be noisy and may harm birds and bats or disturb their habitats.",
  },

  hydro: {
    title: "Hydropower",
    definition:
      "Hydropower comes from moving water. Flowing or falling water spins a turbine, which helps a generator make electricity.",
    details:
      "Large hydropower plants can produce lots of electricity. However, dams can disturb river habitats and sometimes leave less water flowing in parts of the river downstream.",
  },

  geothermal: {
    title: "Geothermal Energy",
    definition:
      "Geothermal energy is heat from inside the Earth. We can use this heat to warm buildings or make electricity.",
    details:
      "However, some geothermal projects can cause earthquakes, so they need careful safety checks.",
  },
};

export function getGenerationTutorial(type) {
  return generationTutorials[type] || null;
}
