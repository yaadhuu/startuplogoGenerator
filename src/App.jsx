import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine, ArrowRight, Bookmark, Check, ChevronRight, CircleHelp, Layers2,
  RotateCcw, Trash2,
} from "lucide-react";
import { cleanConcept, localConcepts, palettes, styles } from "../lib/concepts.js";
import { cleanArt } from "../lib/generative.js";
import { logoImage, logoSvg } from "../lib/logo.js";

const storageKey = "ozilly:shortlist:v1";
const examples = [
  "A bicycle repair service that brings the workshop to your doorstep.",
  "A study app that turns lecture notes into short quizzes for students.",
  "A neighborhood bakery that delivers fresh bread by bicycle.",
];
const exampleLabels = ["Bike repair", "Study app", "Bakery"];
const samples = [
  localConcepts(examples[0], "Minimal")[0],
  localConcepts(examples[1], "Minimal")[1],
  localConcepts(examples[2], "Minimal")[0],
];

function readShortlist() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(value)) return [];
    return value.filter((item) => cleanConcept(item?.concept) && styles.includes(item.style) &&
      palettes.some((palette) => palette.id === item.paletteId) && typeof item.brief === "string").slice(0, 12);
  } catch {
    return [];
  }
}

function savedId(item) {
  return JSON.stringify([item.concept.name, item.concept.mark, cleanArt(item.concept.art), item.concept.lockup, item.style, item.paletteId, item.transparent]);
}

function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function logoPng(svg) {
  return new Promise((resolve, reject) => {
    const picture = new Image();
    picture.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1440;
      canvas.height = 960;
      const context = canvas.getContext("2d");
      if (!context) return reject(new Error("Canvas unavailable"));
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png");
    };
    picture.onerror = reject;
    picture.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}

export default function App() {
  const [brief, setBrief] = useState("");
  const [style, setStyle] = useState("Minimal");
  const [paletteOverride, setPaletteOverride] = useState(null);
  const [transparent, setTransparent] = useState(false);
  const [result, setResult] = useState(null);
  const [index, setIndex] = useState(0);
  const [editedName, setEditedName] = useState(null);
  const [shortlist, setShortlist] = useState(readShortlist);
  const [showSaved, setShowSaved] = useState(false);
  const [providerAvailable, setProviderAvailable] = useState(false);
  const [mode, setMode] = useState("instant");
  const [downloadProgress, setDownloadProgress] = useState(null);
  const [pending, setPending] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [storageFailed, setStorageFailed] = useState(false);
  const running = useRef(null);
  const usage = useRef({ key: "", count: 0, names: [] });
  const resultsHeading = useRef(null);
  const shortlistHeading = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/concepts", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (!controller.signal.aborted) setProviderAvailable(data?.aiAvailable === true); })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(shortlist));
    } catch {
      setStorageFailed(true);
    }
  }, [shortlist]);

  useEffect(() => {
    if (showSaved) shortlistHeading.current?.focus();
  }, [showSaved]);

  const options = result?.concepts ?? samples;
  const original = options[index];
  const paletteId = paletteOverride ?? original.paletteId ?? "brick";
  const palette = palettes.find(({ id }) => id === paletteId);
  const concept = { ...original, name: editedName?.trim() || original.name };
  const entry = { brief: result?.brief ?? "", style, paletteId, transparent, concept };
  const isSaved = shortlist.some((item) => savedId(item) === savedId(entry));

  async function generate(event) {
    event.preventDefault();
    if (running.current) return;
    const trimmed = brief.trim();
    if (trimmed.length < 12) {
      setError("Add at least 12 characters so the name can reflect your business.");
      return;
    }
    setError("");
    setMessage("");
    const request = new AbortController();
    running.current = request;
    setPending(true);
    setDownloadProgress(mode === "browser" ? 0 : null);
    const key = JSON.stringify([trimmed.toLowerCase(), style]);
    if (usage.current.key !== key) usage.current = { key, count: 0, names: [] };
    const { count, names } = usage.current;
    let concepts = [];
    let source = "local";
    try {
      if (mode === "browser") {
        const { browserConcepts } = await import("./browserAi.js");
        concepts = await browserConcepts(trimmed, style, names, {
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(270000)]),
          progress: setDownloadProgress,
          round: count,
        });
        source = "browser";
      } else if (mode === "groq" && providerAvailable) {
        const response = await fetch("/api/concepts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ brief: trimmed, style, excluded: names.slice(-24) }),
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(16000)]),
        });
        if (!response.ok) throw new Error("AI unavailable");
        const data = await response.json();
        concepts = data.concepts.map(cleanConcept).filter(Boolean);
        source = "groq";
      }
      request.signal.throwIfAborted();
    } catch {
      if (request.signal.aborted) {
        setMessage("Generation canceled.");
        return;
      }
    } finally {
      running.current = null;
      setPending(false);
      setDownloadProgress(null);
    }

    if (concepts.length < 3) {
      const local = localConcepts(trimmed, style, count, [...names, ...concepts.map(({ name }) => name)]);
      if (mode !== "instant") setMessage(concepts.length
        ? "AI returned fewer than three valid concepts. The remaining concepts were generated in Instant mode."
        : "AI generation couldn’t finish. These three concepts were generated in Instant mode.");
      if (!concepts.length) source = "local";
      concepts = [...concepts, ...local].slice(0, 3);
    }
    usage.current = { key, count: count + 1, names: [...names, ...concepts.map(({ name }) => name)].slice(-24) };
    setResult({ concepts, brief: trimmed, source });
    setIndex(0);
    setEditedName(null);
    setPaletteOverride(null);
    requestAnimationFrame(() => resultsHeading.current?.focus());
  }

  function toggleSaved() {
    if (isSaved) {
      setShortlist((items) => items.filter((item) => savedId(item) !== savedId(entry)));
      setMessage("Removed from your shortlist.");
    } else {
      if (shortlist.length >= 12) {
        setMessage("Your shortlist is full. Remove a concept before saving another.");
        return;
      }
      setShortlist((items) => [entry, ...items]);
      setMessage("Saved to your shortlist.");
    }
  }

  function openSaved(item) {
    setBrief(item.brief);
    setStyle(item.style);
    setPaletteOverride(item.paletteId);
    setTransparent(item.transparent);
    setResult({ concepts: [item.concept], brief: item.brief, source: "saved" });
    setIndex(0);
    setEditedName(null);
    setShowSaved(false);
    requestAnimationFrame(() => resultsHeading.current?.focus());
  }

  async function download(format) {
    if (exporting) return;
    setExporting(true);
    const svg = logoSvg(concept, palette, style, transparent);
    const fileName = concept.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "ozilly-logo";
    try {
      const blob = format === "svg" ? new Blob([svg], { type: "image/svg+xml" }) : await logoPng(svg);
      saveFile(blob, fileName + "." + format);
      setMessage(format.toUpperCase() + " downloaded.");
    } catch {
      setMessage("The download couldn’t finish. Try again or use SVG.");
    } finally {
      setExporting(false);
    }
  }

  function loadExample(exampleIndex) {
    setBrief(examples[exampleIndex]);
    setError("");
  }

  function selectConcept(optionIndex) {
    if (optionIndex === index) return;
    setIndex(optionIndex);
    setEditedName(null);
    setPaletteOverride(null);
  }

  const displayTitle = !result ? "Example concepts" : result.source === "saved" ? "Saved concept" : "Your concepts";

  return (
    <>
      <header className="top">
        <div className="top-wrap">
          <a className="wordmark" href="./" aria-label="Ozilly home"><Layers2 size={21} aria-hidden="true" /> Ozilly</a>
          <button className="button secondary short-button" aria-expanded={showSaved}
            aria-controls="shortlist" onClick={() => setShowSaved(!showSaved)}>
            <Bookmark size={16} aria-hidden="true" /> Shortlist{shortlist.length ? " (" + shortlist.length + ")" : ""}
          </button>
        </div>
      </header>
      <main>
        <div className="intro">
          <h1>Name &amp; logo studio</h1>
          <p>Describe your startup, compare three directions, and make one yours.</p>
        </div>

        <section className="shortlist panel" id="shortlist" hidden={!showSaved} aria-labelledby="shortlist-title">
          <div className="shortlist-head">
            <h2 ref={shortlistHeading} tabIndex={-1} id="shortlist-title">Saved concepts</h2>
            <span>{shortlist.length} of 12</span>
          </div>
          <p>Saved in this browser.</p>
          {storageFailed && <p role="status">Browser storage is unavailable. Changes will last for this session.</p>}
          {shortlist.length === 0 ? <p>Use Save concept to add a logo to your shortlist.</p> :
            <ul className="saved-list">{shortlist.map((item) => (
              <li key={savedId(item)}>
                <button className="saved-entry" onClick={() => openSaved(item)}>
                  <img alt="" src={logoImage(item.concept, palettes.find(({ id }) => id === item.paletteId), item.style, item.transparent)} />
                  <span>{item.concept.name}</span><ChevronRight size={16} aria-hidden="true" />
                </button>
                <button className="icon-button" aria-label={"Remove " + item.concept.name} onClick={() => {
                  setShortlist((items) => items.filter((previous) => savedId(previous) !== savedId(item)));
                  setMessage("Removed from your shortlist.");
                }}><Trash2 size={16} aria-hidden="true" /></button>
              </li>
            ))}</ul>}
        </section>

        <div className="workspace">
          <form className="panel brief-panel" onSubmit={generate} aria-labelledby="brief-title">
            <h2 id="brief-title">Your brief</h2>
            <label htmlFor="brief">What are you building?</label>
            <textarea id="brief" rows="4" maxLength={500} value={brief} disabled={pending}
              aria-invalid={Boolean(error)} aria-describedby={error ? "brief-error" : undefined}
              onChange={(event) => { setBrief(event.target.value); setError(""); }}
              placeholder="A bicycle repair service that brings the workshop to your doorstep." />
            <div className="brief-meta">
              <span>{brief.length}/500</span>
            </div>
            {error && <p className="form-error" id="brief-error" role="alert">{error}</p>}
            <fieldset className="example-group" disabled={pending}>
              <legend>Try an example</legend>
              <div className="example-options">
                {exampleLabels.map((label, exampleIndex) => (
                  <button key={label} type="button" onClick={() => loadExample(exampleIndex)}>{label}</button>
                ))}
              </div>
            </fieldset>
            <fieldset className="style-group" disabled={pending}>
              <legend>Logo style</legend>
              <div className="style-options">
                {styles.map((option) => <button type="button" key={option} aria-pressed={style === option}
                  onClick={() => setStyle(option)}>{option}</button>)}
              </div>
            </fieldset>
            <button className="button primary generate" disabled={pending} type="submit">
              {pending ? (Number.isInteger(downloadProgress) ? "Downloading model…" : "Generating…") :
                result?.brief === brief.trim() ? "Generate more" : "Generate concepts"}
              {result?.brief === brief.trim() ? <RotateCcw size={16} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
            </button>
            {pending && <div className="generation-status">
              {Number.isInteger(downloadProgress) && <progress value={downloadProgress} max="100" aria-label="Model download progress" />}
              <button type="button" className="text-button" onClick={() => running.current?.abort()}>Cancel</button>
            </div>}
            <details className="generation-settings">
              <summary>Generation settings</summary>
              <label className="mode-label" htmlFor="generation-mode">Generation mode
                <select id="generation-mode" value={mode} disabled={pending} onChange={(event) => setMode(event.target.value)}>
                  <option value="instant">Instant concepts</option>
                  <option value="browser">Browser AI · SmolLM2</option>
                  {providerAvailable && <option value="groq">Hosted AI · Groq</option>}
                </select>
              </label>
              {mode === "browser" && <p className="mode-note">AI picks the name for each direction on your device. The first run downloads about 105 MB.</p>}
              {mode === "groq" && <p className="mode-note">Your brief is sent to Groq for naming ideas.</p>}
            </details>
          </form>

          <section className="panel result-panel" aria-labelledby="result-title" aria-busy={pending}>
            <div className="result-head">
              <div>
                <h2 id="result-title" ref={resultsHeading} tabIndex={-1}>{displayTitle}</h2>
                {result?.source === "browser" && <p>Names selected with on-device AI.</p>}
                {result?.source === "groq" && <p>Concepts assisted by Groq.</p>}
              </div>
              <button className="button secondary save" aria-pressed={isSaved} onClick={toggleSaved}>
                {isSaved ? <Check size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
                {isSaved ? "Saved" : "Save concept"}
              </button>
            </div>
            {options.length > 1 && <div className="concept-options" role="group" aria-label={result ? "Generated concepts" : "Example concepts"}>
              {options.map((option, optionIndex) => {
                const swatch = palettes.find(({ id }) => id === option.paletteId) ?? palette;
                return (
                  <button type="button" key={option.name} aria-pressed={index === optionIndex} aria-label={option.name}
                    onClick={() => selectConcept(optionIndex)}>
                    <img src={logoImage(option, swatch, style, false)} width="960" height="640" alt="" />
                    <span className="concept-caption">{option.name}</span>
                    {index === optionIndex && <Check size={14} className="option-check" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>}
            <div className={"logo-stage" + (transparent ? " transparent" : "")}
              style={{ "--canvas": transparent ? undefined : palette.paper }}>
              <img alt={concept.name + " logo"} src={logoImage(concept, palette, style, transparent)} width="960" height="640" />
            </div>
            <p className="logo-note">{concept.note}</p>
            <div className="editor">
              <label className="name-label" htmlFor="brand-name">Name
                <input id="brand-name" maxLength={32} value={editedName ?? original.name}
                  onChange={(event) => setEditedName(event.target.value)} />
              </label>
              <fieldset className="palette">
                <legend>Palette</legend>
                <div className="swatches">
                  {palettes.map((option) => <button type="button" key={option.id} aria-label={option.label}
                    title={option.label} aria-pressed={option.id === paletteId}
                    style={{ "--swatch": option.ink }} onClick={() => setPaletteOverride(option.id)}>
                    {option.id === paletteId && <Check size={15} aria-hidden="true" />}
                  </button>)}
                </div>
              </fieldset>
            </div>
            <div className="export-row">
              <label className="checkbox"><input type="checkbox" checked={transparent}
                onChange={(event) => setTransparent(event.target.checked)} /> Transparent background</label>
              <div className="export-buttons">
                <button className="button secondary" disabled={exporting} onClick={() => download("svg")}>
                  <ArrowDownToLine size={16} aria-hidden="true" /> SVG
                </button>
                <button className="button secondary" disabled={exporting} onClick={() => download("png")}>
                  <ArrowDownToLine size={16} aria-hidden="true" /> PNG
                </button>
              </div>
            </div>
          </section>
        </div>
        <p className="activity" role="status">{message}</p>
        <footer><CircleHelp size={15} aria-hidden="true" /> Check name and trademark availability before using a concept.</footer>
      </main>
    </>
  );
}
