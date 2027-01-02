// ENGAWA v0.1 — Three.js r170 HD-2D Seaside Veranda Watercolor Renderer
// Seamless cove ocean, billowing cumulus sky, shoji cottage & veranda, swinging glass wind chime,
// round tea table with steaming kyusu & paper memo, campfire, dome-normal watercolor billboard trees,
// 3 expressive UV-mirrored 2D watercolor residents, and guaranteed non-overlapping speech bubbles.

import * as THREE from 'three';
import {
  terrainHeightAt,
  COTTAGE_POS, COTTAGE_Y,
  TABLE_POS, TABLE_Y,
  FIRE_POS,
  BENCH_POS, BENCH_Y,
} from './riverbed.js';
import { EngawaSpriteAtelier } from './sprites2d.js';

// Note: Three.js ShaderMaterial with glslVersion: THREE.GLSL3 injects the GLSL ES 3.00 header automatically.
// Always declare precision qualifiers without repeating that header directive.
const SKY_VS = `precision highp float;
precision highp int;
out vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const SKY_FS = `precision highp float;
precision highp int;
in vec3 vDir;
uniform float uNight;
uniform float uTwilight;
uniform float uWeather;
uniform float uTime;
uniform vec3 uSunDir;
out vec4 fragColor;

float shHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float shNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(shHash(i), shHash(i + vec2(1.0, 0.0)), u.x),
    mix(shHash(i + vec2(0.0, 1.0)), shHash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float shFbm(vec2 p) {
  float v = 0.56 * shNoise(p);
  p *= 2.07;
  v += 0.29 * shNoise(p);
  p *= 2.11;
  v += 0.15 * shNoise(p);
  return v;
}

void main() {
  vec3 dir = normalize(vDir);
  float h = clamp(dir.y * 1.15 + 0.08, 0.0, 1.0);

  vec3 dayBot = vec3(0.84, 0.94, 0.92);
  vec3 dayMid = vec3(0.45, 0.78, 0.94);
  vec3 dayTop = vec3(0.18, 0.54, 0.87);
  vec3 colDay = mix(dayBot, dayMid, smoothstep(0.0, 0.36, h));
  colDay = mix(colDay, dayTop, smoothstep(0.30, 0.96, h));

  vec3 nightBot = vec3(0.11, 0.20, 0.34);
  vec3 nightTop = vec3(0.04, 0.07, 0.19);
  vec3 colNight = mix(nightBot, nightTop, pow(h, 0.72));
  vec3 col = mix(colDay, colNight, uNight);

  vec3 duskBand = mix(vec3(0.99, 0.74, 0.45), vec3(0.87, 0.47, 0.44), smoothstep(0.0, 0.38, h));
  col = mix(col, duskBand, uTwilight * 0.78 * (1.0 - smoothstep(0.0, 0.58, h)));

  float rain = smoothstep(1.5, 2.3, uWeather);
  float overcast = smoothstep(0.4, 1.3, uWeather) * (1.0 - rain);
  col = mix(col, mix(vec3(0.62, 0.70, 0.76), vec3(0.18, 0.24, 0.32), uNight), rain * 0.56);
  col = mix(col, mix(vec3(0.84, 0.90, 0.92), vec3(0.22, 0.28, 0.36), uNight), overcast * 0.32);

  float sd = max(0.0, dot(dir, normalize(uSunDir)));
  vec3 sunCol = mix(vec3(1.0, 0.96, 0.82), vec3(0.86, 0.92, 1.0), uNight);
  col += sunCol * pow(sd, 22.0) * (1.0 - rain * 0.75) * 0.45;
  col = mix(col, mix(vec3(1.0, 0.99, 0.92), vec3(0.94, 0.97, 1.0), uNight), smoothstep(0.996, 0.999, sd) * (1.0 - rain * 0.82) * 0.85);

  if (dir.y > 0.02) {
    vec2 cuv = (dir.xz / (dir.y + 0.24)) * 0.68 + vec2(uTime * 0.008, uTime * 0.002);
    float n1 = shFbm(cuv);
    float nTop = shFbm(cuv + vec2(0.08, 0.14));
    float mask = smoothstep(0.04, 0.22, dir.y) * (1.0 - smoothstep(0.75, 0.98, dir.y));
    float cover = smoothstep(mix(0.49, 0.34, rain), mix(0.66, 0.52, rain), n1) * mask;
    float lit = smoothstep(0.42, 0.62, n1 - nTop + 0.52);
    vec3 cLit = mix(vec3(1.0, 0.99, 0.95), vec3(0.38, 0.46, 0.62), uNight);
    vec3 cShd = mix(vec3(0.61, 0.73, 0.84), vec3(0.15, 0.21, 0.35), uNight);
    cLit = mix(cLit, vec3(1.0, 0.86, 0.68), uTwilight * 0.70);
    cShd = mix(cShd, vec3(0.62, 0.50, 0.64), uTwilight * 0.55);
    cLit = mix(cLit, mix(vec3(0.72, 0.77, 0.82), vec3(0.24, 0.28, 0.36), uNight), rain * 0.65);
    col = mix(col, mix(cShd, cLit, smoothstep(0.30, 0.72, lit)), cover * mix(0.88, 0.60, uNight));
  }

  if (uNight > 0.32 && dir.y > 0.12) {
    vec2 g = floor(dir.xz / max(0.15, dir.y) * 90.0);
    float rnd = shHash(g);
    if (rnd > 0.994) {
      float tw = 0.55 + 0.45 * sin(uTime * 2.1 + rnd * 91.0);
      col += vec3(0.96, 0.97, 1.0) * smoothstep(0.32, 0.82, uNight) * tw * 0.85;
    }
  }

  fragColor = vec4(col, 1.0);
}`;

const WATER_VS = `precision highp float;
precision highp int;
uniform float uTime;
out vec2 vXZ;
out vec3 vPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float w = sin(wp.x * 0.35 + uTime * 1.15) * 0.045 + cos(wp.z * 0.31 - uTime * 0.92) * 0.035;
  wp.y += w;
  vXZ = wp.xz;
  vPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const WATER_FS = `precision highp float;
precision highp int;
in vec2 vXZ;
in vec3 vPos;
uniform sampler2D uHeightTex;
uniform float uMapHalf;
uniform float uNight;
uniform float uTwilight;
uniform float uTime;
uniform float uWeather;
uniform vec3 uCamPos;
uniform vec3 uSunDir;
out vec4 fragColor;

float wtNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
  float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  vec2 uv = clamp((vXZ + uMapHalf) / (uMapHalf * 2.0), 0.0, 1.0);
  float hNorm = texture(uHeightTex, uv).r; // encoded: (h + 2.0) / 6.0 => sea level h=0.05 ~ 0.34
  float h = hNorm * 6.0 - 2.0;
  // Also factor in distant misty islet around (-30, -44)
  float dIslet = length(vXZ - vec2(-30.0, -44.0));
  float isletH = 1.6 - (dIslet / 10.5) * 1.65;
  float effH = max(h, isletH);
  if (effH > 0.14) discard;

  float shallow = smoothstep(-0.95, 0.06, effH);
  vec3 deepCol = mix(vec3(0.078, 0.365, 0.568), vec3(0.04, 0.11, 0.24), uNight);
  vec3 reefCol = mix(vec3(0.220, 0.804, 0.725), vec3(0.09, 0.28, 0.38), uNight);
  deepCol = mix(deepCol, vec3(0.28, 0.34, 0.48), uTwilight * 0.38);
  vec3 col = mix(deepCol, reefCol, pow(shallow, 0.82));

  if (effH > -0.8) {
    float c1 = wtNoise(vXZ * 0.55 + vec2(uTime * 0.28, -uTime * 0.20));
    float c2 = wtNoise(vXZ * 0.78 - vec2(uTime * 0.22, uTime * 0.26));
    float caust = smoothstep(0.60, 0.86, 1.0 - abs(c1 - c2) * 2.2);
    col += mix(vec3(0.32, 0.62, 0.58), vec3(0.10, 0.22, 0.30), uNight) * caust * shallow * 0.36;
  }

  float nx = cos(vXZ.x * 0.78 + uTime * 1.4 + vXZ.y * 0.32) * 0.10;
  float nz = sin(vXZ.y * 0.82 - uTime * 1.25 + vXZ.x * 0.28) * 0.10;
  vec3 N = normalize(vec3(nx, 1.0, nz));
  vec3 V = normalize(uCamPos - vPos);
  vec3 H = normalize(normalize(uSunDir) + V);
  float spec = pow(max(dot(N, H), 0.0), 34.0);
  float glint = step(0.82, spec) * 0.55 + smoothstep(0.45, 0.85, spec) * 0.20;
  vec3 sunTint = mix(vec3(1.0, 0.96, 0.82), vec3(0.76, 0.86, 1.0), uNight);
  sunTint = mix(sunTint, vec3(1.0, 0.78, 0.52), uTwilight * 0.65);
  col += sunTint * glint * (1.0 - smoothstep(1.5, 2.3, uWeather) * 0.65);

  float r1 = smoothstep(-0.18, -0.02, effH) * (1.0 - smoothstep(0.06, 0.14, effH));
  float waveBand = sin(effH * 18.0 - uTime * 2.4 + vXZ.x * 0.36 + vXZ.y * 0.30);
  float r2 = smoothstep(-0.55, -0.14, effH) * smoothstep(0.42, 0.78, waveBand) * 0.68;
  float foam = clamp(r1 * 0.92 + r2, 0.0, 1.0);
  vec3 foamCol = mix(vec3(0.98, 0.99, 0.96), vec3(0.58, 0.68, 0.78), uNight);
  col = mix(col, foamCol, foam * 0.84);

  float d = length(vPos - uCamPos);
  float edgeDist = length(vXZ);
  float rimFade = smoothstep(85.0, 260.0, edgeDist);
  float fogAmt = max(clamp((d - 65.0) / 180.0, 0.0, 0.92), rimFade * 0.96);
  vec3 fogCol = mix(vec3(0.78, 0.92, 0.94), vec3(0.09, 0.17, 0.30), uNight);
  fogCol = mix(fogCol, vec3(0.96, 0.74, 0.52), uTwilight * 0.55);
  if (uWeather > 1.8) fogCol = mix(fogCol, mix(vec3(0.58, 0.68, 0.74), vec3(0.18, 0.23, 0.30), uNight), 0.45);
  col = mix(col, fogCol, fogAmt);

  // Opaque deep ocean hides terrain skirt edge cleanly; outer skirt fades smoothly to sky horizon
  float alpha = mix(1.0, 0.72, shallow) * (1.0 - rimFade);
  fragColor = vec4(col, alpha);
}`;

const MAP_HALF = 22.0;
const GRID_N = 64;

export class EngawaRenderer3D {
  constructor(glCanvas, hudCanvas) {
    this.glCanvas = glCanvas;
    this.hudCanvas = hudCanvas;
    this.hudCtx = hudCanvas.getContext('2d');
    this.atelier = new EngawaSpriteAtelier();

    this.renderer = new THREE.WebGLRenderer({
      canvas: glCanvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0xc8ebe9, 0.0082);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.3, 950);
    this.viewMode = 'garden'; // 'garden' | 'intimate'
    this.target = new THREE.Vector3(-0.2, 1.55, -0.3);
    this.desiredTarget = this.target.clone();
    this.yaw = -0.22;
    this.pitch = 0.24;
    this.desiredPitch = 0.24;
    this.distance = 13.8;
    this.desiredDistance = 13.8;

    this.paperTex = this.atelier.makeWatercolorPaperTexture();
    this.shadowDiscTex = this.atelier.makeShadowDiscTexture();
    this.flameTex = this.atelier.makeFlameTexture();
    this.smokeTex = this.atelier.makeSmokeTexture();
    this.seabirdTex = this.atelier.makeSeabirdTexture();
    this.floraTexBySeason = new Map();
    this.activeFloraSeason = 0;

    this.bubbles = [];
    this.silenceCue = null;
    this.ripples = [];
    this.motes = Array.from({ length: 28 }, () => ({
      x: Math.random(), y: Math.random(), sp: 0.01 + Math.random() * 0.02, ph: Math.random() * 6.28, sz: 1.5 + Math.random() * 2.1,
    }));
    this.rainSeeds = Array.from({ length: 64 }, (_, i) => ({
      x: Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1,
      y: Math.abs(Math.sin((i + 17) * 78.233) * 19731.123) % 1,
      spd: 0.8 + (i % 5) * 0.12,
      len: 0.72 + (i % 4) * 0.22,
    }));

    this._initLightingAndSky();
    this._initTerrainAndOcean();
    this._initDioramaProps();
    this._initFlora();
    this._initResidentsAndBirds();
    this.resize();
  }

  _applyDomeNormals(geo) {
    geo.computeBoundingBox();
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const yMid = (geo.boundingBox.min.y + geo.boundingBox.max.y) * 0.5;
    const tLen = Math.hypot(0.95, 0.31);
    const bLen = Math.hypot(0.78, 0.62);
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) > yMid) norm.setXYZ(i, 0, 0.95 / tLen, 0.31 / tLen);
      else norm.setXYZ(i, 0, 0.78 / bLen, 0.62 / bLen);
    }
    norm.needsUpdate = true;
    return geo;
  }

  _makeCrossedVerticalGeo(w, h, yBase = 0) {
    // 4 FrontSide quads (2 crossed planes duplicated back-to-back) prevent flipped dome normals
    const base = new THREE.PlaneGeometry(w, h);
    base.translate(0, yBase + h * 0.5, 0);
    const quads = [
      base,
      base.clone().rotateY(Math.PI),
      base.clone().rotateY(Math.PI * 0.5),
      base.clone().rotateY(Math.PI * 1.5),
    ];
    for (const q of quads) this._applyDomeNormals(q);
    const vCount = base.attributes.position.count;
    const pos = new Float32Array(vCount * 3 * quads.length);
    const norm = new Float32Array(vCount * 3 * quads.length);
    const uv = new Float32Array(vCount * 2 * quads.length);
    const iLen = base.index.array.length;
    const idx = new Uint16Array(iLen * quads.length);
    for (let k = 0; k < quads.length; k++) {
      const q = quads[k];
      pos.set(q.attributes.position.array, k * vCount * 3);
      norm.set(q.attributes.normal.array, k * vCount * 3);
      uv.set(q.attributes.uv.array, k * vCount * 2);
      const qi = q.index.array;
      const vOff = k * vCount;
      for (let i = 0; i < iLen; i++) idx[k * iLen + i] = qi[i] + vOff;
      q.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    return geo;
  }

  _getSeasonFlora(season) {
    const s = [1, 2, 3, 4].includes(season) ? season : 1;
    if (this.floraTexBySeason.has(s)) return this.floraTexBySeason.get(s);
    const pack = {
      grass: this.atelier.makeGrassTuftTexture(s),
      oak: this.atelier.makeTreeTexture(0, s),
      pine: this.atelier.makeTreeTexture(1, s),
      fruit: this.atelier.makeTreeTexture(2, s),
      shrub: this.atelier.makeTreeTexture(3, s),
    };
    this.floraTexBySeason.set(s, pack);
    return pack;
  }

  _initLightingAndSky() {
    this.hemiLight = new THREE.HemisphereLight(0xe4f5fa, 0x6b8c66, 1.18);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d2, 1.85);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 90;
    this.sunLight.shadow.camera.left = -18;
    this.sunLight.shadow.camera.right = 18;
    this.sunLight.shadow.camera.top = 18;
    this.sunLight.shadow.camera.bottom = -18;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Warm campfire point light + cozy shoji lantern glow
    this.fireLight = new THREE.PointLight(0xff9c44, 0, 12, 1.5);
    this.scene.add(this.fireLight);
    this.shojiLight = new THREE.PointLight(0xffca7a, 0, 11, 1.6);
    this.shojiLight.position.set(COTTAGE_POS.x, COTTAGE_Y + 1.55, -3.55);
    this.scene.add(this.shojiLight);

    this.skyUniforms = {
      uNight: { value: 0 },
      uTwilight: { value: 0 },
      uWeather: { value: 0 },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.55, 0.65, 0.35).normalize() },
    };
    const skyMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: SKY_VS,
      fragmentShader: SKY_FS,
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(620, 32, 20), skyMat);
    this.scene.add(this.skyMesh);
  }

  _initTerrainAndOcean() {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(GRID_N * GRID_N * 3);
    const col = new Float32Array(GRID_N * GRID_N * 3);
    const uv = new Float32Array(GRID_N * GRID_N * 2);
    this.heightData = new Uint8Array(GRID_N * GRID_N);

    for (let j = 0; j < GRID_N; j++) {
      for (let i = 0; i < GRID_N; i++) {
        const idx = j * GRID_N + i;
        const x = -MAP_HALF + (i / (GRID_N - 1)) * (MAP_HALF * 2);
        const z = -MAP_HALF + (j / (GRID_N - 1)) * (MAP_HALF * 2);
        const h = terrainHeightAt(x, z);
        pos[idx * 3] = x;
        pos[idx * 3 + 1] = h;
        pos[idx * 3 + 2] = z;
        uv[idx * 2] = i / (GRID_N - 1);
        uv[idx * 2 + 1] = j / (GRID_N - 1);
        this.heightData[idx] = Math.max(0, Math.min(255, Math.round(((h + 2.0) / 6.0) * 255)));
      }
    }
    const indices = new Uint32Array((GRID_N - 1) * (GRID_N - 1) * 6);
    let ptr = 0;
    for (let j = 0; j < GRID_N - 1; j++) {
      for (let i = 0; i < GRID_N - 1; i++) {
        const i0 = j * GRID_N + i;
        indices[ptr++] = i0; indices[ptr++] = i0 + GRID_N; indices[ptr++] = i0 + 1;
        indices[ptr++] = i0 + 1; indices[ptr++] = i0 + GRID_N; indices[ptr++] = i0 + GRID_N + 1;
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.computeVertexNormals();
    this.terrainGeo = geo;

    this.terrainMesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
      vertexColors: true,
      map: this.paperTex,
    }));
    this.terrainMesh.receiveShadow = true;
    this.scene.add(this.terrainMesh);

    // Distant misty horizon islet behind cove (-30, -44)
    const isletGeo = new THREE.SphereGeometry(10.5, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
    isletGeo.scale(1.2, 0.42, 0.85);
    this.isletMesh = new THREE.Mesh(isletGeo, new THREE.MeshLambertMaterial({ color: 0x5c8b68 }));
    this.isletMesh.position.set(-30, -0.4, -44);
    this.scene.add(this.isletMesh);

    this.heightTex = new THREE.DataTexture(this.heightData, GRID_N, GRID_N, THREE.RedFormat, THREE.UnsignedByteType);
    this.heightTex.magFilter = THREE.LinearFilter;
    this.heightTex.minFilter = THREE.LinearFilter;
    this.heightTex.wrapS = THREE.ClampToEdgeWrapping;
    this.heightTex.wrapT = THREE.ClampToEdgeWrapping;
    this.heightTex.needsUpdate = true;

    // Seamless ocean plane
    const axis = [-320, -190, -110, -60, -28, -14, 0, 14, 28, 60, 110, 190, 320];
    const segs = axis.length - 1;
    const wPos = new Float32Array(segs * segs * 6 * 3);
    let wp = 0;
    for (let gz = 0; gz < segs; gz++) {
      for (let gx = 0; gx < segs; gx++) {
        const x0 = axis[gx], x1 = axis[gx + 1], z0 = axis[gz], z1 = axis[gz + 1];
        wPos[wp++] = x0; wPos[wp++] = 0.05; wPos[wp++] = z0;
        wPos[wp++] = x0; wPos[wp++] = 0.05; wPos[wp++] = z1;
        wPos[wp++] = x1; wPos[wp++] = 0.05; wPos[wp++] = z0;
        wPos[wp++] = x1; wPos[wp++] = 0.05; wPos[wp++] = z0;
        wPos[wp++] = x0; wPos[wp++] = 0.05; wPos[wp++] = z1;
        wPos[wp++] = x1; wPos[wp++] = 0.05; wPos[wp++] = z1;
      }
    }
    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
    this.waterUniforms = {
      uHeightTex: { value: this.heightTex },
      uMapHalf: { value: MAP_HALF },
      uNight: { value: 0 },
      uTwilight: { value: 0 },
      uTime: { value: 0 },
      uWeather: { value: 0 },
      uCamPos: { value: new THREE.Vector3() },
      uSunDir: { value: new THREE.Vector3(0.55, 0.65, 0.35).normalize() },
    };
    const wMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: WATER_VS,
      fragmentShader: WATER_FS,
      uniforms: this.waterUniforms,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    this.waterMesh = new THREE.Mesh(wGeo, wMat);
    this.scene.add(this.waterMesh);

    this.updateTerrainColors(1);
  }

  updateTerrainColors(season = 1) {
    const pos = this.terrainGeo.attributes.position.array;
    const col = this.terrainGeo.attributes.color.array;
    const tmp = new THREE.Color();
    const autumn = season === 3;
    const winter = season === 4;

    for (let j = 0; j < GRID_N; j++) {
      for (let i = 0; i < GRID_N; i++) {
        const idx = j * GRID_N + i;
        const x = pos[idx * 3];
        const h = pos[idx * 3 + 1];
        const z = pos[idx * 3 + 2];
        const grain = 0.94 + 0.10 * (Math.sin(x * 0.65 + z * 0.55) * 0.5 + 0.5);
        let r = 0.34, g = 0.68, b = 0.33;
        if (h < 0.04) {
          r = 0.24; g = 0.72; b = 0.66;
        } else if (h < 0.44) {
          const t = Math.max(0, (h - 0.04) / 0.40);
          r = 0.92 * (1 - t * 0.05); g = 0.85 * (1 - t * 0.05); b = 0.65 * (1 - t * 0.05);
        } else if (h < 0.82) {
          const t = (h - 0.44) / 0.38;
          r = 0.90 * (1 - t) + 0.39 * t;
          g = 0.82 * (1 - t) + 0.71 * t;
          b = 0.63 * (1 - t) + 0.36 * t;
        } else if (h > 2.2) {
          const t = Math.min(1, (h - 2.2) / 1.4);
          r = 0.36 * (1 - t) + 0.32 * t;
          g = 0.65 * (1 - t) + 0.58 * t;
          b = 0.35 * (1 - t) + 0.34 * t;
        } else {
          // Subtle sunlit pebble-earth path between engawa, tea table, and fire
          const dPath = Math.min(
            Math.hypot((x - 0.2) * 0.8, (z - 1.1) * 1.1),
            Math.hypot((x + 2.4) * 0.75, (z + 0.6) * 1.2)
          );
          if (dPath < 1.8) {
            const pt = Math.max(0, 1 - dPath / 1.8) * 0.42;
            r = 0.39 * (1 - pt) + 0.80 * pt;
            g = 0.71 * (1 - pt) + 0.74 * pt;
            b = 0.36 * (1 - pt) + 0.56 * pt;
          } else {
            r = 0.37; g = 0.69; b = 0.35;
          }
        }
        if (h >= 0.62) {
          if (autumn) { r += 0.14; g -= 0.05; b -= 0.05; }
          if (winter) { r = r * 0.74 + 0.18; g = g * 0.78 + 0.18; b = b * 0.82 + 0.20; }
        }
        tmp.setRGB(Math.min(1, r * grain), Math.min(1, g * grain), Math.min(1, b * grain));
        tmp.convertSRGBToLinear();
        col[idx * 3] = tmp.r;
        col[idx * 3 + 1] = tmp.g;
        col[idx * 3 + 2] = tmp.b;
      }
    }
    this.terrainGeo.attributes.color.needsUpdate = true;
    if (this.isletMesh) {
      this.isletMesh.material.color.setHex(autumn ? 0x9c8252 : winter ? 0x768980 : 0x5c8b68);
    }
  }

  _initDioramaProps() {
    const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
    const woodDark = new THREE.MeshLambertMaterial({ color: 0x6c4a32 });
    const woodWarm = new THREE.MeshLambertMaterial({ color: 0xa47449 });
    const woodLight = new THREE.MeshLambertMaterial({ color: 0xc29768 });
    const plasterMat = new THREE.MeshLambertMaterial({ color: 0xf4ead4 });
    const interiorMat = new THREE.MeshLambertMaterial({ color: 0xe6d8bc });
    const tatamiMat = new THREE.MeshLambertMaterial({ color: 0xc8bf86 });
    const heriMat = new THREE.MeshLambertMaterial({ color: 0x576953 });
    const ceilingMat = new THREE.MeshLambertMaterial({ color: 0x8e6b4a });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x56646e });
    const stoneMat = new THREE.MeshLambertMaterial({ color: 0x93988e });

    // 1. Seaside Engawa Cottage (-3.6, -3.5) with open-front recessed tatami room
    const cg = new THREE.Group();
    cg.position.set(COTTAGE_POS.x, COTTAGE_Y, COTTAGE_POS.z);

    // Stone foundation piers under veranda (extended down to anchor firmly on slope)
    for (const px of [-2.4, -0.8, 0.8, 2.4]) {
      const pier = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.78, 6), stoneMat));
      pier.position.set(px, 0.04, 1.38);
      cg.add(pier);
    }
    // Under-room stone/timber skirt anchored into coastal slope
    const skirt = sh(new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.80, 3.30), woodDark));
    skirt.position.set(0, -0.02, -0.82);
    cg.add(skirt);

    // Raised veranda deck (engawa) — top sits at y_local = 0.44 matching SPOTS.engawa_*
    const deck = sh(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.85), woodLight));
    deck.position.set(0, 0.37, 1.32);
    cg.add(deck);
    // Threshold rail separating veranda and tatami floor
    const threshold = sh(new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.04, 0.12), woodDark));
    threshold.position.set(0, 0.44, 0.78);
    cg.add(threshold);
    // Stepping stone in front of center veranda
    const stepStone = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.18, 7), stoneMat));
    stepStone.position.set(0.05, 0.08, 2.52);
    stepStone.scale.set(1.3, 1, 0.8);
    cg.add(stepStone);

    // Recessed tatami interior floor (top at y_local = 0.44)
    const tatamiFloor = sh(new THREE.Mesh(new THREE.BoxGeometry(5.25, 0.12, 3.25), tatamiMat));
    tatamiFloor.position.set(0, 0.38, -0.82);
    cg.add(tatamiFloor);
    for (const bx of [-1.75, -0.59, 0.59, 1.75]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 3.22), heriMat);
      strip.position.set(bx, 0.442, -0.82);
      cg.add(strip);
    }
    const crossStrip = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.012, 0.06), heriMat);
    crossStrip.position.set(0, 0.442, -0.82);
    cg.add(crossStrip);

    // Recessed room walls (back, left, right, front cheeks, front header, ceiling)
    const backWall = sh(new THREE.Mesh(new THREE.BoxGeometry(5.55, 2.35, 0.16), interiorMat));
    backWall.position.set(0, 1.56, -2.42);
    cg.add(backWall);
    const leftWall = sh(new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 3.30), plasterMat));
    leftWall.position.set(-2.68, 1.56, -0.82);
    cg.add(leftWall);
    const rightWall = sh(new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 3.30), plasterMat));
    rightWall.position.set(2.68, 1.56, -0.82);
    cg.add(rightWall);
    for (const cx of [-2.42, 2.42]) {
      const cheek = sh(new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.35, 0.16), plasterMat));
      cheek.position.set(cx, 1.56, 0.78);
      cg.add(cheek);
    }
    const header = sh(new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.68, 0.16), plasterMat));
    header.position.set(0, 2.39, 0.78);
    cg.add(header);
    const ceiling = sh(new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 3.2), ceilingMat));
    ceiling.position.set(0, 2.62, -0.82);
    cg.add(ceiling);

    // Two open sliding shoji doors framing the wide doorway (x_local in [-1.62, +1.62] completely open)
    this.shojiMat = new THREE.MeshBasicMaterial({ color: 0xf4ebd2, transparent: true, opacity: 0.90 });
    for (const dx of [-2.10, 2.10]) {
      const door = new THREE.Group();
      door.position.set(dx, 1.26, 0.74);
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.56), this.shojiMat);
      door.add(panel);
      for (const fx of [-0.46, 0, 0.46]) {
        const vb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.58, 0.04), woodDark);
        vb.position.set(fx, 0, 0.01);
        door.add(vb);
      }
      for (let j = 0; j < 4; j++) {
        const hb = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.036, 0.04), woodDark);
        hb.position.set(0, -0.64 + j * 0.43, 0.01);
        door.add(hb);
      }
      cg.add(door);
    }

    // Cozy indoor andon paper lamp (back-right corner)
    const andonGroup = new THREE.Group();
    andonGroup.position.set(1.98, 0.44, -1.78);
    const aBase = sh(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.28), woodDark));
    aBase.position.y = 0.03;
    andonGroup.add(aBase);
    this.andonMat = new THREE.MeshBasicMaterial({ color: 0xffdf99 });
    const aCore = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.36, 0.20), this.andonMat);
    aCore.position.y = 0.26;
    andonGroup.add(aCore);
    for (const [px, pz] of [[-0.11, -0.11], [0.11, -0.11], [-0.11, 0.11], [0.11, 0.11]]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.46, 0.025), woodDark);
      st.position.set(px, 0.24, pz);
      andonGroup.add(st);
    }
    cg.add(andonGroup);

    // Stacked daytime futon pile tucked neatly in back-left corner (visible when nobody sleeps)
    this.foldedFutonGroup = new THREE.Group();
    this.foldedFutonGroup.position.set(-1.92, 0.44, -1.75);
    const shikiFoldMat = new THREE.MeshLambertMaterial({ color: 0xf6efe0 });
    const quiltColors = [0x6f8fa6, 0xc9836a, 0x7d9b76];
    for (let k = 0; k < 3; k++) {
      const fold = sh(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.62), k === 0 ? shikiFoldMat : new THREE.MeshLambertMaterial({ color: quiltColors[k - 1] })));
      fold.position.set(0, 0.07 + k * 0.145, 0);
      fold.rotation.y = (k - 1) * 0.06;
      this.foldedFutonGroup.add(fold);
    }
    cg.add(this.foldedFutonGroup);

    // 3 laid-out nighttime futons matching SPOTS.bed_0/1/2 (x_local = -1.18, 0.0, +1.18)
    const bedXS = [-1.18, 0.0, 1.18];
    const pillowMat = new THREE.MeshLambertMaterial({ color: 0xfbf4e4 });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0xfbf6ea });
    this.bedFutons = bedXS.map((bx, i) => {
      const fg = new THREE.Group();
      fg.position.set(bx, 0, -0.58);
      fg.visible = false;
      const mattress = sh(new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.08, 1.48), shikiFoldMat));
      mattress.position.set(0, 0.48, 0);
      fg.add(mattress);
      const pillow = sh(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.24), pillowMat));
      pillow.position.set(0, 0.55, -0.48);
      fg.add(pillow);
      const blanket = sh(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.13, 0.80), new THREE.MeshLambertMaterial({ color: quiltColors[i] })));
      blanket.position.set(0, 0.58, 0.30);
      fg.add(blanket);
      const cuff = sh(new THREE.Mesh(new THREE.BoxGeometry(0.93, 0.136, 0.14), trimMat));
      cuff.position.set(0, 0.585, -0.05);
      fg.add(cuff);
      cg.add(fg);
      return fg;
    });

    // Veranda wooden corner posts supporting overhanging eaves
    for (const px of [-2.55, 2.55]) {
      const post = sh(new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.15, 0.14), woodDark));
      post.position.set(px, 1.52, 2.08);
      cg.add(post);
    }
    const eaveBeam = sh(new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.14, 0.16), woodDark));
    eaveBeam.position.set(0, 2.58, 2.08);
    cg.add(eaveBeam);

    // Warm pitched cedar-slate gabled roof covering the whole engawa
    const roofFront = sh(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 3.6), roofMat));
    roofFront.position.set(0, 3.05, 0.65);
    roofFront.rotation.x = 0.28;
    cg.add(roofFront);
    const roofBack = sh(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 3.2), roofMat));
    roofBack.position.set(0, 3.12, -2.15);
    roofBack.rotation.x = -0.32;
    cg.add(roofBack);
    const ridge = sh(new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.22, 0.24), woodDark));
    ridge.position.set(0, 3.60, -0.78);
    cg.add(ridge);

    // Decorative stepping wooden lantern pillar near left post (world -6.50, -1.00)
    const lPost = sh(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), woodDark));
    lPost.position.set(-2.9, 0.36, 2.5);
    cg.add(lPost);
    this.lanternMat = new THREE.MeshBasicMaterial({ color: 0xfde29e });
    const lBulb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.24), this.lanternMat);
    lBulb.position.set(-2.9, 0.84, 2.5);
    cg.add(lBulb);

    // Hanging Glass Wind Chime (furin) at veranda right eave
    this.chimePivot = new THREE.Group();
    this.chimePivot.position.set(2.15, 2.48, 2.08);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 4), new THREE.MeshBasicMaterial({ color: 0x3b2c25 }));
    cord.position.y = -0.14;
    this.chimePivot.add(cord);
    const glassBell = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.75),
      new THREE.MeshBasicMaterial({ color: 0xc8f0f6, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    glassBell.position.y = -0.32;
    this.chimePivot.add(glassBell);
    this.tanzaku = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.38),
      new THREE.MeshBasicMaterial({ color: 0xf47a74, side: THREE.DoubleSide })
    );
    this.tanzaku.position.y = -0.62;
    this.chimePivot.add(this.tanzaku);
    cg.add(this.chimePivot);

    this.scene.add(cg);

    // 2. Round Garden Tea Table (0.2, 1.1) + 3 low stools aligned to SPOTS.table_0/1/2 (top = TABLE_Y + 0.22)
    const tg = new THREE.Group();
    tg.position.set(TABLE_POS.x, TABLE_Y, TABLE_POS.z);
    const tableTop = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.80, 0.10, 20), woodWarm));
    tableTop.position.y = 0.44;
    tg.add(tableTop);
    for (const [lx, lz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) {
      const leg = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.44, 6), woodDark));
      leg.position.set(lx, 0.22, lz);
      tg.add(leg);
    }
    for (const [sx, sz] of [[-1.42, 0.12], [0.0, -1.42], [1.42, 0.12]]) {
      const seat = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.08, 12), woodLight));
      seat.position.set(sx, 0.18, sz);
      tg.add(seat);
      const stump = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.18, 7), woodDark));
      stump.position.set(sx, 0.09, sz);
      tg.add(stump);
    }

    // Tea set group (visible when teaTimer > 0)
    this.teaGroup = new THREE.Group();
    this.teaGroup.visible = false;
    const potMat = new THREE.MeshLambertMaterial({ color: 0x6f4b3a });
    const pot = sh(new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), potMat));
    pot.scale.set(1.0, 0.78, 1.0);
    pot.position.set(-0.08, 0.58, -0.05);
    this.teaGroup.add(pot);
    const cupMat = new THREE.MeshLambertMaterial({ color: 0xf4ebd9 });
    for (const [cx, cz] of [[-0.36, 0.14], [0.22, -0.26], [0.28, 0.22]]) {
      const cup = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.10, 10), cupMat));
      cup.position.set(cx, 0.54, cz);
      this.teaGroup.add(cup);
    }
    this.teaSteam = [];
    for (let s = 0; s < 3; s++) {
      const st = new THREE.Mesh(
        new THREE.PlaneGeometry(0.28, 0.28),
        new THREE.MeshBasicMaterial({ map: this.smokeTex, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide })
      );
      this.teaGroup.add(st);
      this.teaSteam.push(st);
    }
    tg.add(this.teaGroup);

    // Folded paper memo + pebble paperweight (visible when memoTimer > 0)
    this.memoGroup = new THREE.Group();
    this.memoGroup.visible = false;
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.24),
      new THREE.MeshLambertMaterial({ color: 0xfff8e6, side: THREE.DoubleSide })
    );
    paper.rotation.x = -Math.PI * 0.5;
    paper.rotation.z = 0.18;
    paper.position.set(0.18, 0.505, 0.34);
    this.memoGroup.add(paper);
    const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), stoneMat);
    pebble.scale.set(1.2, 0.65, 1.0);
    pebble.position.set(0.22, 0.525, 0.28);
    this.memoGroup.add(pebble);
    tg.add(this.memoGroup);

    this.scene.add(tg);

    // 3. Stone Campfire Ring (4.4, 1.6)
    const fg = new THREE.Group();
    const fy = terrainHeightAt(FIRE_POS.x, FIRE_POS.z);
    fg.position.set(FIRE_POS.x, fy, FIRE_POS.z);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const stone = sh(new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), stoneMat));
      stone.position.set(Math.cos(a) * 0.42, 0.08, Math.sin(a) * 0.42);
      stone.scale.set(1.15, 0.62, 1.0);
      fg.add(stone);
    }
    for (let i = 0; i < 3; i++) {
      const log = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.68, 6), woodDark));
      log.position.set(0, 0.12, 0);
      log.rotation.z = Math.PI * 0.44;
      log.rotation.y = (i / 3) * Math.PI;
      fg.add(log);
    }
    this.flameMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 1.15),
      new THREE.MeshBasicMaterial({ map: this.flameTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    this.flameMesh.position.y = 0.56;
    fg.add(this.flameMesh);
    this.fireSmokes = [];
    for (let s = 0; s < 3; s++) {
      const sm = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.62),
        new THREE.MeshBasicMaterial({ map: this.smokeTex, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })
      );
      fg.add(sm);
      this.fireSmokes.push(sm);
    }
    this.scene.add(fg);

    // 4. Seaside Wooden Bench (-3.35, 4.25, top = BENCH_Y + 0.36 matching SPOTS.bench_0/1)
    const bg = new THREE.Group();
    bg.position.set(BENCH_POS.x, BENCH_Y, BENCH_POS.z);
    bg.rotation.y = BENCH_POS.rotY;
    const bSeat = sh(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.58), woodWarm));
    bSeat.position.y = 0.30;
    bg.add(bSeat);
    for (const bx of [-0.78, 0.78]) {
      const bl = sh(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.30, 0.48), woodDark));
      bl.position.set(bx, 0.15, 0);
      bg.add(bl);
    }
    this.scene.add(bg);
  }

  _makeAlphaInstanced(geo, map, count, castShadow = true, side = THREE.DoubleSide) {
    const mat = new THREE.MeshLambertMaterial({ map, alphaTest: 0.42, side });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    if (castShadow) {
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map,
        alphaTest: 0.42,
        side,
      });
    }
    return mesh;
  }

  _initFlora() {
    this.floraGroup = new THREE.Group();
    this.scene.add(this.floraGroup);

    const pack = this._getSeasonFlora(1);
    this.activeFloraSeason = 1;

    const treeGeo = this._applyDomeNormals(new THREE.PlaneGeometry(2.6, 2.8).translate(0, 1.34, 0));
    const shrubGeo = this._applyDomeNormals(new THREE.PlaneGeometry(1.18, 1.02).translate(0, 0.46, 0));
    const tuftGeo = this._makeCrossedVerticalGeo(0.84, 0.50, -0.03);

    this.oakMesh = this._makeAlphaInstanced(treeGeo, pack.oak, 40, true);
    this.pineMesh = this._makeAlphaInstanced(treeGeo, pack.pine, 40, true);
    this.fruitMesh = this._makeAlphaInstanced(treeGeo, pack.fruit, 20, true);
    this.shrubMesh = this._makeAlphaInstanced(shrubGeo, pack.shrub, 40, true);
    this.grassMesh = this._makeAlphaInstanced(tuftGeo, pack.grass, 240, false, THREE.FrontSide);

    // Carefully composed seaside framing: trees frame back ridge & outer flanks, synced to YARD_OBSTACLES
    this.floraBillboards = {
      oak: [
        [-8.2, -5.8, 1.15], [-4.8, -8.2, 1.30], [0.8, -8.4, 1.25], [6.4, -6.5, 1.22],
        [8.6, -2.5, 1.08], [-9.2, -1.2, 1.04], [-34.0, -43.5, 1.55], [-26.0, -45.0, 1.45],
      ].map(([x, z, sc]) => ({ x, y: z < -20 ? 1.2 : terrainHeightAt(x, z) - 0.08, z, sx: sc * 1.1, sy: sc, sz: sc })),
      pine: [
        [-7.2, -8.0, 1.28], [-2.2, -9.2, 1.36], [3.6, -8.6, 1.32], [7.8, -5.2, 1.20],
        [9.4, -4.8, 1.14], [-10.0, -3.8, 1.12], [-30.0, -46.0, 1.70], [-28.0, -42.5, 1.50],
      ].map(([x, z, sc]) => ({ x, y: z < -20 ? 1.2 : terrainHeightAt(x, z) - 0.08, z, sx: sc * 0.92, sy: sc * 1.18, sz: sc * 0.92 })),
      fruit: [
        [2.6, -5.2, 1.02], [6.2, -1.8, 0.96], [-8.4, 1.8, 0.95],
      ].map(([x, z, sc]) => ({ x, y: terrainHeightAt(x, z) - 0.06, z, sx: sc * 0.96, sy: sc * 0.94, sz: sc * 0.96 })),
      shrub: [
        [4.4, -3.5, 0.95], [5.6, -2.7, 0.85], [3.0, -4.4, 0.82], [6.5, -0.8, 0.88],
        [-7.3, -0.4, 0.92], [-7.0, -2.8, 0.86], [-0.2, -5.6, 0.90], [1.6, -5.3, 0.82],
        [-5.5, 3.6, 0.84], [6.6, 2.9, 0.80],
      ].map(([x, z, sc]) => ({ x, y: terrainHeightAt(x, z) - 0.04, z, sx: sc, sy: sc * 0.92, sz: sc })),
    };

    const dummy = new THREE.Object3D();
    let gi = 0;
    for (let k = 0; k < 220 && gi < 240; k++) {
      const a = k * 2.39996;
      const r = 1.6 + Math.sqrt(k / 220) * 9.8;
      const gx = Math.cos(a) * r;
      const gz = Math.sin(a) * r * 0.85 - 1.2;
      const gh = terrainHeightAt(gx, gz);
      if (gh < 0.72) continue;
      // Keep cottage footprint, tea table, campfire & bench clean
      if (gx > -6.8 && gx < -0.5 && gz > -6.1 && gz < -0.9) continue;
      if (Math.hypot(gx - TABLE_POS.x, gz - TABLE_POS.z) < 1.35) continue;
      if (Math.hypot(gx - FIRE_POS.x, gz - FIRE_POS.z) < 1.25) continue;
      if (Math.hypot(gx + 3.35, gz - 4.25) < 1.35) continue;
      const sc = 0.72 + ((k * 37) % 11) * 0.045;
      dummy.position.set(gx, gh - 0.03, gz);
      dummy.rotation.set(0, k * 0.7, 0);
      dummy.scale.set(sc, sc * 0.95, sc);
      dummy.updateMatrix();
      this.grassMesh.setMatrixAt(gi++, dummy.matrix);
    }
    this.grassMesh.count = gi;
    this.grassMesh.instanceMatrix.needsUpdate = true;

    this.floraGroup.add(this.oakMesh, this.pineMesh, this.fruitMesh, this.shrubMesh, this.grassMesh);
    this.dummy = dummy;
    this.lastFloraYaw = Number.NaN;
    this._orientFloraBillboards(this.yaw);
  }

  _applySeasonFlora(season) {
    const s = [1, 2, 3, 4].includes(season) ? season : 1;
    if (this.activeFloraSeason === s) return;
    this.activeFloraSeason = s;
    const pack = this._getSeasonFlora(s);
    const pairs = [
      [this.oakMesh, pack.oak],
      [this.pineMesh, pack.pine],
      [this.fruitMesh, pack.fruit],
      [this.shrubMesh, pack.shrub],
      [this.grassMesh, pack.grass],
    ];
    for (const [m, tex] of pairs) {
      m.material.map = tex;
      m.material.needsUpdate = true;
      if (m.customDepthMaterial) {
        m.customDepthMaterial.map = tex;
        m.customDepthMaterial.needsUpdate = true;
      }
    }
    this.updateTerrainColors(s);
  }

  _orientFloraBillboards(yaw) {
    if (Math.abs(yaw - this.lastFloraYaw) < 0.012) return;
    this.lastFloraYaw = yaw;
    const d = this.dummy;
    const groups = [
      [this.oakMesh, this.floraBillboards.oak],
      [this.pineMesh, this.floraBillboards.pine],
      [this.fruitMesh, this.floraBillboards.fruit],
      [this.shrubMesh, this.floraBillboards.shrub],
    ];
    for (const [mesh, list] of groups) {
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        d.position.set(it.x, it.y, it.z);
        d.rotation.set(0, yaw, 0);
        d.scale.set(it.sx, it.sy, it.sz);
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
      }
      mesh.count = list.length;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  _initResidentsAndBirds() {
    this.agentGeoR = this._applyDomeNormals(new THREE.PlaneGeometry(1.46, 1.46).translate(0, 0.68, 0));
    this.agentGeoL = this.agentGeoR.clone();
    const uvs = this.agentGeoL.attributes.uv;
    for (let i = 0; i < uvs.count; i++) uvs.setX(i, 1.0 - uvs.getX(i));
    uvs.needsUpdate = true;
    this._applyDomeNormals(this.agentGeoL);

    const shadowGeo = new THREE.PlaneGeometry(0.92, 0.92);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const shadowMat = new THREE.MeshBasicMaterial({ map: this.shadowDiscTex, transparent: true, depthWrite: false, opacity: 0.85 });

    const haloGeo = new THREE.RingGeometry(0.46, 0.62, 28);
    haloGeo.rotateX(-Math.PI * 0.5);
    this.speakerHalo = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({ color: 0xf7dca0, transparent: true, opacity: 0.58, depthWrite: false })
    );
    this.speakerHalo.visible = false;
    this.scene.add(this.speakerHalo);

    this.residentNodes = [0, 1, 2].map(() => {
      const mat = new THREE.MeshLambertMaterial({ alphaTest: 0.44, side: THREE.DoubleSide });
      const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.44, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(this.agentGeoR, mat);
      mesh.castShadow = true;
      mesh.customDepthMaterial = depthMat;
      const sh = new THREE.Mesh(shadowGeo, shadowMat);
      this.scene.add(mesh, sh);
      return { mesh, mat, depthMat, shadow: sh };
    });

    this.birds = [0, 1, 2].map((i) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.15),
        new THREE.MeshBasicMaterial({ map: this.seabirdTex, alphaTest: 0.40, side: THREE.DoubleSide })
      );
      this.scene.add(m);
      return { mesh: m, phase: i * 2.1, r: 12 + i * 4.5, h: 6.2 + i * 1.1, spd: 0.14 + i * 0.03 };
    });
  }

  setViewMode(mode) {
    this.viewMode = mode === 'intimate' ? 'intimate' : 'garden';
    if (this.viewMode === 'garden') {
      this.desiredTarget.set(-0.2, 1.55, -0.3);
      this.desiredDistance = 13.8;
      this.desiredPitch = 0.24;
    } else {
      this.desiredDistance = 9.4;
      this.desiredPitch = 0.20;
    }
  }

  addRipple(x, z, color = '#f7df9d') {
    this.ripples.push({ x, z, color, age: 0, maxAge: 2.2 });
  }

  showBubble(speakerIdx, speakerName, text, ttl = 4.6, style = null) {
    // Keep at most 2 moments (active + softly fading previous) guaranteed non-overlapping
    const prev = this.bubbles.length > 0 ? this.bubbles[this.bubbles.length - 1] : null;
    this.bubbles = [];
    this.silenceCue = null;
    if (prev && prev.speakerIdx !== speakerIdx && prev.age < 3.4) {
      this.bubbles.push({ ...prev, isPrev: true, age: Math.max(prev.age, 0.3), ttl: Math.min(prev.ttl, prev.age + 2.8) });
    }
    this.bubbles.push({
      speakerIdx,
      speakerName,
      text,
      age: 0,
      ttl,
      isPrev: false,
      whisper: Boolean(style && style.whisper),
      emotion: (style && style.emotion) || 'calm',
    });
  }

  showSilenceCue(durationSec = 3.2, relation = null) {
    const pair = relation && Array.isArray(relation.riftPair) && relation.riftPair.length === 2
      ? relation.riftPair.slice(0, 2)
      : [0, 1];
    this.silenceCue = {
      age: 0,
      ttl: Math.max(1.5, Number(durationSec) || 3.2),
      pair,
      stage: (relation && relation.stage) || 'calm',
    };
  }

  projectToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz).project(this.camera);
    if (v.z < -1 || v.z > 1) return null;
    const w = this.glCanvas.clientWidth || window.innerWidth;
    const h = this.glCanvas.clientHeight || window.innerHeight;
    return [(v.x * 0.5 + 0.5) * w, (0.5 - v.y * 0.5) * h];
  }

  resize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.hudCanvas.width = Math.floor(w * dpr);
    this.hudCanvas.height = Math.floor(h * dpr);
    this.hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(snap, timeSec, dtSec) {
    this._applySeasonFlora(snap.season);

    const night = snap.night || 0;
    const twilight = snap.twilight || 0;
    const weather = snap.weather || 0;
    const hr = (snap.daySeconds / 3600) % 24;

    // Intimate view gently glides toward active speaker
    if (this.viewMode === 'intimate') {
      const sp = snap.residents.find((r) => r.speaking) || snap.residents[1];
      if (sp) this.desiredTarget.set(sp.x, sp.y + 0.95, sp.z);
    }
    const ease = Math.min(1, dtSec * 3.8);
    this.target.lerp(this.desiredTarget, ease);
    this.distance += (this.desiredDistance - this.distance) * ease;
    this.pitch += (this.desiredPitch - this.pitch) * ease;

    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * cp * this.distance,
      this.target.y + sp * this.distance,
      this.target.z + Math.cos(this.yaw) * cp * this.distance
    );
    this.camera.lookAt(this.target);
    this._orientFloraBillboards(this.yaw);

    // Sun & Atmosphere
    const sunAng = ((hr - 6.0) / 12.0) * Math.PI;
    const sunDir = new THREE.Vector3(Math.cos(sunAng) * 0.72, Math.max(0.24, Math.sin(sunAng) * 0.85), 0.42).normalize();
    if (night > 0.6) sunDir.set(0.45, 0.75, -0.35).normalize();

    this.skyUniforms.uNight.value = night;
    this.skyUniforms.uTwilight.value = twilight;
    this.skyUniforms.uWeather.value = weather;
    this.skyUniforms.uTime.value = timeSec;
    this.skyUniforms.uSunDir.value.copy(sunDir);

    this.waterUniforms.uNight.value = night;
    this.waterUniforms.uTwilight.value = twilight;
    this.waterUniforms.uWeather.value = weather;
    this.waterUniforms.uTime.value = timeSec;
    this.waterUniforms.uSunDir.value.copy(sunDir);
    this.waterUniforms.uCamPos.value.copy(this.camera.position);

    const rainDim = weather === 2 ? 0.68 : weather === 1 ? 0.88 : 1.0;
    this.sunLight.position.copy(this.target).addScaledVector(sunDir, 38);
    this.sunLight.target.position.copy(this.target);
    this.sunLight.intensity = (night > 0.6 ? 0.58 : 1.85 - twilight * 0.35) * rainDim;
    this.sunLight.color.setRGB(
      night > 0.6 ? 0.60 : 1.0,
      night > 0.6 ? 0.72 : 0.94 - twilight * 0.22,
      night > 0.6 ? 0.96 : 0.82 - twilight * 0.34
    );
    this.hemiLight.intensity = (night > 0.6 ? 0.48 : 1.18) * (weather === 2 ? 0.82 : 1.0);
    this.fog.color.setRGB(
      night > 0.6 ? 0.08 : 0.78 + twilight * 0.16,
      night > 0.6 ? 0.15 : 0.91 - twilight * 0.18,
      night > 0.6 ? 0.26 : 0.92 - twilight * 0.32
    );
    this.fog.density = weather === 2 ? 0.0115 : 0.0076;
    this.skyMesh.position.copy(this.camera.position);

    // Shoji warm lamp glow, andon interior light & lantern at dusk/night
    const lamp = Math.min(1, night * 1.1 + twilight * 0.55);
    this.shojiMat.color.setRGB(0.96 - (1 - lamp) * 0.02, 0.92 - lamp * 0.10, 0.82 - lamp * 0.32);
    this.lanternMat.color.setRGB(1.0, 0.84 - (1 - lamp) * 0.04, 0.44 + (1 - lamp) * 0.28);
    if (this.andonMat) {
      this.andonMat.color.setRGB(1.0, 0.88 - lamp * 0.08, 0.58 - lamp * 0.20);
    }
    this.shojiLight.intensity = snap.allAsleep ? 1.65 : (0.45 + lamp * 1.85);

    // Toggle daytime folded futons vs. laid-out nighttime futons
    if (this.foldedFutonGroup) {
      this.foldedFutonGroup.visible = !snap.residents.some((rr) => rr.asleep || (rr.targetSpot && rr.targetSpot.startsWith('bed_')));
    }
    if (Array.isArray(this.bedFutons)) {
      for (let i = 0; i < 3; i++) {
        const rr = snap.residents[i];
        this.bedFutons[i].visible = Boolean(rr && (rr.asleep || rr.targetSpot === `bed_${i}`));
      }
    }

    // Wind chime gentle swing
    const amp = snap.chimeRingTimer > 0 ? 0.38 : weather === 2 ? 0.16 : 0.07;
    this.chimePivot.rotation.z = Math.sin(snap.chimePhase) * amp;
    this.chimePivot.rotation.x = Math.cos(snap.chimePhase * 0.7) * amp * 0.45;
    this.tanzaku.rotation.x = Math.sin(snap.chimePhase * 1.4) * amp * 0.6;

    // Tea set & steam
    const teaOn = snap.teaTimer > 0.5;
    this.teaGroup.visible = teaOn;
    if (teaOn) {
      for (let s = 0; s < this.teaSteam.length; s++) {
        const p = (timeSec * 0.35 + s * 0.33) % 1.0;
        const st = this.teaSteam[s];
        st.position.set(-0.08 + Math.sin(timeSec * 1.5 + s) * 0.05, 0.68 + p * 0.58, -0.05);
        st.scale.setScalar(0.55 + p * 0.85);
        st.material.opacity = (1 - p) * 0.42;
        st.lookAt(this.camera.position);
      }
    }
    this.memoGroup.visible = snap.memoTimer > 0.5 && Boolean(snap.memoText);

    // Campfire flame, smoke & warm light
    const fireOn = snap.fireLit;
    this.flameMesh.visible = fireOn;
    this.fireLight.position.set(FIRE_POS.x, terrainHeightAt(FIRE_POS.x, FIRE_POS.z) + 0.9, FIRE_POS.z);
    this.fireLight.intensity = fireOn ? (2.6 + Math.sin(timeSec * 12) * 0.45) * (0.45 + night * 0.75) : 0;
    if (fireOn) {
      this.flameMesh.lookAt(this.camera.position.x, this.flameMesh.position.y, this.camera.position.z);
      const flk = 0.88 + 0.16 * Math.sin(timeSec * 11.2);
      this.flameMesh.scale.set(flk, flk * (0.94 + 0.12 * Math.cos(timeSec * 13.5)), 1);
    }
    for (let s = 0; s < this.fireSmokes.length; s++) {
      const sm = this.fireSmokes[s];
      sm.visible = fireOn;
      if (!fireOn) continue;
      const p = (timeSec * 0.25 + s * 0.33) % 1.0;
      sm.position.set(p * 0.7 + Math.sin(timeSec + s) * 0.12, 0.7 + p * 2.2, p * 0.25);
      sm.scale.setScalar(0.55 + p * 1.15);
      sm.material.opacity = (1 - p) * 0.44;
      sm.lookAt(this.camera.position);
    }

    // 3 Residents (6-frame sheets including sleep pose)
    this.speakerHalo.visible = false;
    for (let i = 0; i < 3; i++) {
      const r = snap.residents[i];
      const node = this.residentNodes[i];
      const tex = this.atelier.getResidentTexture(r);
      if (node.mat.map !== tex) {
        node.mat.map = tex; node.mat.needsUpdate = true;
        node.depthMat.map = tex; node.depthMat.needsUpdate = true;
      }
      const frame = r.pose === 'sleep' ? 5
        : r.pose === 'sip' ? 4
          : r.pose === 'sit' ? 3
            : r.pose === 'walk' ? ((Math.floor(r.walkPhase) % 2) + 1)
              : (r.pose === 'lookup' ? 0 : (Math.floor(r.walkPhase * 0.5) % 2 === 0 ? 0 : 1));
      tex.offset.set(frame / 6, 0);

      const targetGeo = r.dirX >= 0 ? this.agentGeoR : this.agentGeoL;
      if (node.mesh.geometry !== targetGeo) node.mesh.geometry = targetGeo;
      const sizeMul = r.ageBracket === 'child' ? 0.90 : r.ageBracket === 'youth' ? 1.04 : 1.12;
      const isSleeping = r.pose === 'sleep';
      const bob = r.pose === 'walk' ? Math.abs(Math.sin(r.walkPhase * 1.5)) * 0.055 : 0;
      node.mesh.position.set(r.x, r.y + bob, r.z);
      if (isSleeping) {
        const breath = 0.90 + Math.sin(timeSec * 1.35 + i * 1.8) * 0.02;
        node.mesh.scale.set(sizeMul * 0.90, sizeMul * breath, sizeMul * 0.90);
        node.shadow.visible = false;
      } else {
        node.mesh.scale.setScalar(sizeMul);
        node.shadow.visible = true;
        const shY = (r.zone === 'engawa' || r.zone === 'inside') ? COTTAGE_Y + 0.455 : terrainHeightAt(r.x, r.z) + 0.03;
        node.shadow.position.set(r.x, shY, r.z);
        node.shadow.scale.setScalar(sizeMul * 0.92);
      }
      node.mesh.rotation.set(0, Math.atan2(this.camera.position.x - r.x, this.camera.position.z - r.z), 0);

      if (r.speaking && !isSleeping) {
        this.speakerHalo.visible = true;
        this.speakerHalo.position.set(r.x, node.shadow.position.y + 0.015, r.z);
      }
    }

    // Seabirds soaring above the cove
    for (const b of this.birds) {
      b.mesh.visible = night < 0.72;
      if (!b.mesh.visible) continue;
      const ang = timeSec * b.spd + b.phase;
      b.mesh.position.set(Math.cos(ang) * b.r, b.h + Math.sin(ang * 2.1) * 0.35, -14 + Math.sin(ang) * 7.5);
      b.mesh.scale.set(1.0, 0.75 + Math.abs(Math.cos(timeSec * 3.8 + b.phase)) * 0.35, 1.0);
      b.mesh.lookAt(this.camera.position);
    }

    this.renderer.render(this.scene, this.camera);
    this._renderOverlay(snap, timeSec, dtSec, night, weather);
  }

  _renderOverlay(snap, timeSec, dtSec, night, weather) {
    const ctx = this.hudCtx;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    // Rain streaks / night fireflies / sunlit pollen motes
    if (weather === 2) {
      ctx.strokeStyle = 'rgba(220, 240, 248, 0.30)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < 48; i++) {
        const rs = this.rainSeeds[i];
        const px = ((rs.x * (w + 140) - timeSec * 150 * rs.spd) % (w + 140) + (w + 140)) % (w + 140) - 70;
        const py = ((rs.y * (h + 100) + timeSec * 490 * rs.spd) % (h + 100)) - 50;
        const l = 18 * rs.len;
        ctx.moveTo(px, py);
        ctx.lineTo(px - l * 0.32, py + l);
      }
      ctx.stroke();
    } else if (night > 0.38) {
      for (let i = 0; i < 16; i++) {
        const m = this.motes[i];
        const px = ((m.x + Math.sin(timeSec * 0.4 + m.ph) * 0.03) % 1) * w;
        const py = ((m.y + Math.cos(timeSec * 0.35 + m.ph) * 0.03) % 1) * h;
        const pulse = (0.3 + 0.7 * Math.sin(timeSec * 3.1 + m.ph)) * night;
        ctx.fillStyle = `rgba(255, 246, 152, ${0.52 * pulse})`;
        ctx.beginPath(); ctx.arc(px, py, m.sz, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      for (let i = 0; i < 14; i++) {
        const m = this.motes[i];
        const px = ((m.x + timeSec * m.sp * 0.5) % 1) * w;
        const py = ((m.y + Math.sin(timeSec * 0.6 + m.ph) * 0.025) % 1) * h;
        ctx.fillStyle = 'rgba(255, 250, 224, 0.25)';
        ctx.beginPath(); ctx.arc(px, py, m.sz * 0.85, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Soft offering ripple rings
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.age += dtSec;
      if (rp.age >= rp.maxAge) { this.ripples.splice(i, 1); continue; }
      const p = this.projectToScreen(rp.x, terrainHeightAt(rp.x, rp.z) + 0.55, rp.z);
      if (!p) continue;
      const frac = rp.age / rp.maxAge;
      ctx.save();
      ctx.globalAlpha = 1 - frac;
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p[0], p[1], 12 + frac * 58, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Gentle rising zZz glyphs above sleeping residents
    for (let i = 0; i < snap.residents.length; i++) {
      const r = snap.residents[i];
      if (!r || r.pose !== 'sleep') continue;
      const p = this.projectToScreen(r.x + 0.12, r.y + 0.95, r.z);
      if (!p) continue;
      ctx.save();
      ctx.font = 'italic 600 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let k = 0; k < 2; k++) {
        const cyc = ((timeSec + i * 1.15 + k * 1.8) % 3.6) / 3.6;
        const alpha = Math.sin(cyc * Math.PI) * 0.82;
        const zx = p[0] + cyc * 14 + Math.sin(cyc * Math.PI * 2) * 3;
        const zy = p[1] - cyc * 28 - k * 4;
        ctx.fillStyle = `rgba(255, 248, 224, ${alpha.toFixed(3)})`;
        ctx.fillText(k === 0 ? 'z' : 'Z', zx, zy);
      }
      ctx.restore();
    }

    // Subtle fading silence cue between the tense pair during silent beats
    if (this.silenceCue) {
      this.silenceCue.age += dtSec;
      if (this.silenceCue.age >= this.silenceCue.ttl) {
        this.silenceCue = null;
      } else {
        const sc = this.silenceCue;
        const ra = snap.residents[sc.pair[0]];
        const rb = snap.residents[sc.pair[1]];
        let mx = -1.8, my = 2.6, mz = -0.2;
        if (ra && rb) {
          mx = (ra.x + rb.x) * 0.5;
          my = Math.max(ra.y, rb.y) + 1.82;
          mz = (ra.z + rb.z) * 0.5;
        }
        const sp = this.projectToScreen(mx, my, mz);
        if (sp) {
          const frac = sc.age / sc.ttl;
          const fade = frac < 0.18 ? frac / 0.18 : frac > 0.78 ? (1 - frac) / 0.22 : 1;
          const drift = Math.sin(timeSec * 1.4) * 3;
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(0.86, fade * 0.84));
          ctx.fillStyle = sc.stage === 'rift' ? 'rgba(232, 236, 244, 0.78)' : 'rgba(251, 246, 234, 0.76)';
          ctx.strokeStyle = 'rgba(72, 68, 66, 0.28)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(sp[0] - 26, sp[1] - 24 + drift, 52, 24, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = sc.stage === 'rift' ? '#3d4b5c' : '#504238';
          ctx.font = '600 13px "Hiragino Mincho ProN", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('…', sp[0], sp[1] - 11.5 + drift);
          ctx.restore();
        }
      }
    }

    // Non-overlapping watercolor speech bubbles above the 3 residents
    const active = [];
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.age += dtSec;
      if (b.age >= b.ttl) { this.bubbles.splice(i, 1); continue; }
      const r = snap.residents[b.speakerIdx];
      if (!r) continue;
      const p = this.projectToScreen(r.x, r.y + 1.92, r.z);
      if (!p) continue;
      const baseAlpha = b.whisper ? 0.84 : 1.0;
      const fade = (b.age < 0.25 ? b.age / 0.25 : b.age > b.ttl - 0.65 ? (b.ttl - b.age) / 0.65 : 1) * (b.isPrev ? 0.62 : baseAlpha);
      active.push({ b, p, fade });
    }

    const drawOne = (item, overrideBy = null, withTail = true) => {
      const { b, p, fade } = item;
      const short = b.text.length > 30 ? b.text.slice(0, 29) + '…' : b.text;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, fade));
      const textFont = b.whisper
        ? '400 11.5px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'
        : '500 12.5px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
      ctx.font = textFont;
      const label = `${b.speakerName}`;
      const textW = ctx.measureText(short).width;
      const tw = Math.min(340, Math.max(106, textW + 28));
      const bx = Math.max(14, Math.min(w - tw - 14, p[0] - tw * 0.5));
      const by = overrideBy !== null ? overrideBy : Math.max(66, Math.min(h - 150, p[1] - 38));
      const tx = Math.max(bx + 16, Math.min(bx + tw - 16, p[0]));

      ctx.shadowColor = 'rgba(22, 20, 18, 0.22)';
      ctx.shadowBlur = b.whisper ? 6 : 10;
      ctx.shadowOffsetY = 2;
      if (b.isPrev) {
        ctx.fillStyle = 'rgba(248, 243, 232, 0.86)';
        ctx.strokeStyle = 'rgba(92, 68, 52, 0.30)';
      } else if (b.whisper) {
        ctx.fillStyle = 'rgba(244, 244, 246, 0.82)';
        ctx.strokeStyle = 'rgba(84, 88, 98, 0.28)';
      } else if (b.emotion === 'uneasy') {
        ctx.fillStyle = 'rgba(240, 243, 248, 0.92)';
        ctx.strokeStyle = 'rgba(72, 86, 108, 0.36)';
      } else if (b.emotion === 'shy') {
        ctx.fillStyle = 'rgba(253, 244, 240, 0.93)';
        ctx.strokeStyle = 'rgba(128, 86, 78, 0.32)';
      } else {
        ctx.fillStyle = 'rgba(253, 248, 236, 0.94)';
        ctx.strokeStyle = 'rgba(92, 68, 52, 0.34)';
      }
      ctx.lineWidth = b.whisper ? 1.0 : 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 30, 13);
      ctx.fill();
      ctx.stroke();

      if (withTail) {
        ctx.shadowColor = 'transparent';
        ctx.beginPath();
        ctx.moveTo(tx - 5, by + 29); ctx.lineTo(tx, by + 36); ctx.lineTo(tx + 5, by + 29);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx - 5, by + 29.5); ctx.lineTo(tx, by + 36); ctx.lineTo(tx + 5, by + 29.5);
        ctx.stroke();
      }

      // Tiny speaker name pill top-left on active bubble
      if (!b.isPrev) {
        ctx.shadowColor = 'transparent';
        ctx.font = '600 10px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif';
        const nw = ctx.measureText(label).width + 12;
        ctx.fillStyle = b.emotion === 'uneasy' ? 'rgba(54, 64, 78, 0.82)' : 'rgba(54, 42, 34, 0.82)';
        ctx.beginPath();
        ctx.roundRect(bx + 8, by - 11, nw, 15, 7);
        ctx.fill();
        ctx.fillStyle = '#fbf6ea';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + 8 + nw * 0.5, by - 3.2);
      }

      ctx.shadowColor = 'transparent';
      ctx.fillStyle = b.whisper ? '#4a4340' : b.emotion === 'uneasy' ? '#25303c' : '#2e221b';
      ctx.font = textFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(short, bx + tw * 0.5, by + 15.5, tw - 18);
      ctx.restore();
    };

    if (active.length === 2) {
      const a = active[0];
      const c = active[1];
      const close = Math.abs(a.p[0] - c.p[0]) < 240 && Math.abs(a.p[1] - c.p[1]) < 56;
      if (close) {
        const topY = Math.min(a.p[1], c.p[1]);
        const byLower = Math.max(114, Math.min(h - 150, topY - 38));
        const byUpper = Math.max(66, byLower - 46);
        drawOne(a, byUpper, false);
        drawOne(c, byLower, true);
      } else {
        drawOne(a, null, true);
        drawOne(c, null, true);
      }
    } else if (active.length === 1) {
      drawOne(active[0], null, true);
    }
  }
}
