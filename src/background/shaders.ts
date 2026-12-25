export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uP;
uniform float uFromVortex;
uniform float uToVortex;
uniform float uDiskTilt;
uniform float uFlowGain;
uniform float uSwirl;
uniform float uSize;
uniform float uDpr;
uniform float uReveal;
uniform float uOpacity;
uniform float uViewW;
uniform float uViewH;
uniform float uColHalf;
uniform float uTextSafe;
uniform vec4 uXform;
uniform vec2 uInk[4];
uniform int uInkCount;

attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec4 aDisk;
attribute vec3 aOrbit;
attribute float aRand;

varying float vAlpha;
varying float vInk;

vec3 flow(vec3 q) {
  return vec3(
    sin(q.y * 1.7 + q.z * 1.3),
    sin(q.z * 1.9 + q.x * 1.1),
    sin(q.x * 1.5 + q.y * 1.7)
  );
}

vec3 diskPos(vec4 d, float t) {
  if (d.x < 0.0) {
    float angle = d.y - t * 0.15;
    float radius = -d.x;
    return vec3(radius * cos(angle), radius * sin(angle), d.z * 0.5);
  }
  float radius = d.x;
  float angle = d.y + t * (1.35 / pow(radius, 1.5));
  vec3 point = vec3(radius * cos(angle), d.z, radius * sin(angle));
  float tilt = uDiskTilt;
  float cosine = cos(tilt);
  float sine = sin(tilt);
  point = vec3(point.x, point.y * cosine - point.z * sine, point.y * sine + point.z * cosine);
  float precession = t * 0.03;
  float cp = cos(precession);
  float sp = sin(precession);
  return vec3(point.x * cp + point.z * sp, point.y, -point.x * sp + point.z * cp);
}

void main() {
  vec3 fromPoint = mix(aFrom, diskPos(aDisk, uTime), uFromVortex);
  vec3 toPoint = mix(aTo, diskPos(aDisk, uTime), uToVortex);
  float delayed = clamp(uP * 1.5 - aRand * 0.5, 0.0, 1.0);
  delayed = delayed * delayed * (3.0 - 2.0 * delayed);
  vec3 point = mix(fromPoint, toPoint, delayed);

  float middle = sin(3.14159265 * delayed);
  float angle = uSwirl * middle * (0.6 + aRand);
  float cosine = cos(angle);
  float sine = sin(angle);
  point.xz = mat2(cosine, -sine, sine, cosine) * point.xz;
  point += flow(point * 0.6 + uTime * 0.12) * uFlowGain * middle;

  float orbitAngle = aOrbit.y + uTime * aOrbit.z;
  point += aOrbit.x * vec3(cos(orbitAngle), sin(orbitAngle) * 0.7, sin(orbitAngle * 1.3));

  float spin = uXform.w + sin(uTime * 0.2) * 0.18;
  float cs = cos(spin);
  float ss = sin(spin);
  point.xz = mat2(cs, -ss, ss, cs) * point.xz;
  point = point * uXform.z * mix(1.8, 1.0, uReveal) + vec3(uXform.xy, 0.0);

  vec4 modelPosition = modelViewMatrix * vec4(point, 1.0);
  gl_Position = projectionMatrix * modelPosition;
  gl_PointSize = clamp(uSize * (0.6 + aRand) * uDpr * (9.0 / -modelPosition.z), 1.0, 7.0 * uDpr);

  vec2 ndc = gl_Position.xy / gl_Position.w;
  float screenX = (ndc.x * 0.5 + 0.5) * uViewW;
  float screenY = (1.0 - (ndc.y * 0.5 + 0.5)) * uViewH;
  float ink = 0.0;
  for (int i = 0; i < 4; i++) {
    if (i >= uInkCount) break;
    vec2 interval = uInk[i];
    float starts = smoothstep(interval.x - 1.0, interval.x + 1.0, screenY);
    float ends = 1.0 - smoothstep(interval.y - 1.0, interval.y + 1.0, screenY);
    ink = max(ink, starts * ends);
  }
  vInk = ink;

  float presence = mix(uFromVortex, uToVortex, uP);
  float approaching = mix(1.0, 0.55 + 0.45 * (1.0 - smoothstep(-4.0, 4.0, point.x)), presence);
  float depth = clamp((modelPosition.z + 14.0) / 8.0, 0.0, 1.0);
  float inTextColumn = 1.0 - smoothstep(uColHalf * 0.9, uColHalf * 1.15, abs(screenX - uViewW * 0.5));
  vAlpha = uOpacity * uReveal * approaching * (0.3 + 0.7 * depth) *
    (0.55 + 0.45 * aRand) * mix(1.0, uTextSafe, inTextColumn);
}
`

export const fragmentShader = /* glsl */ `
varying float vAlpha;
varying float vInk;

void main() {
  float distanceFromCenter = length(gl_PointCoord - 0.5);
  float edge = 1.0 - smoothstep(0.15, 0.5, distanceFromCenter);
  if (edge < 0.01) discard;
  vec3 color = mix(vec3(0.039), vec3(1.0), vInk);
  gl_FragColor = vec4(color, edge * vAlpha);
}
`
