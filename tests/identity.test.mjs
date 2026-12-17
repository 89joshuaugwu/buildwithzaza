import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { insetPaths } from "../components/inset-profile.ts";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { customBrandImage } from "../src/lib/data/brand-defaults.ts";

const asset = (file) => readFileSync(new URL("../public/" + file, import.meta.url));

test("both Inset wordmarks use the section artwork and a cut-out z", () => {
  assert.equal(insetPaths.bowl.split("M").length, 3);
  for (const theme of ["dark", "light"]) {
    const svg = asset("brand/logo-" + theme + ".svg").toString();
    assert.match(svg, /viewBox="0 0 434 72"/);
    for (const d of Object.values(insetPaths)) {
      assert.ok(svg.includes('fill-rule="evenodd" d="' + d + '"'), theme);
    }
  }
});

test("the web model has matching cap and bowl parts and the seven studio finishes", async () => {
  const binary = asset("film/inset.glb");
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(binary).buffer, "");
  const parts = new Set(),
    finishes = new Set();
  scene.traverse((node) => {
    if (!node.isMesh) return;
    assert.ok(node.geometry.index && node.geometry.attributes.normal);
    parts.add(node.parent.name);
    finishes.add(node.material.name);
  });
  for (const name of ["Bowl", "Cap"]) {
    for (const layer of ["Back", "Gasket", "Core", "Housing", "Seam", "Bezel", "Face"])
      assert.ok(parts.has(name + "__" + layer), name + " " + layer);
  }
  assert.deepEqual(
    finishes,
    new Set([
      "Carbon steel",
      "Palladium",
      "Anodised orange",
      "Amber core",
      "Vermilion ceramic",
      "Pearl alloy",
      "Shadow",
    ]),
  );
});

test("the legacy profile uses the bundled identity and new uploads still override it", () => {
  for (const id of ["1795694085230", "1795694119460"]) {
    assert.equal(
      customBrandImage(`https://res.cloudinary.com/demo/image/upload/linkedin-logo-400-${id}.png.png`),
      undefined,
    );
  }
  const upload = "https://res.cloudinary.com/demo/image/upload/new-logo.png";
  assert.equal(customBrandImage(upload), upload);
  assert.equal(customBrandImage(), undefined);
});

test("the browser, touch and app icon files match their declared dimensions", () => {
  for (const [file, size] of [
    ["favicon-16.png", 16],
    ["favicon-32.png", 32],
    ["favicon-48.png", 48],
    ["apple-touch-icon-180.png", 180],
    ["icon-192.png", 192],
    ["icon-512.png", 512],
  ]) {
    const png = asset(file);
    assert.equal(png.readUInt32BE(16), size, file);
    assert.equal(png.readUInt32BE(20), size, file);
  }
  assert.match(asset("favicon.svg").toString(), /fill-rule="evenodd"/);
  assert.ok(asset("favicon.ico").readUInt16LE(4) >= 3);
  assert.equal(
    asset("favicon.svg")
      .toString()
      .match(/<path /g)?.length,
    2,
  );
});
