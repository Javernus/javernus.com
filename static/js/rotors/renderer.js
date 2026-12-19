import { normalise } from "./rotor.js";

const vertexShaderSource = `
attribute vec3 position;
attribute vec3 normal;
uniform mat4 projection;
uniform mat4 view;
uniform mat4 model;
uniform float ambient;
uniform float pointSize;
varying float brightness;

void main() {
  gl_Position = projection * view * model * vec4(position, 1.0);
  gl_PointSize = pointSize;
  vec3 worldNormal = (model * vec4(normal, 0.0)).xyz;
  brightness = ambient + (1.0 - ambient) * max(dot(worldNormal, vec3(0.0, 0.0, 1.0)), 0.0);
}`;

const fragmentShaderSource = `
precision mediump float;
uniform vec3 colour;
varying float brightness;

void main() {
  gl_FragColor = vec4(colour * brightness, 1.0);
}`;

const defaultCameraPosition = [0, 1.4, 3];
const fieldOfView = Math.PI / 4;
const axisLength = 1.6;
const axisPointCount = 160;
const axisPointSize = 3;

const cross = ([ax, ay, az], [bx, by, bz]) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
const dot = (a, b) => a.reduce((sum, component, index) => sum + component * b[index], 0);

const cameraAxes = (eye) => {
  const back = normalise(eye);
  const right = normalise(cross([0, 1, 0], back));
  return { right, up: cross(back, right), back };
};

const lookAtOrigin = (eye) => {
  const { right, up, back } = cameraAxes(eye);
  return [
    right[0], up[0], back[0], 0,
    right[1], up[1], back[1], 0,
    right[2], up[2], back[2], 0,
    -dot(right, eye), -dot(up, eye), -dot(back, eye), 1,
  ];
};

const perspective = (aspect, near = 0.1, far = 100) => {
  const focalLength = 1 / Math.tan(fieldOfView / 2);
  const depthScale = 1 / (near - far);
  return [
    focalLength / aspect, 0, 0, 0,
    0, focalLength, 0, 0,
    0, 0, (near + far) * depthScale, -1,
    0, 0, 2 * near * far * depthScale, 0,
  ];
};

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
};

const link = (gl) => {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexShaderSource));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentShaderSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
};

const createBuffer = (gl, target, data) => {
  const buffer = gl.createBuffer();
  gl.bindBuffer(target, buffer);
  gl.bufferData(target, data, gl.STATIC_DRAW);
  return buffer;
};

const transform = (matrix, [x, y, z, w]) => [0, 1, 2, 3].map((row) => matrix[row] * x + matrix[4 + row] * y + matrix[8 + row] * z + matrix[12 + row] * w);

export const createRenderer = (gl, teapot, { cameraPosition = defaultCameraPosition } = {}) => {
  const program = link(gl);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "position");
  const normal = gl.getAttribLocation(program, "normal");
  const uniforms = Object.fromEntries(["projection", "view", "model", "ambient", "pointSize", "colour"].map((name) => [name, gl.getUniformLocation(program, name)]));

  const teapotVertices = createBuffer(gl, gl.ARRAY_BUFFER, teapot.vertices);
  const teapotIndices = createBuffer(gl, gl.ELEMENT_ARRAY_BUFFER, teapot.indices);
  const axisPoints = gl.createBuffer();
  const view = lookAtOrigin(cameraPosition);
  const axes = cameraAxes(cameraPosition);
  let projection = perspective(1);
  let cssSize = [1, 1];
  let colours = { teapot: [1, 1, 1], axis: [1, 0, 0] };
  let axisVisible = false;

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.enableVertexAttribArray(position);
  gl.uniformMatrix4fv(uniforms.view, false, view);

  const drawTeapot = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, teapotVertices);
    gl.vertexAttribPointer(position, 3, gl.SHORT, true, 12, 0);
    gl.vertexAttribPointer(normal, 3, gl.SHORT, true, 12, 6);
    gl.enableVertexAttribArray(normal);
    gl.uniform1f(uniforms.ambient, 0.3);
    gl.uniform3fv(uniforms.colour, colours.teapot);
    gl.drawElements(gl.TRIANGLES, teapot.indices.length, gl.UNSIGNED_SHORT, 0);
  };

  const drawAxis = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, axisPoints);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
    gl.disableVertexAttribArray(normal);
    gl.uniform1f(uniforms.ambient, 1);
    gl.uniform3fv(uniforms.colour, colours.axis);
    gl.drawArrays(gl.POINTS, 0, axisPointCount);
  };

  return {
    resize(width, height, pixelRatio) {
      gl.viewport(0, 0, width, height);
      projection = perspective(width / height);
      cssSize = [width / pixelRatio, height / pixelRatio];
      gl.uniformMatrix4fv(uniforms.projection, false, projection);
      gl.uniform1f(uniforms.pointSize, axisPointSize * pixelRatio);
    },
    setAxis(vector) {
      axisVisible = Boolean(vector);
      if (!vector) return;
      const direction = normalise(vector);
      const points = Array.from({ length: axisPointCount }, (_, index) => direction.map((component) => component * axisLength * index / (axisPointCount - 1)));
      gl.bindBuffer(gl.ARRAY_BUFFER, axisPoints);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flat()), gl.STATIC_DRAW);
    },
    setColours(newColours) {
      colours = { ...colours, ...newColours };
    },
    draw(modelMatrix) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uniforms.model, false, modelMatrix);
      drawTeapot();
      if (axisVisible) drawAxis();
    },
    axes,
    project(point) {
      const [x, y, , w] = transform(projection, transform(view, [...point, 1]));
      return [(x / w + 1) / 2 * cssSize[0], (1 - y / w) / 2 * cssSize[1], dot(point, axes.back)];
    },
  };
};
