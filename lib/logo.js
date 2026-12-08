import { drawArt } from "./generative.js";

const drawings = {
  orbit: '<ellipse cx="80" cy="80" rx="57" ry="35" transform="rotate(-30 80 80)"/><circle cx="114" cy="37" r="11" fill="currentColor" stroke="none"/>',
  petal: '<path d="M80 17c24 11 29 35 0 59-29-24-24-48 0-59ZM143 80c-11 24-35 29-59 0 24-29 48-24 59 0ZM80 143c-24-11-29-35 0-59 29 24 24 48 0 59ZM17 80c11-24 35-29 59 0-24 29-48 24-59 0Z" fill="currentColor" stroke="none"/>',
  spark: '<path d="M80 12c5 42 26 63 68 68-42 5-63 26-68 68-5-42-26-63-68-68 42-5 63-26 68-68Z" fill="currentColor" stroke="none"/>',
  stack: '<path d="m20 56 60-34 60 34-60 34Zm0 27 60 34 60-34M20 110l60 34 60-34"/>',
  compass: '<path d="M131 101a55 55 0 1 1-73-72"/><path d="m113 46-12 54-53 15 15-52Z" fill="currentColor" stroke="none"/>',
  arch: '<path d="M28 130V75a52 52 0 0 1 104 0v55M56 130V75a24 24 0 0 1 48 0v55"/>',
};

function escapeXml(value) {
  return value.replace(/[<>&"']/g, (letter) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
  })[letter]);
}

export function logoSvg(concept, palette, style, transparent = false) {
  const size = Math.min(78, 770 / (Math.max(1, Array.from(concept.name).length) * .69));
  const face = style === "Minimal" ? "Georgia, serif" : "Arial, sans-serif";
  const weight = style === "Bold" ? 800 : 600;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">',
    transparent ? "" : '<path fill="' + palette.paper + '" d="M0 0h960v640H0z"/>',
    '<g transform="translate(384 158) scale(1.2)" color="' + palette.ink + '" stroke="currentColor" fill="none" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">',
    drawArt(concept.art) || (drawings[concept.mark] ?? drawings.orbit),
    '</g><text x="480" y="440" fill="' + palette.ink + '" text-anchor="middle" font-family="' + face + '" font-size="' + size + '" font-weight="' + weight + '">',
    escapeXml(concept.name), "</text></svg>",
  ].join("");
}

export function logoImage(concept, palette, style, transparent) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logoSvg(concept, palette, style, transparent));
}
