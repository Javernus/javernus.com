const loadTeapot = async () => {
  const response = await fetch(new URL("teapot.bin", import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${response.url}`);
  const data = await response.arrayBuffer();
  const vertexCount = new Uint32Array(data, 0, 1)[0];
  return { vertices: new Int16Array(data, 4, vertexCount * 6), indices: new Uint16Array(data, 4 + vertexCount * 12) };
};

export const teapot = loadTeapot();
