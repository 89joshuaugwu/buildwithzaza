import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zContours, svgPath } from "../components/z-profile.ts";
import { customBrandImage } from "../src/lib/data/brand-defaults.ts";

const asset = (file) => readFileSync(new URL("../public/" + file, import.meta.url));

test("the extruded Z and section paths match both wordmarks", () => {
  for (const theme of ["dark", "light"]) {
    const svg = asset("brand/logo-" + theme + ".svg").toString();
    assert.equal(zContours.length, 2);
    for (const contour of zContours) {
      assert.ok(svg.includes('d="' + svgPath(contour) + '"'), theme);
    }
  }
});

test("the legacy profile uses the bundled identity and new uploads still override it", () => {
  for (const id of ["1795694085230", "1795694119460"]) {
    assert.equal(customBrandImage(`https://res.cloudinary.com/demo/image/upload/linkedin-logo-400-${id}.png.png`), undefined);
  }
  const upload = "https://res.cloudinary.com/demo/image/upload/new-logo.png";
  assert.equal(customBrandImage(upload), upload);
  assert.equal(customBrandImage(), undefined);
});

test("the browser, touch and app icon files match their declared dimensions", () => {
  for (const [file, size] of [
    ["favicon-16.png", 16], ["favicon-32.png", 32], ["favicon-48.png", 48],
    ["apple-touch-icon-180.png", 180], ["icon-192.png", 192], ["icon-512.png", 512],
  ]) {
    const png = asset(file);
    assert.equal(png.readUInt32BE(16), size, file);
    assert.equal(png.readUInt32BE(20), size, file);
  }
  assert.ok(asset("favicon.ico").readUInt16LE(4) >= 3);
  assert.equal(asset("favicon.svg").toString().match(/<path /g)?.length, 2);
});
