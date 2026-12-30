// Draw a stack of synthetic elevation profiles for the desktop globe project.
import { writeFileSync } from "node:fs";
const lines = [];
for (let z = 0; z <= 88; z++) {
  const points = [];
  for (let x = 0; x <= 960; x += 6) {
    const u = x + z * 3;
    const roughness =
      0.53 * Math.sin(u / 66 + z / 8) +
      0.24 * Math.cos(u / 27 - z / 6) +
      0.13 * Math.sin(x / 12 + z / 3) +
      0.065 * Math.sin(x / 6 - z / 2);
    const h =
      (186 *
        Math.exp(-(((x - 590 + z * 2) / 200) ** 2 + ((z - 31) / 28) ** 2)) +
        110 * Math.exp(-(((x - 160 - z) / 150) ** 2 + ((z - 47) / 29) ** 2))) *
      (1 + roughness * 0.55);
    points.push(
      x + "," + Math.round(230 + 4.3 * z - h + 35 * Math.cos(x / 128 + z / 15)),
    );
  }
  lines.push(
    '<path d="M' +
      points.join(" ") +
      ' V600 H0Z" fill="hsl(' +
      (184 + z * 0.27) +
      ",46%," +
      (50 - z * 0.43) +
      '%)" stroke="#b7fff2" stroke-opacity=".66" stroke-width="1.2"/>',
  );
}
writeFileSync(
  "public/studio/terrain.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#083c51"/><stop offset="1" stop-color="#7adfcf"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H960V540H0Z"/><circle cx="762" cy="114" r="52" fill="#ffe6c1"/>' +
    lines.join("") +
    "</svg>",
);
