import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('public/images/products');
fs.mkdirSync(root, { recursive: true });

const stroke = '#111111';
const soft = '#e9e9e7';

const shapes = {
  toilet: `
    <path d="M300 245h200v95c0 35 20 60 55 90 42 36 65 78 65 130 0 70-55 120-140 120H320c-85 0-140-50-140-120 0-52 23-94 65-130 35-30 55-55 55-90z" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M300 245h200v95H300z" fill="${soft}" stroke="${stroke}" stroke-width="8"/>
    <path d="M280 680h240M340 720h120" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
    <path d="M500 245h70v70h-70z" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M535 315v45" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
  `,
  basin: `
    <path d="M235 335h330l-35 210c-8 48-55 85-130 85s-122-37-130-85z" fill="white" stroke="${stroke}" stroke-width="8"/>
    <ellipse cx="400" cy="335" rx="165" ry="52" fill="${soft}" stroke="${stroke}" stroke-width="8"/>
    <path d="M400 85v155" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
    <path d="M400 240c35 0 48 18 48 40" fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
    <path d="M370 630v45M430 630v45" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
  `,
  faucet: `
    <path d="M330 680V360c0-70 30-110 95-110s95 40 95 110v320" fill="none" stroke="${stroke}" stroke-width="14" stroke-linecap="round"/>
    <path d="M245 680h310" stroke="${stroke}" stroke-width="14" stroke-linecap="round"/>
    <path d="M425 250V150" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
    <path d="M365 150h120" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
    <path d="M330 360h190" stroke="${stroke}" stroke-width="8"/>
    <circle cx="425" cy="150" r="14" fill="${stroke}"/>
  `,
  shower: `
    <path d="M200 130h400" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
    <path d="M400 130v120" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="400" cy="300" r="75" fill="${soft}" stroke="${stroke}" stroke-width="10"/>
    <path d="M345 360v35M375 372v40M405 372v40M435 360v35M360 335l-10 35M440 335l10 35" stroke="${stroke}" stroke-width="7" stroke-linecap="round"/>
    <path d="M250 80v50M550 80v50" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
  `,
  bathtub: `
    <path d="M170 360h460v220c0 40-30 70-70 70H240c-40 0-70-30-70-70z" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M170 430h460" stroke="${stroke}" stroke-width="8"/>
    <path d="M265 650v45M535 650v45" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
    <path d="M610 360V210c0-30-20-50-50-50h-20" fill="none" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
    <path d="M540 160h55" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
    <path d="M210 360c0-40 30-70 70-70h240" fill="none" stroke="${stroke}" stroke-width="6" stroke-dasharray="12 12"/>
  `,
  mirror: `
    <circle cx="400" cy="360" r="205" fill="${soft}" stroke="${stroke}" stroke-width="10"/>
    <circle cx="400" cy="360" r="180" fill="none" stroke="${stroke}" stroke-width="3"/>
    <path d="M300 230c40-30 90-45 140-45" fill="none" stroke="white" stroke-width="14" stroke-linecap="round"/>
    <path d="M400 565v70" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
    <path d="M340 650h120" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
  `,
  tile: `
    <rect x="200" y="200" width="400" height="400" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M200 400h400M400 200v400" stroke="${stroke}" stroke-width="8"/>
    <path d="M200 300h400M200 500h400M300 200v400M500 200v400" stroke="${stroke}" stroke-width="3" stroke-dasharray="10 14"/>
    <path d="M250 250l60 60M490 490l60 60" stroke="${soft}" stroke-width="18"/>
  `,
  accessories: `
    <rect x="250" y="250" width="300" height="300" rx="150" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M320 400h160" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
    <path d="M400 250v300" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="400" cy="400" r="55" fill="${soft}" stroke="${stroke}" stroke-width="8"/>
    <path d="M250 620h300" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
  `,
  bidet: `
    <path d="M280 350h240l-20 250c-5 55-45 90-100 90s-95-35-100-90z" fill="white" stroke="${stroke}" stroke-width="8"/>
    <ellipse cx="400" cy="350" rx="120" ry="38" fill="${soft}" stroke="${stroke}" stroke-width="8"/>
    <path d="M520 300c40 0 60 25 60 60v180" fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
    <path d="M340 700v30M460 700v30" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
  `,
  cabinet: `
    <rect x="210" y="330" width="380" height="310" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M210 485h380M400 330v310" stroke="${stroke}" stroke-width="8"/>
    <path d="M360 470h20M440 470h20" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="400" cy="330" rx="190" ry="48" fill="${soft}" stroke="${stroke}" stroke-width="8"/>
    <path d="M400 140v140M400 280c30 0 42 18 42 36" fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
  `,
  dispenser: `
    <rect x="320" y="280" width="160" height="390" rx="18" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M335 390h130" stroke="${stroke}" stroke-width="8"/>
    <path d="M370 430v60h60v-60" fill="${soft}" stroke="${stroke}" stroke-width="6"/>
    <path d="M400 280V180" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
    <path d="M350 180h100" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
  `,
  towel: `
    <path d="M220 230h360" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
    <path d="M270 230v330c0 25 20 45 45 45h170c25 0 45-20 45-45V230" fill="white" stroke="${stroke}" stroke-width="8"/>
    <path d="M270 470h260M270 520h260" stroke="${stroke}" stroke-width="4"/>
    <path d="M220 210v40M580 210v40" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/>
  `,
};

function wrap(inner, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <rect width="800" height="800" fill="#f7f7f6"/>
  <path d="M0 0h800v800H0z" fill="none" stroke="#e2e2e0" stroke-width="2"/>
  <g stroke-linecap="round" stroke-linejoin="round">${inner}</g>
  <text x="400" y="755" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" letter-spacing="8" fill="#222">${label.toUpperCase()}</text>
</svg>`;
}

for (const [name, inner] of Object.entries(shapes)) {
  fs.writeFileSync(path.join(root, `${name}.svg`), wrap(inner, name));
}

fs.writeFileSync(path.join(root, 'placeholder.svg'), wrap(`
  <rect x="220" y="250" width="360" height="300" fill="white" stroke="${stroke}" stroke-width="8"/>
  <path d="M220 430l100-100 80 80 70-70 110 110" fill="none" stroke="${stroke}" stroke-width="8"/>
  <circle cx="490" cy="330" r="30" fill="${soft}" stroke="${stroke}" stroke-width="6"/>
`, 'SIRFAN TRADERS'));

const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4f4f2"/>
      <stop offset="1" stop-color="#d8d8d6"/>
    </linearGradient>
    <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
      <path d="M80 0H0v80" fill="none" stroke="#c9c9c7" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)"/>
  <rect width="1600" height="900" fill="url(#grid)"/>
  <circle cx="1150" cy="420" r="300" fill="#eaeae8" stroke="#111" stroke-width="4"/>
  <circle cx="1150" cy="420" r="255" fill="none" stroke="#111" stroke-width="2"/>
  <path d="M1150 120v600" stroke="#111" stroke-width="2"/>
  <path d="M850 420h600" stroke="#111" stroke-width="2"/>
  <rect x="180" y="470" width="520" height="250" rx="10" fill="#fff" stroke="#111" stroke-width="6"/>
  <path d="M180 560h520" stroke="#111" stroke-width="6"/>
  <path d="M260 720v60M620 720v60" stroke="#111" stroke-width="8" stroke-linecap="round"/>
  <path d="M440 470V260c0-70 40-110 100-110s100 40 100 110v210" fill="none" stroke="#111" stroke-width="14" stroke-linecap="round"/>
  <path d="M540 150V70" stroke="#111" stroke-width="12" stroke-linecap="round"/>
  <path d="M490 70h100" stroke="#111" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="440" cy="470" rx="260" ry="55" fill="#f0f0ee" stroke="#111" stroke-width="6"/>
  <path d="M1320 760h200M1120 760h140" stroke="#111" stroke-width="6" stroke-linecap="round"/>
</svg>`;

fs.mkdirSync(path.resolve('public/images'), { recursive: true });
fs.writeFileSync(path.resolve('public/images/hero.svg'), hero);
fs.writeFileSync(path.resolve('public/images/category-placeholder.svg'), wrap(`
  <rect x="250" y="280" width="300" height="240" fill="white" stroke="${stroke}" stroke-width="8"/>
  <path d="M250 400h300" stroke="${stroke}" stroke-width="8"/>
`, 'COLLECTION'));
fs.writeFileSync(path.resolve('public/images/placeholder.svg'), wrap(`
  <rect x="250" y="250" width="300" height="300" fill="white" stroke="${stroke}" stroke-width="8"/>
  <path d="M250 430l90-90 70 70 60-60 80 80" fill="none" stroke="${stroke}" stroke-width="8"/>
  <circle cx="470" cy="330" r="28" fill="${soft}" stroke="${stroke}" stroke-width="6"/>
`, 'SIRFAN TRADERS'));

console.log('Generated', Object.keys(shapes).length + 3, 'SVG assets.');
