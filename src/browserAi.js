import { Wllama } from "@wllama/wllama";
import wasm from "@wllama/wllama/esm/wasm/wllama.wasm?url";
import { browserOptions, browserPrompt, browserGrammar, readBrowserConcepts } from "../lib/generative.js";

const modelUrl = "https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/09816acd5d99df7be770d85ea30822623dab342c/SmolLM2-135M-Instruct-Q4_K_M.gguf";
let loadedModel;

export async function browserConcepts(brief, style, excluded, { signal, progress, round = 0 }) {
  signal.throwIfAborted();
  if (!loadedModel) {
    const model = new Wllama({ default: wasm }, { logger: { debug() {}, log() {}, warn() {}, error() {} } });
    model.setCompat(null);
    try {
      await model.loadModelFromUrl(modelUrl, {
        signal,
        n_threads: 1,
        n_ctx: 1024,
        n_gpu_layers: 0,
        retries: 1,
        progressCallback: ({ loaded, total }) => progress(total ? Math.min(99, Math.round(loaded / total * 100)) : 0),
      });
      loadedModel = model;
    } catch (error) {
      await model.exit().catch(() => {});
      throw error;
    }
  }
  signal.throwIfAborted();
  progress(null);
  const candidates = browserOptions(brief, style, round, excluded);
  const response = await loadedModel.createCompletion({
    prompt: browserPrompt(brief, style, candidates),
    grammar: browserGrammar,
    max_tokens: 8,
    temperature: 0.7,
    abortSignal: signal,
  });
  signal.throwIfAborted();
  return readBrowserConcepts(response.choices[0]?.text ?? "", candidates);
}
