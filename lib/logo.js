import { drawArt } from "./generative.js";

const drawings = {
  orbit: '<ellipse cx="80" cy="80" rx="57" ry="35" transform="rotate(-30 80 80)"/><circle cx="114" cy="37" r="11" fill="currentColor" stroke="none"/>',
  petal: '<path d="M80 17c24 11 29 35 0 59-29-24-24-48 0-59ZM143 80c-11 24-35 29-59 0 24-29 48-24 59 0ZM80 143c-24-11-29-35 0-59 29 24 24 48 0 59ZM17 80c11-24 35-29 59 0-24 29-48 24-59 0Z" fill="currentColor" stroke="none"/>',
  spark: '<path d="M80 12c5 42 26 63 68 68-42 5-63 26-68 68-5-42-26-63-68-68 42-5 63-26 68-68Z" fill="currentColor" stroke="none"/>',
  stack: '<path d="m20 56 60-34 60 34-60 34Zm0 27 60 34 60-34M20 110l60 34 60-34"/>',
  compass: '<path d="M131 101a55 55 0 1 1-73-72"/><path d="m113 46-12 54-53 15 15-52Z" fill="currentColor" stroke="none"/>',
  arch: '<path d="M28 130V75a52 52 0 0 1 104 0v55M56 130V75a24 24 0 0 1 48 0v55"/>',
  wheel: '<circle cx="80" cy="80" r="59"/><circle cx="80" cy="80" r="13"/><path d="M80 21v46m0 26v46M29 50l40 23m22 14 40 23M29 110l40-23m22-14 40-23"/>',
  chain: '<path d="m76 100-20 20a25 25 0 0 1-35-35l33-33a25 25 0 0 1 35 0m-5 8 20-20a25 25 0 0 1 35 35l-33 33a25 25 0 0 1-35 0M64 96l32-32"/>',
  route: '<path d="M27 122h54a19 19 0 0 0 0-38H61a19 19 0 0 1 0-38h45"/><circle cx="27" cy="122" r="8" fill="currentColor"/><path d="m110 27 22 19-22 19Z" fill="currentColor"/>',
  loaf: '<path d="M21 100c0-35 23-57 59-57s59 22 59 57v7c0 11-9 17-19 17H40c-10 0-19-6-19-17Z"/><path d="m48 74 9-14m17 16 12-19m15 23 10-17"/>',
  wheat: '<path d="M80 139V45m0 60C53 104 43 90 41 72c20 0 32 8 39 22m0 27c25-4 37-17 39-35-19 1-32 9-39 23m0-32C56 75 47 62 45 46c18 0 29 7 35 20m0 23c24-3 34-16 36-33-18 1-30 8-36 21m0-31c-13-10-13-23 0-35 13 12 13 25 0 35"/>',
  oven: '<path d="M23 133V77a57 57 0 0 1 114 0v56ZM49 109V80a31 31 0 0 1 62 0v29Z"/><path d="M59 109c-2-14 14-19 15-33 15 7 25 17 25 33" fill="currentColor"/>',
  cup: '<path d="M23 65h95v24a41 41 0 0 1-41 41H64a41 41 0 0 1-41-41Zm95 7h12a16 16 0 1 1 0 32h-15M18 141h107M59 22v24m23-31v29"/>',
  bean: '<ellipse cx="80" cy="80" rx="43" ry="61" transform="rotate(32 80 80)"/><path d="M111 29c-18 12-51 22-35 52s-8 45-28 53"/>',
  steam: '<path d="M46 123c-25-28 23-39 0-69-8-11-6-22 1-29m33 98c-25-28 23-39 0-69-8-11-6-22 1-29m33 98c-25-28 23-39 0-69-8-11-6-22 1-29"/>',
  ledger: '<rect x="34" y="22" width="94" height="116" rx="8"/><path d="M53 22v116m18-84h36M71 78h36m-36 24h24M25 50h17m-17 28h17m-17 28h17"/>',
  bars: '<path d="M26 136v-37h24v37Zm42 0V72h24v64Zm42 0V38h24v98Z" fill="currentColor" stroke="none"/><path d="m28 76 39-18 53-36"/>',
  vault: '<rect x="21" y="21" width="118" height="118" rx="24"/><circle cx="80" cy="80" r="29"/><path d="M80 50v14m-26 31 13-8m39 8-13-8M80 76v7"/>',
  book: '<path d="M80 122c-18-18-44-21-62-12V41c20-10 44-7 62 11 18-18 42-21 62-11v69c-18-9-44-6-62 12Zm0 0V52"/>',
  cards: '<path d="m32 52-3-10a10 10 0 0 1 8-12l76-13a10 10 0 0 1 12 8l4 23"/><rect x="27" y="57" width="106" height="76" rx="10"/><path d="m66 95 10 11 22-26"/>',
  steps: '<path d="M22 134h38v-33h38V65h40V28h-40v36H60v36H22Z" fill="currentColor" stroke="none"/>',
  sprout: '<path d="M80 137V91M80 106C43 105 28 79 30 53c24 0 45 10 50 37m0 9c33-6 51-31 48-68-34 5-52 28-48 63M51 138h58"/>',
  sun: '<path d="M45 105a35 35 0 0 1 70 0M23 106h114M38 128h84M80 28v17m-51 9 12 12m90-12-12 12"/>',
  canopy: '<path d="M80 20c-25 0-34 20-31 34-24 4-32 20-30 34 3 21 21 28 39 26h44c18 2 36-5 39-26 2-14-6-30-30-34 3-14-6-34-31-34Zm0 66v55"/>',
  breathe: '<path d="M17 98c18 0 19-44 38-44s18 44 37 44 18-44 37-44h14"/>',
  pulse: '<path d="M15 85h33l14-34 21 67 15-33h47"/>',
  balance: '<path d="M20 115h120"/><circle cx="47" cy="86" r="17"/><path d="m72 103 17-40 17 40Z" fill="currentColor" stroke="none"/><rect x="117" y="81" width="22" height="22" rx="2" fill="currentColor" stroke="none"/>',
  peaks: '<path d="m16 122 49-78 21 34 15-21 43 65ZM54 61l11 11 11-11"/>',
  trail: '<path d="m35 121 80-31-69-24 75-30"/><circle cx="35" cy="121" r="11" fill="currentColor"/><circle cx="121" cy="36" r="10" fill="currentColor"/>',
  wave: '<path d="M32 66v28m24-50v72m24-92v112m24-91v70m24-49v28"/>',
  record: '<circle cx="80" cy="80" r="58"/><circle cx="80" cy="80" r="11" fill="currentColor"/><path d="M44 74a37 37 0 0 1 31-31m41 43a37 37 0 0 1-31 31"/>',
  play: '<path d="M34 32v96l84-48Z"/><path d="M124 102v26"/>',
  aperture: '<circle cx="80" cy="80" r="57"/><path d="m80 23 27 48-27 47H38m95-63-53 0-27 47 23 34m-52-53 27-46 28 48h57m-13 38-29-48"/>',
  frame: '<path d="M23 59V23h36m42 0h36v36m0 42v36h-36m-42 0H23v-36"/><circle cx="80" cy="80" r="20"/>',
  shutter: '<rect x="24" y="42" width="112" height="86" rx="12"/><path d="M43 42l15-19h40l16 19"/><path d="m80 60 4 17 17 4-17 4-4 17-4-17-17-4 17-4Z" fill="currentColor"/>',
  paw: '<path d="M80 133c-15 0-37 9-42-13-4-15 19-39 30-46 7-5 17-5 24 0 11 7 34 31 30 46-5 22-27 13-42 13Z" fill="currentColor" stroke="none"/><g fill="currentColor" stroke="none"><ellipse cx="31" cy="66" rx="12" ry="17" transform="rotate(-20 31 66)"/><ellipse cx="61" cy="43" rx="12" ry="18" transform="rotate(-11 61 43)"/><ellipse cx="99" cy="43" rx="12" ry="18" transform="rotate(11 99 43)"/><ellipse cx="129" cy="66" rx="12" ry="17" transform="rotate(20 129 66)"/></g>',
  collar: '<path d="M64 21h32l27 29v67a15 15 0 0 1-15 15H52a15 15 0 0 1-15-15V50Z"/><circle cx="80" cy="49" r="7"/><path d="M62 87h36"/>',
  bowl: '<path d="M18 80h124c-4 30-19 48-48 48H66c-29 0-44-18-48-48ZM38 139h84M40 65c12-20 28-20 40-3 12-17 28-17 40 3"/>',
  plate: '<circle cx="80" cy="80" r="59"/><circle cx="80" cy="80" r="40"/><path d="M57 83c10 15 32 18 47 4"/>',
  pan: '<path d="M19 79h89v10a44 44 0 0 1-89 0Zm91 2 30-19m-63-31c-8 10-8 18 0 27M54 38c-6 9-6 15 0 21"/>',
};

function escapeXml(value) {
  return value.replace(/[<>&"']/g, (letter) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
  })[letter]);
}

export function logoSvg(concept, palette, style, transparent = false) {
  const horizontal = concept.lockup === "horizontal";
  const wordmark = concept.lockup === "wordmark";
  const modern = Boolean(concept.lockup);
  const lettering = concept.name;
  const size = Math.min(wordmark ? 110 : horizontal ? 75 : 82, (horizontal ? 550 : 770) / (Math.max(1, Array.from(lettering).length) * .69));
  const face = style === "Minimal" && !horizontal ? "Georgia, serif" : style === "Playful" ? "Trebuchet MS, sans-serif" : "Arial, sans-serif";
  const weight = style === "Bold" ? 800 : modern && style === "Minimal" ? 500 : 600;
  const initials = concept.name.match(/\p{L}/u)?.[0]?.toUpperCase() ?? "";
  const drawing = concept.mark === "monogram"
    ? '<rect x="16" y="16" width="128" height="128" rx="23"/><text x="80" y="114" text-anchor="middle" stroke="none" fill="currentColor" font-family="Georgia, serif" font-size="97">' + escapeXml(initials) + "</text>"
    : drawArt(concept.art) || (drawings[concept.mark] ?? drawings.orbit);
  const wordWidth = Array.from(lettering).length * size * .55;
  const left = Math.round((960 - wordWidth - 176) / 2);
  const position = horizontal ? "translate(" + left + " 251) scale(.86)" : "translate(384 158) scale(1.2)";
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">',
    transparent ? "" : '<path fill="' + palette.paper + '" d="M0 0h960v640H0z"/>',
    wordmark ? "" : '<g transform="' + position + '" color="' + palette.ink + '" stroke="currentColor" fill="none" stroke-width="' + (style === "Bold" ? 13 : 9) +
      '" stroke-linejoin="round" stroke-linecap="round">' + drawing + "</g>",
    '<text x="' + (horizontal ? left + 176 : 480) + '" y="' + (modern ? horizontal || wordmark ? 320 + size * .33 : 443 : 440) +
      '" fill="' + palette.ink + '" text-anchor="' + (horizontal ? "start" : "middle") + '" font-family="' + face +
      '" font-size="' + size + '" font-weight="' + weight + '" letter-spacing="' + (style === "Bold" ? 2 : -1) + '">',
    escapeXml(lettering), "</text></svg>",
  ].join("");
}

export function logoImage(concept, palette, style, transparent) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logoSvg(concept, palette, style, transparent));
}
