// Builds content/images.json: { "/uploads/...": [width, height] } for every image under public/uploads.
// Run after adding or replacing images: `npm run images`
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import sizeOf from "image-size";

const root = "public";
const out = {};
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(jpe?g|png|webp|avif)$/i.test(f)) {
      const { width, height } = sizeOf(p);
      out["/" + relative(root, p).split("\\").join("/")] = [width, height];
    }
  }
};
walk(join(root, "uploads"));
writeFileSync("content/images.json", JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, "images");
