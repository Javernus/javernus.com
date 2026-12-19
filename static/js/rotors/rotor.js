export const normalise = (vector) => {
  const length = Math.hypot(...vector);
  return vector.map((component) => component / length);
};

export const rotorFromAxisAngle = (axis, angle) => {
  const [x, y, z] = normalise(axis);
  const sine = Math.sin(angle / 2);
  return { scalar: Math.cos(angle / 2), xy: -z * sine, yz: -x * sine, zx: -y * sine };
};

export const multiply = (a, b) => ({
  scalar: a.scalar * b.scalar - a.xy * b.xy - a.yz * b.yz - a.zx * b.zx,
  xy: a.scalar * b.xy + a.xy * b.scalar - a.yz * b.zx + a.zx * b.yz,
  yz: a.scalar * b.yz + a.yz * b.scalar - a.zx * b.xy + a.xy * b.zx,
  zx: a.scalar * b.zx + a.zx * b.scalar - a.xy * b.yz + a.yz * b.xy,
});

export const leftMultiply = ({ scalar, xy, yz, zx }, [x, y, z]) => ({
  vector: [scalar * x + xy * y - zx * z, scalar * y - xy * x + yz * z, scalar * z - yz * y + zx * x],
  trivector: xy * z + yz * x + zx * y,
});

export const rotate = (rotor, vector) => {
  const { scalar, xy, yz, zx } = rotor;
  const { vector: [productX, productY, productZ], trivector } = leftMultiply(rotor, vector);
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
