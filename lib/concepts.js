export const styles = ["Minimal", "Playful", "Bold"];
export const marks = ["orbit", "petal", "spark", "stack", "compass", "arch"];
export const palettes = [
  { id: "brick", label: "Brick", ink: "#8e3329", paper: "#f4e5dd" },
  { id: "forest", label: "Forest", ink: "#204e3e", paper: "#e6eee5" },
  { id: "cobalt", label: "Cobalt", ink: "#244297", paper: "#e9edf9" },
  { id: "ink", label: "Ink", ink: "#242329", paper: "#eeedea" },
];

const topics = [
  { pattern: /\b(coffee|bakery|food|meal|recipe|restaurant|cafe|kitchen)\w*\b/i, roots: ["Brew", "Table", "Savor", "Crumb", "Spice"], mark: "petal" },
  { pattern: /\b(money|budget|invest|bank|finance|payment|saving)\w*\b/i, roots: ["Ledger", "Vale", "Mint", "Vault", "Fund"], mark: "stack" },
  { pattern: /\b(learn|study|student|lesson|teach|school|course)\w*\b/i, roots: ["Quill", "Bloom", "Folio", "Clue", "Mentor"], mark: "spark" },
  { pattern: /\b(wellness|meditation|fitness|health|habit|sleep|mood)\w*\b/i, roots: ["Tempo", "Kindle", "Still", "Pulse", "Stride"], mark: "orbit" },
  { pattern: /\b(plant|garden|climate|recycl|sustain|nature|solar)\w*\b/i, roots: ["Fern", "Root", "Terra", "Moss", "Canopy"], mark: "petal" },
  { pattern: /\b(travel|trip|outdoor|hike|bike|bicycl|cycl|adventure|ride)\w*\b/i, roots: ["Trail", "Spoke", "Rove", "Roam", "Way"], mark: "compass" },
];
const suffixes = {
  Minimal: ["Form", "Field", "Line", "North", "Point", "Signal"],
  Playful: ["Pop", "Loop", "Buddy", "Fizz", "Pip", "Nest"],
  Bold: ["Forge", "Works", "Peak", "Shift", "Force", "Rise"],
};
const skip = new Set("a an the and for with from into your our their that this about makes make help helps helps we you users app startup platform tool business product people using small build".split(" "));
const markNotes = {
  orbit: "A ring in motion with an off-center dot.",
  petal: "Four rounded petals arranged around an open center.",
  spark: "A four-point mark with crisp, tapered edges.",
  stack: "Three offset layers with a shared diagonal edge.",
  compass: "A directional mark framed by an open ring.",
  arch: "A rounded arch built from two parallel strokes.",
};

export function hashText(text) {
  let hash = 2166136261;
  for (const letter of text) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
  return hash >>> 0;
}

export function cleanConcept(value) {
  if (typeof value?.name !== "string" || typeof value.note !== "string" || !marks.includes(value.mark)) return null;
  const name = value.name.trim().replace(/\s+/g, " ");
  const note = value.note.trim().replace(/\s+/g, " ");
  return name.length >= 2 && name.length <= 32 && note.length > 0 && note.length <= 180
    ? { name, note, mark: value.mark } : null;
}

export function localConcepts(brief, style, round = 0, excluded = []) {
  const topic = topics.find(({ pattern }) => pattern.test(brief));
  const words = brief.match(/\p{L}{3,}/gu) ?? [];
  const keywords = words.filter((word) => !skip.has(word.toLowerCase()))
    .slice(0, 4).map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase());
  const roots = [...new Set([...(topic?.roots ?? [...keywords, "Relay", "Lumen", "Cove", "Pact", "Vela"])])];
  const endings = suffixes[style] ?? suffixes.Minimal;
  const seed = hashText(brief.toLowerCase() + style);
  const start = (seed + round * 7) % (roots.length * endings.length);
  const used = new Set(excluded.map((name) => name.toLowerCase()));
  const results = [];

  for (let offset = 0; offset < roots.length * endings.length && results.length < 3; offset++) {
    const index = (start + offset) % (roots.length * endings.length);
    const root = roots[index % roots.length];
    const ending = endings[Math.floor(index / roots.length)];
    const name = (root.slice(0, 19) + " " + ending).trim();
    if (used.has(name.toLowerCase())) continue;
    const mark = results.length === 0 && topic ? topic.mark : marks[(seed + round + offset) % marks.length];
    results.push({ name, mark, note: markNotes[mark] });
    used.add(name.toLowerCase());
  }
  return results.length === 3 ? results : localConcepts(brief, style, round);
}
