import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine, Bookmark, Check, ChevronRight, CircleHelp, Layers2,
  RotateCcw, Sparkles, Trash2,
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
const sample = {
  name: "Spoke & Field",
  mark: "compass",
  note: "A directional mark framed by an open ring.",
};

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
  return JSON.stringify([item.concept.name, item.concept.mark, cleanArt(item.concept.art), item.style, item.paletteId, item.transparent]);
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
  const [paletteId, setPaletteId] = useState("brick");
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
  const exampleIndex = useRef(0);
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

  const palette = palettes.find(({ id }) => id === paletteId);
  const original = result?.concepts[index] ?? sample;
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
        concepts = data.concepts.flatMap((item) => {
          const concept = cleanConcept(item);
          const art = cleanArt(item?.art);
          return concept && art ? [{ ...concept, art }] : [];
        });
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
    setPaletteId(item.paletteId);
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

  function loadExample() {
    setBrief(examples[exampleIndex.current++ % examples.length]);
    setError("");
  }

  const displayTitle = !result ? "Example concept" : result.source === "saved" ? "Saved concept" : "Your logo concept";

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
          <h1>Give your idea a name.</h1>
          <p>Generate startup names, customize a logo, and download it as SVG or PNG.</p>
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
            <textarea id="brief" rows="5" maxLength={500} value={brief} disabled={pending}
              aria-invalid={Boolean(error)} aria-describedby={error ? "brief-error" : undefined}
              onChange={(event) => { setBrief(event.target.value); setError(""); }}
              placeholder="A bicycle repair service that brings the workshop to your doorstep." />
            <div className="brief-meta">
              <button type="button" className="text-button" onClick={loadExample} disabled={pending}>Try an example</button>
              <span>{brief.length}/500</span>
            </div>
            {error && <p className="form-error" id="brief-error" role="alert">{error}</p>}
            <fieldset className="style-group" disabled={pending}>
              <legend>Logo style</legend>
              <div className="style-options">
                {styles.map((option) => <button type="button" key={option} aria-pressed={style === option}
                  onClick={() => setStyle(option)}>{option}</button>)}
              </div>
            </fieldset>
            <label className="mode-label" htmlFor="generation-mode">Generation mode
              <select id="generation-mode" value={mode} disabled={pending} onChange={(event) => setMode(event.target.value)}>
                <option value="instant">Instant concepts</option>
                <option value="browser">Browser AI · SmolLM2</option>
                {providerAvailable && <option value="groq">Hosted AI · Groq</option>}
              </select>
            </label>
            {mode === "browser" && <p className="mode-note">The first run downloads about 105 MB. Your brief stays on this device.</p>}
            {mode === "groq" && <p className="mode-note">Your brief is sent to Groq to generate names and logo artwork.</p>}
            <button className="button primary generate" disabled={pending} type="submit">
              {result?.brief === brief.trim() ? <RotateCcw size={17} aria-hidden="true" /> : <Sparkles size={17} aria-hidden="true" />}
              {pending ? (Number.isInteger(downloadProgress) ? "Downloading model…" : "Generating…") :
                result?.brief === brief.trim() ? "Generate more" : "Generate concepts"}
            </button>
            {pending && <div className="generation-status">
              {Number.isInteger(downloadProgress) && <progress value={downloadProgress} max="100" aria-label="Model download progress" />}
              <button type="button" className="text-button" onClick={() => running.current?.abort()}>Cancel</button>
            </div>}
          </form>

          <section className="panel result-panel" aria-labelledby="result-title" aria-busy={pending}>
            <div className="result-head">
              <div>
                <h2 id="result-title" ref={resultsHeading} tabIndex={-1}>{displayTitle}</h2>
                {concept.art && result.source === "browser" && <p>AI selected the name and generated the mark on this device.</p>}
                {concept.art && result.source === "groq" && <p>Name and mark generated with Groq.</p>}
              </div>
              <button className="button secondary save" aria-pressed={isSaved} onClick={toggleSaved}>
                {isSaved ? <Check size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
                {isSaved ? "Saved" : "Save concept"}
              </button>
            </div>
            <div className={"logo-stage" + (transparent ? " transparent" : "")}>
              <img alt={concept.name + " logo"} src={logoImage(concept, palette, style, transparent)} width="960" height="640" />
            </div>
            {result && result.concepts.length > 1 && <div className="concept-options" role="group" aria-label="Generated concepts">
              {result.concepts.map((option, optionIndex) => (
                <button type="button" key={option.name} aria-pressed={index === optionIndex}
                  onClick={() => { setIndex(optionIndex); setEditedName(null); }}>{option.name}</button>
              ))}
            </div>}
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
                    style={{ "--swatch": option.ink }} onClick={() => setPaletteId(option.id)}>
                    {option.id === paletteId && <Check size={15} aria-hidden="true" />}
                  </button>)}
                </div>
              </fieldset>
            </div>
            <p className="logo-note">{concept.note}</p>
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
