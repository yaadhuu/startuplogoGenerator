export const styles = ["Minimal", "Playful", "Bold"];
export const palettes = [
  { id: "brick", label: "Brick", ink: "#8e3329", paper: "#f4e5dd" },
  { id: "forest", label: "Forest", ink: "#204e3e", paper: "#e6eee5" },
  { id: "cobalt", label: "Cobalt", ink: "#244297", paper: "#e9edf9" },
  { id: "ink", label: "Ink", ink: "#242329", paper: "#eeedea" },
  { id: "plum", label: "Plum", ink: "#593765", paper: "#f0e7f2" },
  { id: "sand", label: "Sand", ink: "#553c20", paper: "#f3e4c8" },
];

const fields = [
  {
    clues: /\b(?:bicycl\w*|cyclist\w*|bike\w*|biking|cycling|spokes?)\b/gi,
    directions: [
      ["wheel", "Wheel", "cobalt", "A wheel with open spokes signals cycling at a glance.", ["Spoke Bench", "Hub & Rim", "The Spoke Shop"], ["Rim", "Spoke"]],
      ["chain", "Link", "ink", "Two interlocking links refer to the bicycle drivetrain.", ["Chaincraft", "Linksmith", "Chain House"], ["Chain", "Link"]],
      ["route", "Route", "forest", "A rising route ends at a destination marker.", ["Rolling Route", "Cycle Circuit", "Rideways"], ["Ride", "Cycle"]],
    ],
  },
  {
    clues: /\b(?:bread\w*|baker\w*|pastr\w*|sourdough|bak\w*|croissants?|loaves|loaf)\b/gi,
    directions: [
      ["loaf", "Loaf", "brick", "Three scoring cuts give the mark the silhouette of a fresh loaf.", ["Crust & Crumb", "Loaf House", "Crumbsmith"], ["Loaf", "Crumb"]],
      ["wheat", "Grain", "sand", "A single stalk connects the identity to the ingredients.", ["Golden Grain", "Flour Lane", "Wheat & Hearth"], ["Grain", "Flour"]],
      ["oven", "Oven", "ink", "An arched oven and a small flame suggest a traditional bakery hearth.", ["Hearth Batch", "Oven Kin", "First Bake"], ["Oven", "Hearth"]],
    ],
  },
  {
    clues: /\b(?:coffee|caf[eé]|espresso|roast\w*|barista\w*|cold brew|beans?)\b/gi,
    directions: [
      ["cup", "Cup", "sand", "A cup and saucer reference the finished drink.", ["Cup & Kettle", "First Pour", "Kind Cup"], ["Cup", "Pour"]],
      ["bean", "Bean", "brick", "The curved seam gives the bean a recognizable silhouette.", ["Roast Kin", "Bean & Ember", "Brewsmith"], ["Roast", "Bean"]],
      ["steam", "Steam", "ink", "Three rising strokes suggest the aroma of a fresh brew.", ["Brew House", "Daily Drip", "Wake Roast"], ["Brew", "Drip"]],
    ],
  },
  {
    clues: /\b(?:budget\w*|financ\w*|saving\w*|payment\w*|bank\w*|invest\w*|cash|money|invoice\w*|expense\w*)\b/gi,
    directions: [
      ["ledger", "Ledger", "forest", "Ruled entries make the mark read as a ledger.", ["Ledgerwise", "Clear Ledger", "Balance Book"], ["Ledger", "Balance"]],
      ["bars", "Growth", "cobalt", "Ascending bars suggest tracking progress over time.", ["Marginrise", "Ahead Balance", "Steady Sum"], ["Margin", "Sum"]],
      ["vault", "Vault", "ink", "A double-sided vault dial suggests safekeeping.", ["Penny Vault", "Reserve Lane", "Lockbox"], ["Vault", "Reserve"]],
    ],
  },
  {
    clues: /\b(?:learn\w*|stud(?:y\w*|ent\w*|ies)|teach\w*|school\w*|lesson\w*|quiz\w*|lecture\w*|revision|flashcards?)\b/gi,
    directions: [
      ["book", "Pages", "cobalt", "An open book signals learning and reference.", ["Page & Practice", "Study Folio", "Lessonleaf"], ["Page", "Study"]],
      ["cards", "Practice", "plum", "Two offset cards suggest a desk of revision prompts.", ["Recall Deck", "Quick Recall", "Quizfolio"], ["Recall", "Quiz"]],
      ["steps", "Progress", "forest", "Three blocks make a compact symbol for steady progress.", ["Lesson Ladder", "Learnstep", "Study Steps"], ["Lesson", "Learn"]],
    ],
  },
  {
    clues: /\b(?:garden\w*|plant\w*|seed\w*|sustain\w*|recycl\w*|climate|solar|nature|compost\w*)\b/gi,
    directions: [
      ["sprout", "Sprout", "forest", "Two leaves grow out of a single stem.", ["Seed & Soil", "Rootward", "Sproutpatch"], ["Seed", "Root"]],
      ["sun", "Sun", "sand", "A low sun and horizon reference daylight and the growing season.", ["Sunplot", "Day Garden", "Sun Acre"], ["Sun", "Plot"]],
      ["canopy", "Canopy", "ink", "An outlined crown and trunk form a compact tree.", ["Canopy Yard", "Little Grove", "Fern Works"], ["Canopy", "Grove"]],
    ],
  },
  {
    clues: /\b(?:sleep\w*|meditat\w*|therap\w*|mindful\w*|wellness|stress\w*|health\w*|anxiety|fitness|workout\w*|training|habit\w*|mood\w*)\b/gi,
    directions: [
      ["breathe", "Rhythm", "plum", "A slow, continuous wave suggests a repeatable rhythm.", ["Quiet Rhythm", "Steady Hour", "Softer Pace"], ["Rhythm", "Pace"]],
      ["pulse", "Pulse", "forest", "A single bent line suggests a heartbeat or a change in tempo.", ["Pulse Path", "Steady Beat", "Well Tempo"], ["Pulse", "Tempo"]],
      ["balance", "Balance", "sand", "Three shapes rest on one baseline in visual balance.", ["Still Point", "Restwell", "Even Ground"], ["Still", "Rest"]],
    ],
  },
  {
    clues: /\b(?:travel\w*|camp\w*|hike\w*|hiking|trail\w*|backpack\w*|outdoor\w*|trip\w*|adventur\w*)\b/gi,
    directions: [
      ["peaks", "Peaks", "forest", "Angular peaks form a recognizable outdoor silhouette.", ["Ridgebound", "Peak & Pass", "High Trail"], ["Ridge", "Peak"]],
      ["compass", "Bearing", "ink", "An open compass ring gives the mark a clear direction.", ["True Bearing", "Waypoint House", "Northbound"], ["Bearing", "Way"]],
      ["trail", "Trail", "cobalt", "A switchback between two points suggests a route in the field.", ["Roam Route", "Trail Kin", "Pass & Path"], ["Roam", "Trail"]],
    ],
  },
  {
    clues: /\b(?:music\w*|audio\w*|podcast\w*|recording\w*|sound\w*|playlist\w*|songs?|beats?|musician\w*)\b/gi,
    directions: [
      ["wave", "Waveform", "cobalt", "Five bars trace the amplitude of a sound signal.", ["Signal Room", "Wavehouse", "Sound Lane"], ["Signal", "Sound"]],
      ["record", "Record", "ink", "Concentric grooves suggest a pressed record.", ["Groove Press", "Side One", "Groove Story"], ["Groove", "Record"]],
      ["play", "Playback", "plum", "An open play shape gives the identity a clear audio cue.", ["Track & Tone", "Earshot Studio", "Tonecast"], ["Track", "Tone"]],
    ],
  },
  {
    clues: /\b(?:photo\w*|camera\w*|portrait\w*|wedding\w*|videograph\w*)\b/gi,
    directions: [
      ["aperture", "Aperture", "ink", "An iris-shaped mark points to image-making.", ["Aperture House", "Lightframe", "Glass & Grain"], ["Light", "Aperture"]],
      ["frame", "Viewfinder", "plum", "Four framing corners reference a camera’s viewfinder.", ["Framefolk", "Frame & Vow", "Stillframe Studio"], ["Frame", "Still"]],
      ["shutter", "Shutter", "sand", "A single flash and frame recall the moment of capture.", ["Afterlight Studio", "Shutter Club", "Bright Still"], ["Shutter", "Flash"]],
    ],
  },
  {
    clues: /\b(?:dog\w*|pupp\w*|kitten\w*|cats?|pets?|groom\w*|veterinar\w*)\b/gi,
    directions: [
      ["paw", "Paw", "brick", "A paw print gives the mark an immediate animal cue.", ["Paw & Pantry", "Pawprint House", "Good Paws"], ["Paw", "Paws"]],
      ["collar", "Tag", "cobalt", "A rounded collar tag makes an emblem that works at small sizes.", ["Tagalong", "Tag & Tail", "Collar Club"], ["Tag", "Tail"]],
      ["bowl", "Bowl", "forest", "A simple dish refers to daily care and feeding.", ["Bowl & Bond", "Kind Kennel", "Happy Bowl"], ["Bowl", "Kennel"]],
    ],
  },
  {
    clues: /\b(?:restaurant\w*|meals?|cater\w*|recipes?|food\w*|dining|cook\w*|kitchen\w*)\b/gi,
    directions: [
      ["plate", "Plate", "brick", "A rim and center form the silhouette of a plate.", ["Second Serving", "Plate & Table", "Daily Dish"], ["Plate", "Dish"]],
      ["pan", "Skillet", "ink", "A skillet in profile signals cooking.", ["Skillet House", "Pantry Kin", "The Cookbench"], ["Skillet", "Pantry"]],
      ["steam", "Steam", "sand", "Rising strokes suggest a meal served hot.", ["Table & Thyme", "Warm Table", "Supper Lane"], ["Supper", "Table"]],
    ],
  },
];

const stopWords = new Set("a an our your the and for who with from into that this want about makes make help helps users people app web website startup brand platform small mobile online simple company business service tool build every using based powered lets their best new designed create local modern clean minimalist playful bold logo matching connects connecting comes bring brings matches".split(" "));
const genericMarks = ["orbit", "petal", "spark", "stack", "arch", "compass", "route", "steps", "canopy"];
const focuses = [
  [/\b(?:repair\w*|fix\w*|tune[- ]?up\w*|mechanic\w*)\b/i, ["Bench", "Workshop", "Rescue"]],
  [/\b(?:deliver\w*|doorstep\w*|courier\w*)\b/i, ["Run", "Doorstep", "Dispatch"]],
  [/\b(?:rent\w*|shar(?:e|ing))\b/i, ["Share", "Hire", "Commons"]],
  [/\b(?:track\w*|log\w*|monitor\w*)\b/i, ["Log", "Watch", "Trace"]],
  [/\b(?:quiz\w*|flashcards?|practice|recall)\b/i, ["Practice", "Recall", "Drill"]],
  [/\b(?:subscription\w*|month\w*|weekly)\b/i, ["Club", "Weekly", "Box"]],
  [/\b(?:famil\w*|kid\w*|child\w*)\b/i, ["Family", "Junior", "Together"]],
];

const existingMarks = ["orbit", "petal", "spark", "stack", "compass", "arch"];
export const marks = [...new Set([...existingMarks, "monogram", "wordmark", ...fields.flatMap(({ directions }) => directions.map(([mark]) => mark))])];
export const lockups = ["stacked", "horizontal", "wordmark"];

export function hashText(text) {
  let hash = 2166136261;
  for (const letter of text) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
  return hash >>> 0;
}

export function cleanConcept(value) {
  if (typeof value?.name !== "string" || typeof value.note !== "string" || !marks.includes(value.mark)) return null;
  const name = value.name.trim().replace(/\s+/g, " ");
  const note = value.note.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 32 || !note || note.length > 180) return null;
  const direction = typeof value.direction === "string" && value.direction.length <= 24 ? value.direction : undefined;
  const paletteId = palettes.some(({ id }) => id === value.paletteId) ? value.paletteId : undefined;
  const lockup = lockups.includes(value.lockup) ? value.lockup : undefined;
  return { name, note, mark: value.mark, ...(direction && { direction }), ...(paletteId && { paletteId }), ...(lockup && { lockup }) };
}

function briefWords(brief, context = false) {
  return [...new Set((brief.toLowerCase().match(/\p{L}[\p{L}\p{M}]{2,}/gu) ?? [])
    .filter((word) => word.length <= 18 && !stopWords.has(word) && (!context || !fields.some(({ clues }) => Boolean(word.match(clues)))))
    .map((word) => word.replace(/^\p{L}/u, (letter) => letter.toUpperCase())))].slice(0, 12);
}

function generalDirections(brief) {
  const words = briefWords(brief);
  const [lead = "Open", second = "Kindred", third = "Outline"] = words;
  const symbol = genericMarks[hashText(lead) % genericMarks.length];
  return [
    ["monogram", "Monogram", "ink", "A letterform drawn from the name gives the brand a compact signature.", [lead + " Works", second + " House", lead + " & " + second], [lead, second]],
    [symbol, "Symbol", "forest", "An abstract symbol gives the name a distinct silhouette.", [second + " Bridge", third + " & " + lead, lead + " Junction"], [second, third]],
    ["wordmark", "Wordmark", "plum", "A type-led identity puts the name front and center.", [third + " Studio", lead + " Bureau", second + " Collective"], [third, lead]],
  ];
}

export function localConcepts(brief, style, round = 0, excluded = []) {
  const field = fields.map((item) => ({ item, score: new Set(brief.toLowerCase().match(item.clues)).size }))
    .sort((a, b) => b.score - a.score)[0];
  const directions = field.score ? field.item.directions : generalDirections(brief);
  const context = briefWords(brief, Boolean(field.score)).filter((word) => word.length <= 13);
  const used = new Set(excluded.map((name) => name.toLowerCase()));
  const variant = style === "Playful" ? 1 : style === "Bold" ? 2 : 0;
  const focus = focuses.find(([pattern]) => pattern.test(brief))?.[1];

  return directions.map(([mark, direction, paletteId, note, names, roots], index) => {
    const qualifiers = [...context, "House", "Co", "Quarter", "Workshop", "Union", "Press", "Room", "Company"];
    const focused = focus ? [roots[variant % roots.length] + " " + focus[index]] : [];
    const shortlist = [
      ...focused, ...names,
      ...qualifiers.flatMap((word) => [roots[0] + " " + word, word + " " + roots[1]]),
    ].filter((name) => name.length <= 32 && new Set(name.toLowerCase().split(" ")).size > 1);
    const start = (round + (focus ? 0 : variant)) % shortlist.length;
    const ordered = [...shortlist.slice(start), ...shortlist.slice(0, start)];
    const name = ordered.find((value) => !used.has(value.toLowerCase())) ?? ordered[0];
    used.add(name.toLowerCase());
    const lockup = mark === "wordmark" ? "wordmark" : index === 1 ? "horizontal" : "stacked";
    return { name, mark, direction, paletteId, note, lockup };
  });
}
