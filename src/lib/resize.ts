import { VideoSample, type VideoSampleTransformationDescription } from 'mediabunny';

/**
 * Resizes and rotates video frames on the graphics chip with WebGL.
 *
 * Mediabunny's own resizer draws each frame onto a 2D canvas several times, halving it each time so
 * the picture doesn't shimmer when it shrinks a lot. That kept a 4K video to about 11 frames a
 * second, which was most of the time spent compressing it. Here the frame becomes a texture, the
 * chip makes its smaller copies (mipmaps) itself, and one draw samples them: the same smooth result
 * in a single pass.
 *
 * Anything it doesn't handle (cropping, flipping, letterboxing, transparency) returns null, which
 * hands the frame back to Mediabunny's resizer. So does any WebGL failure, after which it stays off.
 */

const VERTEX = `#version 300 es
in vec2 position;
in vec2 coord;
out vec2 uv;
void main() {
  uv = coord;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D frame;
in vec2 uv;
out vec4 color;
void main() {
  color = vec4(texture(frame, uv).rgb, 1.0);
}`;

/** The output's corners, clockwise from top left, as a triangle strip wants them: TL, BL, TR, BR. */
const POSITIONS = new Float32Array([-1, 1, -1, -1, 1, 1, 1, -1]);
/** The source's corners in texture space, clockwise from top left. */
const CORNERS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
/** Strip order (TL, BL, TR, BR) as indexes into the clockwise corner list. */
const STRIP = [0, 3, 1, 2];

interface Gpu {
  canvas: OffscreenCanvas;
  gl: WebGL2RenderingContext;
  texture: WebGLTexture;
  coords: WebGLBuffer;
}

let gpu: Gpu | null = null;
let broken = typeof OffscreenCanvas === 'undefined';

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL shader could not be created');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'WebGL shader failed');
  return shader;
}

function setUp(): Gpu {
  const canvas = new OffscreenCanvas(2, 2);
  // Alpha stays on: Firefox has glitches making video frames from opaque canvases.
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 is not available');

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'WebGL program failed');
  gl.useProgram(program);

  const positions = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positions);
  gl.bufferData(gl.ARRAY_BUFFER, POSITIONS, gl.STATIC_DRAW);
  const positionAt = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(positionAt);
  gl.vertexAttribPointer(positionAt, 2, gl.FLOAT, false, 0, 0);

  const coords = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, coords);
  const coordAt = gl.getAttribLocation(program, 'coord');
  gl.enableVertexAttribArray(coordAt);
  gl.vertexAttribPointer(coordAt, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return { canvas, gl, texture, coords };
}

/** Texture coordinates for the strip, turning the picture clockwise by `rotation`. */
function stripCoords(rotation: number): Float32Array {
  const turns = rotation / 90;
  return new Float32Array(STRIP.flatMap((corner) => CORNERS[(corner - turns + 4) % 4]));
}

function draw(frame: VideoFrame, d: VideoSampleTransformationDescription): void {
  gpu ??= setUp();
  const { canvas, gl, coords } = gpu;
  if (gl.isContextLost()) throw new Error('WebGL context lost');
  if (canvas.width !== d.width || canvas.height !== d.height) {
    canvas.width = d.width;
    canvas.height = d.height;
  }
  gl.viewport(0, 0, d.width, d.height);

  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame);
  // Shrinking by more than half skips source pixels with plain smoothing, so sample the mipmaps then.
  const shrink = Math.min(d.crop.width / d.width, d.crop.height / d.height);
  if (shrink > 2) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  } else {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, coords);
  gl.bufferData(gl.ARRAY_BUFFER, stripCoords(d.rotation), gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

/** True when the description asks only for what `draw` does: a whole frame, turned and stretched to a size. */
function handles(sample: VideoSample, d: VideoSampleTransformationDescription): boolean {
  const [width, height] = d.rotation % 180 === 0 ? [sample.squarePixelWidth, sample.squarePixelHeight] : [sample.squarePixelHeight, sample.squarePixelWidth];
  const wholeFrame = d.crop.left === 0 && d.crop.top === 0 && d.crop.width === width && d.crop.height === height;
  return d.fit === 'fill' && !d.flip && d.alpha === 'discard' && wholeFrame;
}

export function resizeOnGpu(sample: VideoSample, d: VideoSampleTransformationDescription): VideoSample | null {
  if (broken || !handles(sample, d)) return null;
  const frame = sample.toVideoFrame();
  try {
    draw(frame, d);
    // Rotation is now part of the picture.
    return new VideoSample(gpu!.canvas, { timestamp: sample.timestamp, duration: sample.duration, rotation: 0, flip: false });
  } catch (error) {
    console.warn('[resize] WebGL resizing failed, so the slower canvas resizer is used from now on', error);
    broken = true;
    gpu = null;
    return null;
  } finally {
    frame.close();
  }
}
