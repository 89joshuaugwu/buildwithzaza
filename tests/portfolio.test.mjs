import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { tools, withTools } from "../src/lib/data/tools.ts";
import { previewUrl, coverOrder } from "../src/lib/data/covers.ts";

test("published developer tools have local artwork", () => {
  for (const tool of tools) {
    assert.ok(existsSync(new URL("../public" + tool.images[0], import.meta.url)));
  }
});

test("the editor can override a default tool without a duplicate card", () => {
  const override = { ...tools[0], title: "Custom title", order: 10 };
  const data = Object.freeze([override, { slug: "demo", order: 1 }]);
  const combined = withTools(data);
  assert.equal(combined.length, 3);
  assert.equal(combined.at(-1), override);
  assert.equal(combined.filter((p) => p.slug === override.slug).length, 1);
});

test("prefer desktop hero while retaining complete unmodified gallery", () => {
  const images = Object.freeze(["/mobile.webp", "/01-hero-desktop-v1.webp", "/more.webp"]);
  assert.deepEqual(coverOrder(images), [images[1], images[0], images[2]]);
  assert.deepEqual(coverOrder([]), []);
});

test("new uploads remain dynamic and local assets resolve", () => {
  assert.equal(
    previewUrl("https://res.cloudinary.com/test/image/upload/v123/shot.png"),
    "https://res.cloudinary.com/test/image/upload/f_auto,q_auto,w_1280,c_limit/v123/shot.png",
  );
  for (const input of ["/studio/workstation.webp", "/01-landing-desktop-1795691675181.png.png"]) {
    assert.ok(existsSync(new URL("../public" + previewUrl(input), import.meta.url)));
  }
});
