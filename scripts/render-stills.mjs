// Renders the product stills in /public/stills from the same code-built 3D models the viewer
// uses (src/lib/three). No photos, no model files. Run after changing a model or a glaze:
//
//   npm run render:stills                 # everything
//   npm run render:stills -- carafe-1-litre   # one product (slug), plus nothing else
//
// It serves the TypeScript modules to headless Chromium (transpiled with the project's own
// TypeScript) and reads each frame back as a JPEG. Set CHROMIUM_PATH to use a local Chromium.

import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";
import ts from "typescript";

import { products } from "../src/data/products.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "stills");
const QUALITY = 0.82;
const only = process.argv.slice(2);

const PAGE = `<!doctype html><html><head><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from "three";
import { buildPiece, buildBandingWheel, buildTestTile, disposeObject } from "/src/lib/three/models";
import { createStudio, frame, fadeFloor } from "/src/lib/three/studio";
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
window.render = (job) => {
  renderer.setSize(job.width, job.height);
  const studio = createStudio(renderer);
  let subject;
  if (job.kind === "tile") subject = buildTestTile(job.glaze);
  else if (job.kind === "wheel") {
    subject = new THREE.Group();
    const { wheel, top } = buildBandingWheel();
    const piece = buildPiece(job.model, job.glaze);
    piece.position.y = top;
    subject.add(wheel, piece);
  } else subject = buildPiece(job.model, job.glaze);
  subject.rotation.y = job.yaw;
  studio.scene.add(subject);
  const camera = new THREE.PerspectiveCamera(26, job.width / job.height, 0.1, 1000);
  const { distance } = frame(camera, subject, { fill: job.fill, elevation: job.elevation });
  fadeFloor(studio.scene, distance);
  renderer.render(studio.scene, camera);
  const url = renderer.domElement.toDataURL("image/jpeg", ${QUALITY});
  disposeObject(subject);
  studio.dispose();
  return url;
};
window.ready = true;
</script></head><body></body></html>`;

const TYPES = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".ts": "text/javascript",
};

/** Serves the page, node_modules as-is, and src/*.ts transpiled to plain ES modules. */
function serve() {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(PAGE);
    }
    let file = join(ROOT, decodeURIComponent(url.pathname));
    if (
      !file.startsWith(join(ROOT, "src")) &&
      !file.startsWith(join(ROOT, "node_modules"))
    ) {
      res.writeHead(403);
      return res.end();
    }
    if (!existsSync(file) && existsSync(`${file}.ts`)) file = `${file}.ts`;
    if (!existsSync(file)) {
      res.writeHead(404);
      return res.end();
    }
    let body = readFileSync(file, "utf8");
    if (extname(file) === ".ts") {
      body = ts.transpileModule(body, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText;
    }
    res.writeHead(200, {
      "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
    });
    res.end(body);
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

function jobs() {
  const list = [];
  for (const product of products) {
    if (only.length && !only.includes(product.slug)) continue;
    const flat =
      product.model.parts.some((p) => p.type === "vessel" && p.flat) &&
      product.category === "bowls";
    const front = {
      width: 960,
      height: 1200,
      fill: flat ? 0.9 : 0.72,
      elevation: flat ? 38 : 12,
      yaw: -0.35,
    };
    for (const option of product.variants.options) {
      list.push({
        ...front,
        kind: "piece",
        model: product.model,
        glaze: option.id,
        name: `${product.slug}-${option.id}`,
      });
    }
    const first = product.variants.options[0].id;
    list.push({
      ...front,
      kind: "piece",
      model: product.model,
      glaze: first,
      elevation: flat ? 70 : 42,
      name: `${product.slug}-${first}-top`,
    });
    if (product.slug === "carafe-1-litre") {
      for (const option of product.variants.options) {
        list.push({
          kind: "wheel",
          model: product.model,
          glaze: option.id,
          width: 1200,
          height: 1500,
          fill: 0.8,
          elevation: 10,
          yaw: -0.35,
          name: `hero-wheel-${option.id}`,
        });
      }
    }
  }
  if (!only.length) {
    for (const glaze of ["ash", "lagoon", "iron", "laterite"]) {
      list.push({
        kind: "tile",
        glaze,
        width: 320,
        height: 400,
        fill: 0.82,
        elevation: 14,
        yaw: 0,
        name: `tile-${glaze}`,
      });
    }
  }
  return list;
}

mkdirSync(OUT, { recursive: true });
const server = await serve();
const { port } = server.address();
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60_000 });
  let bytes = 0;
  for (const job of jobs()) {
    const data = await page.evaluate((j) => window.render(j), job);
    const buffer = Buffer.from(data.split(",")[1], "base64");
    writeFileSync(join(OUT, `${job.name}.jpg`), buffer);
    bytes += buffer.length;
    console.log(`${job.name}.jpg  ${(buffer.length / 1024).toFixed(0)} KB`);
  }
  console.log(`\nTotal ${(bytes / 1024 / 1024).toFixed(2)} MB in public/stills`);
} finally {
  await browser.close();
  server.close();
}
