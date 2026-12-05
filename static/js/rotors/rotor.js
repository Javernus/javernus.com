export const normalise = (vector) => {
  const length = Math.hypot(...vector);
  return vector.map((component) => component / length);
};

export const rotorFromAxisAngle = (axis, angle) => {
  const [x, y, z] = normalise(axis);
  const sine = Math.sin(angle / 2);
  return { scalar: Math.cos(angle / 2), xy: -z * sine, yz: -x * sine, zx: -y * sine };
};

export const rotate = ({ scalar, xy, yz, zx }, [x, y, z]) => {
  const productX = scalar * x + xy * y - zx * z;
  const productY = scalar * y - xy * x + yz * z;
  const productZ = scalar * z - yz * y + zx * x;
  const trivector = xy * z + yz * x + zx * y;
  return [
    scalar * productX + xy * productY - zx * productZ + yz * trivector,
    scalar * productY - xy * productX + yz * productZ + zx * trivector,
    scalar * productZ - yz * productY + zx * productX + xy * trivector,
  ];
};

export const rotationMatrix = (rotor) => [
  ...[[1, 0, 0], [0, 1, 0], [0, 0, 1]].flatMap((basis) => [...rotate(rotor, basis), 0]),
  0, 0, 0, 1,
];
