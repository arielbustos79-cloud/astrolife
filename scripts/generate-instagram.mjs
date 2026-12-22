import sharp from "sharp";
import { writeFileSync } from "fs";

const SIZE = 1080;
const cx = SIZE / 2;   // 540
const starCy = 430;    // star center, slightly above canvas center
const scale = 18;      // arm span = 180px from center

function pt(ox, oy) {
  return [
    (cx + (ox - 14) * scale).toFixed(1),
    (starCy + (oy - 14) * scale).toFixed(1),
  ].join(",");
}

const starPath = [
  "M" + pt(14, 4),
  "L" + pt(15.4, 12.6),
  "L" + pt(24, 14),
  "L" + pt(15.4, 15.4),
  "L" + pt(14, 24),
  "L" + pt(12.6, 15.4),
  "L" + pt(4, 14),
  "L" + pt(12.6, 12.6),
  "Z",
].join(" ");

const svg = `<svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${SIZE}" height="${SIZE}" fill="#100A1A"/>

  <!-- depth layers -->
  <circle cx="${cx}" cy="${starCy}" r="340" fill="#130C1F"/>
  <circle cx="${cx}" cy="${starCy}" r="220" fill="#1A1030"/>

  <!-- decorative rings -->
  <circle cx="${cx}" cy="${starCy}" r="390" fill="none" stroke="#C8A96E" stroke-width="2.5" stroke-opacity="0.22"/>
  <circle cx="${cx}" cy="${starCy}" r="270" fill="none" stroke="#C8A96E" stroke-width="1.5" stroke-opacity="0.14"/>

  <!-- 4-point star -->
  <path d="${starPath}" fill="#C8A96E"/>

  <!-- center dot -->
  <circle cx="${cx}" cy="${starCy}" r="22" fill="#7B6FA0"/>

  <!-- separator -->
  <line x1="390" y1="660" x2="690" y2="660"
        stroke="#C8A96E" stroke-width="1" stroke-opacity="0.35"/>

  <!-- wordmark -->
  <text x="${cx}" y="748"
        font-family="Georgia, 'Times New Roman', serif"
        font-size="96"
        font-weight="normal"
        fill="#F0EDE8"
        text-anchor="middle"
        letter-spacing="6">AstroLife</text>

  <!-- tagline -->
  <text x="${cx}" y="808"
        font-family="Georgia, 'Times New Roman', serif"
        font-size="28"
        fill="#C8A96E"
        text-anchor="middle"
        letter-spacing="8">ASTROLOGÍA CON IA</text>
</svg>`;

const buf = Buffer.from(svg);

sharp(buf)
  .resize(SIZE, SIZE)
  .png()
  .toBuffer()
  .then((png) => {
    writeFileSync("public/astrolife-instagram.png", png);
    console.log(`✓ public/astrolife-instagram.png (${SIZE}×${SIZE}px)`);
  })
  .catch(console.error);
