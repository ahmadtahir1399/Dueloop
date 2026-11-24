// Dev-only: renders the landing page's glossy "silk" artwork with a WebGL fragment shader in headless Chromium and
// writes public/landing/silk-*.webp (transparent background). Procedural, so it is reproducible and needs no image
// model or licence. Run:  node scripts/render-silk.ts
// WebGL in headless Chromium uses the software backend (same flags as render-loop-stills.ts).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const out = path.resolve(import.meta.dirname, "../public/landing");
mkdirSync(out, { recursive: true });

/** One piece of art: size, the ribbon's centre line and width, and the fold pattern's seed and rotation. */
interface Art {
  file: string;
  width: number;
  height: number;
  seed: number;
  angle: number;
  /** Ribbon: centre line y = a + b*x + c*sin(d*x + e), in 0..1 units; half-width w. */
  ribbon: [number, number, number, number, number, number];
  scale: number;
  /** Colour set: "dark" for the dark theme (navy silk), "light" for the light theme (sky silk). */
  palette?: "dark" | "light";
}

const PALETTES = {
  dark: { deep: [0.01, 0.03, 0.085], mid: [0.035, 0.22, 0.52], sky: [0.24, 0.76, 0.98] },
  light: { deep: [0.05, 0.33, 0.66], mid: [0.36, 0.7, 0.96], sky: [0.82, 0.95, 1.0] },
} as const;

const ARTS: Art[] = [
  { file: "silk-hero", width: 1400, height: 1600, seed: 1.7, angle: 0.9, ribbon: [0.86, -0.66, 0.12, 4.0, 0.6, 0.27], scale: 2.4 },
  { file: "silk-wave", width: 2400, height: 900, seed: 4.1, angle: 0.6, ribbon: [0.6, -0.12, 0.16, 5.2, 1.4, 0.24], scale: 1.6 },
  { file: "silk-orb", width: 1200, height: 1200, seed: 7.3, angle: 1.2, ribbon: [0.82, -0.62, 0.14, 3.2, 2.2, 0.3], scale: 2.8 },
];
// Each piece again in the light palette, written as <name>-light.webp.
for (const a of [...ARTS]) ARTS.push({ ...a, file: `${a.file}-light`, palette: "light" });

const FRAG = `
precision highp float;
uniform vec2 res; uniform float seed; uniform float angle; uniform float scale;
uniform vec3 rib0; uniform vec3 rib1; uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uSky;
float centre(float x) { return rib0.x + rib0.y * x + rib0.z * sin(rib1.x * x + rib1.y); }
float halfWidth(float x) { return rib1.z * (0.7 + 0.3 * sin(x * 4.3 + seed) + 0.12 * sin(x * 9.0 - seed)); }
// Height of the cloth at uv. Folds run ALONG the ribbon: the fold phase depends on the normalised distance across
// the ribbon (u), bent slowly along its length (t), so the creases follow the ribbon's curve like draped silk.
float h(vec2 uv) {
  float u = (uv.y - centre(uv.x)) / halfWidth(uv.x);
  float t = uv.x * res.x / res.y;
  float bend = 1.3 * sin(t * scale * 0.9 + seed) + angle * sin(t * scale * 0.4 - seed);
  float f = 0.0;
  f += 0.70 * sin(u * 5.2 + bend);
  f += 0.28 * sin(u * 11.0 + 1.7 * sin(t * scale * 1.3 - seed * 0.6));
  f += 0.10 * sin(u * 23.0 + t * 2.0);
  return f * 0.05;
}
void main() {
  vec2 uv = gl_FragCoord.xy / res; uv.y = 1.0 - uv.y;
  vec2 e = vec2(1.0 / res.y, 0.0);
  float dx = (h(uv + e.xy) - h(uv - e.xy)) * res.y * 0.5;
  float dy = (h(uv + e.yx) - h(uv - e.yx)) * res.y * 0.5;
  vec3 n = normalize(vec3(-dx * 0.55, -dy * 0.55, 1.0));
  vec3 l = normalize(vec3(-0.5, -0.65, 0.6));
  vec3 v = vec3(0.0, 0.0, 1.0);
  float ndl = clamp(dot(n, l), 0.0, 1.0);
  float r = clamp(dot(reflect(-l, n), v), 0.0, 1.0);
  float spec = pow(r, 30.0);
  float sheen = pow(r, 5.0);
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.6);
  vec3 deep = uDeep;
  vec3 mid = uMid;
  vec3 sky = uSky;
  vec3 col = mix(deep, mid, smoothstep(0.1, 1.0, ndl));
  col += mid * sheen * 0.9;
  col += sky * rim * 0.6;
  col += vec3(0.80, 0.95, 1.0) * spec * 1.3;
  float d = abs(uv.y - centre(uv.x));
  float w = halfWidth(uv.x);
  float a = smoothstep(w, w * 0.9, d);
  col += sky * 0.45 * smoothstep(w * 0.86, w * 0.96, d) * smoothstep(w, w * 0.96, d);
  float edge = smoothstep(0.0, 0.1, uv.x) * smoothstep(0.0, 0.1, 1.0 - uv.x) * smoothstep(0.0, 0.1, uv.y) * smoothstep(0.0, 0.1, 1.0 - uv.y);
  a *= edge;
  gl_FragColor = vec4(col * a, a);
}`;

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
for (const art of ARTS) {
  const dataUrl = await page.evaluate(
    ({ art, FRAG }) => {
      const c = document.createElement("canvas");
      c.width = art.width;
      c.height = art.height;
      const gl = c.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true });
      if (!gl) throw new Error("no webgl");
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) throw new Error("no shader");
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
        return s;
      };
      const prog = gl.createProgram();
      if (!prog) throw new Error("no program");
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u = (n: string) => gl.getUniformLocation(prog, n);
      gl.uniform2f(u("res"), art.width, art.height);
      gl.uniform1f(u("seed"), art.seed);
      gl.uniform1f(u("angle"), art.angle);
      gl.uniform1f(u("scale"), art.scale);
      const [a, b, cc, d, e, w] = art.ribbon;
      gl.uniform3f(u("rib0"), a, b, cc);
      gl.uniform3f(u("rib1"), d, e, w);
      gl.uniform3f(u("uDeep"), art.colors.deep[0] ?? 0, art.colors.deep[1] ?? 0, art.colors.deep[2] ?? 0);
      gl.uniform3f(u("uMid"), art.colors.mid[0] ?? 0, art.colors.mid[1] ?? 0, art.colors.mid[2] ?? 0);
      gl.uniform3f(u("uSky"), art.colors.sky[0] ?? 0, art.colors.sky[1] ?? 0, art.colors.sky[2] ?? 0);
      gl.viewport(0, 0, art.width, art.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return c.toDataURL("image/webp", 0.86);
    },
    { art: { ...art, colors: PALETTES[art.palette ?? "dark"] }, FRAG },
  );
  writeFileSync(path.join(out, `${art.file}.webp`), Buffer.from(dataUrl.split(",")[1] ?? "", "base64"));
  if (process.env.SILK_PREVIEW) {
    const jpg = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = Math.round(img.width / 2);
      c.height = Math.round(img.height / 2);
      const x = c.getContext("2d");
      if (!x) throw new Error("no 2d context");
      x.fillStyle = "#06121C";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.85);
    }, dataUrl);
    writeFileSync(path.join(process.env.SILK_PREVIEW, `${art.file}.jpg`), Buffer.from(jpg.split(",")[1] ?? "", "base64"));
  }
  console.log(`${art.file}: written`);
}
await browser.close();
