import { Wllama } from "@wllama/wllama";
import wasm from "@wllama/wllama/esm/wasm/wllama.wasm?url";
import { browserPrompt, browserGrammar, readBrowserConcepts } from "../lib/generative.js";

const modelUrl = "https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/09816acd5d99df7be770d85ea30822623dab342c/SmolLM2-135M-Instruct-Q4_K_M.gguf";
let loadedModel;

export async function browserConcepts(brief, style, excluded, { signal, progress }) {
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
  const ideas = [];
  for (let pass = 0; pass < 2 && ideas.length < 3; pass++) {
    const used = [...excluded, ...ideas.map(({ name }) => name)];
    const response = await loadedModel.createCompletion({
      prompt: browserPrompt(brief, style, used),
      grammar: browserGrammar,
      max_tokens: 110,
      temperature: pass ? 0.9 : 0.72,
      abortSignal: signal,
    });
    signal.throwIfAborted();
    ideas.push(...readBrowserConcepts(response.choices[0]?.text ?? "", used));
  }
  return ideas.slice(0, 3);
}
