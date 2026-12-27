// Colours match the tokens in globals.css
const COMMON = `
precision highp float;
uniform vec2 uSize;
uniform vec2 uPointer;
uniform float uTime;
uniform float uProgress;
const vec3 INK = vec3(.043, .086, .149);
const vec3 DEEP = vec3(0., .369, .820);
const vec3 BRAND = vec3(.024, .451, .976);
const vec3 SKY = vec3(.663, .816, 1.);
const vec3 AMBER = vec3(1., .698, .141);
const vec3 BRICK = vec3(.941, .478, .341);

// Ordered dither: how bright a pixel must be to round up
float bayer2(vec2 p) { p = floor(p); return fract(p.x / 2. + p.y * p.y * .75); }
float bayer(vec2 p) { return bayer2(p * .25) * .0625 + bayer2(p * .5) * .25 + bayer2(p); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y);
}
// Picks one of four flat colours for a brightness, dithering between neighbours
vec3 ramp(float v, vec3 a, vec3 b, vec3 c, vec3 d) {
  float s = clamp(v, 0., .999) * 3. + bayer(gl_FragCoord.xy) - .5;
  return s < .5 ? a : s < 1.5 ? b : s < 2.5 ? c : d;
}`;

// The tile kit as solids: they float and turn, and lean towards the pointer. The top edge breaks up into
// blocks, further down the lower uProgress is.
const solids = `${COMMON}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float box(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
float disc(vec3 p, float r, float h) { vec2 d = abs(vec2(length(p.xy), p.z)) - vec2(r, h); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }

vec3 place(vec3 p, float x, float y, float n) {
  p -= vec3(x, y + sin(uTime * .5 + n * 2.1) * .16, 0.);
  p.xz *= turn(uTime * .22 + n * 1.3 + uPointer.x * .7);
  p.yz *= turn(.5 + sin(uTime * .19 + n) * .35 - uPointer.y * .5);
  return p;
}
vec2 near(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
// Returns distance, and which colour ramp the solid uses
vec2 scene(vec3 p, float wide) {
  vec3 q = place(p, -2.55 * wide, .1, 0.);
  vec2 d = vec2(box(q, vec3(.78)), 0.);
  q = place(p, -.9 * wide, -.55, 1.);
  d = near(d, vec2(max(disc(q, 1., .26), -disc(q, .44, .5)), 1.));
  q = place(p, .75 * wide, .35, 2.);
  // Arch: a slab with a round top and a doorway
  float arch = min(box(q + vec3(0., .42, 0.), vec3(.78, .5, .3)), max(disc(q - vec3(0., .06, 0.), .78, .3), -q.y - .1));
  arch = max(arch, -min(box(q + vec3(0., .6, 0.), vec3(.34, .6, .6)), disc(q - vec3(0., 0., 0.), .34, .6)));
  d = near(d, vec2(arch, 2.));
  q = place(p, 2.45 * wide, -.25, 3.);
  // Quarter: a cube cut to a quarter disc
  d = near(d, vec2(max(box(q, vec3(.8)), length(q.xy + .8) - 1.6), 0.));
  return d;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - uSize) / uSize.y;
  float aspect = uSize.x / uSize.y;
  float wide = clamp(aspect / 1.9, .9, 1.35);
  float y = gl_FragCoord.y / uSize.y;

  vec3 eye = vec3(0., 0., 7.4);
  vec3 ray = normalize(vec3((uv - vec2(0., .12)) * max(1.12, 1.4 / aspect), -2.5));
  float t = 4., id = -1.;
  for (int i = 0; i < 56; i++) {
    vec2 d = scene(eye + ray * t, wide);
    if (d.x < .006) { id = d.y; break; }
    t += d.x * .9;
    if (t > 11.) break;
  }

  float cloud = noise(uv * 1.3 + vec2(uTime * .05, 0.)) * .55 + noise(uv * 3.1 - uTime * .04) * .25;
  // Settles into flat DEEP at the bottom, so it can run on into a plain background
  vec3 color = ramp(mix(.334, .16 + cloud * .42 + y * .14, smoothstep(0., .3, y)), INK, DEEP, BRAND, SKY);
  if (id > -.5) {
    vec3 p = eye + ray * t;
    vec2 e = vec2(.01, 0.);
    vec3 n = normalize(vec3(
      scene(p + e.xyy, wide).x - scene(p - e.xyy, wide).x,
      scene(p + e.yxy, wide).x - scene(p - e.yxy, wide).x,
      scene(p + e.yyx, wide).x - scene(p - e.yyx, wide).x));
    float light = max(dot(n, normalize(vec3(-.5 + uPointer.x * .5, .8, .6))), 0.) * .8 + .12;
    light += pow(1. - max(dot(n, -ray), 0.), 3.) * .25;
    color = id < .5 ? ramp(light, INK, DEEP, SKY, vec3(1.))
      : id < 1.5 ? ramp(light, INK, BRICK, AMBER, vec3(1.))
      : ramp(light, INK, BRICK, BRICK, vec3(1., .86, .8));
  }

  // Blocks missing along the top edge
  vec2 cell = floor(gl_FragCoord.xy / 6.);
  float edge = (1. - y) * uSize.y / min(70., uSize.y * .3) + uProgress * 1.6 - 1.6;
  float alpha = step(hash(cell), edge);
  gl_FragColor = vec4(color * alpha, alpha);
}`;

// A photo in ink and blue dots. The grain gets finer as uProgress goes from 0 to 1.
const halftone = `${COMMON}
uniform sampler2D uImage;
uniform float uRatio;
void main() {
  float block = mix(9., 1., smoothstep(0., .8, uProgress));
  vec2 pixel = (floor(gl_FragCoord.xy / block) + .5) * block;
  vec2 uv = pixel / uSize - .5;
  float ratio = uRatio > 0. ? uRatio : 1.5;
  float view = uSize.x / uSize.y;
  uv *= view > ratio ? vec2(1., ratio / view) : vec2(view / ratio, 1.);
  uv = uv * .94 + .5 + uPointer * .012;
  float grey = dot(texture2D(uImage, uv).rgb, vec3(.3, .59, .11));
  // Darker in the middle, where the text sits
  vec2 c = gl_FragCoord.xy / uSize - .5;
  float mask = smoothstep(.12, .62, length(c * vec2(1., 1.15)));
  float value = pow(grey, 1.35) * mix(.3, .72, mask);
  float s = value * 2. + bayer(gl_FragCoord.xy) - .5;
  gl_FragColor = vec4(s < .5 ? INK : s < 1.5 ? mix(INK, DEEP, .62) : BRAND, 1.);
}`;

export const shaders = { solids, halftone };
export type ShaderName = keyof typeof shaders;
