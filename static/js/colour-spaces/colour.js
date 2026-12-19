const [firstTabulatedWavelength, tabulatedStep] = [380, 10];

const colourMatchingFunctions = [
  [0.001368, 0.000039, 0.00645], [0.004243, 0.00012, 0.02005], [0.01431, 0.000396, 0.06785], [0.04351, 0.00121, 0.2074],
  [0.13438, 0.004, 0.6456], [0.2839, 0.0116, 1.3856], [0.34828, 0.023, 1.74706], [0.3362, 0.038, 1.77211],
  [0.2908, 0.06, 1.6692], [0.19536, 0.09098, 1.28764], [0.09564, 0.13902, 0.81295], [0.03201, 0.20802, 0.46518],
  [0.0049, 0.323, 0.272], [0.0093, 0.503, 0.1582], [0.06327, 0.71, 0.07825], [0.1655, 0.862, 0.04216],
  [0.2904, 0.954, 0.0203], [0.43345, 0.99495, 0.00875], [0.5945, 0.995, 0.0039], [0.7621, 0.952, 0.0021],
  [0.9163, 0.87, 0.00165], [1.0263, 0.757, 0.0011], [1.0622, 0.631, 0.0008], [1.0026, 0.503, 0.00034],
  [0.85445, 0.381, 0.00019], [0.6424, 0.265, 0.00005], [0.4479, 0.175, 0.00002], [0.2835, 0.107, 0],
  [0.1649, 0.061, 0], [0.0874, 0.032, 0], [0.04677, 0.017, 0], [0.0227, 0.00821, 0],
  [0.011359, 0.004102, 0], [0.00579, 0.002091, 0], [0.002899, 0.001047, 0], [0.00144, 0.00052, 0],
  [0.00069, 0.000249, 0], [0.000332, 0.00012, 0], [0.000166, 0.00006, 0], [0.000083, 0.00003, 0],
  [0.000042, 0.000015, 0],
];

export const spectralXyz = (wavelength) => {
  const position = Math.min(Math.max((wavelength - firstTabulatedWavelength) / tabulatedStep, 0), colourMatchingFunctions.length - 1);
  const row = (index) => colourMatchingFunctions[Math.min(Math.max(index, 0), colourMatchingFunctions.length - 1)];
  const start = Math.floor(position);
  const [before, from, to, after] = [row(start - 1), row(start), row(start + 1), row(start + 2)];
  const t = position - start;
  // Catmull–Rom spline through the tabulated points.
  return from.map((value, index) => Math.max(0, value + 0.5 * t * (to[index] - before[index] + t * (2 * before[index] - 5 * value + 4 * to[index] - after[index] + t * (3 * (value - to[index]) + after[index] - before[index])))));
};

const xyzToLinearSrgbMatrix = [
  [3.2404542, -1.5371385, -0.4985314],
  [-0.9692660, 1.8760108, 0.0415560],
  [0.0556434, -0.2040259, 1.0572252],
];

export const multiply = (matrix, vector) => matrix.map((row) => row.reduce((sum, weight, index) => sum + weight * vector[index], 0));

export const xyzToLinearSrgb = (xyz) => multiply(xyzToLinearSrgbMatrix, xyz);

const desaturateIntoGamut = (rgb, luminance) => {
  const whiteness = Math.max(0, ...rgb.map((channel) => channel < 0 ? -channel / (luminance - channel) : 0));
  return rgb.map((channel) => channel + whiteness * (luminance - channel));
};

export const lightColour = (xyz) => {
  const luminance = Math.max(0, xyz[1]);
  const rgb = desaturateIntoGamut(xyzToLinearSrgb(xyz), luminance);
  const brightest = Math.max(...rgb);
  if (!(brightest > 0)) return { colour: "black", brightness: 0 };
  return { colour: `color(srgb-linear ${rgb.map((channel) => (channel / brightest).toFixed(4)).join(" ")})`, brightness: Math.min(1, Math.cbrt(luminance)) };
};

export const spectralColour = (wavelength) => lightColour(spectralXyz(wavelength)).colour;
