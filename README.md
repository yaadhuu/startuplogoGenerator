# Ozilly

Ozilly turns a startup brief into three editable name and logo concepts. Compare concepts, edit the name and palette, save a browser shortlist, and export a 960 × 640 SVG or 1440 × 960 PNG with an optional transparent background.

## Generation modes

- **Instant concepts** uses wording and business-category signals from the brief to choose three directions, each with its own name, vector mark and suggested palette. Unrecognized business categories get a monogram, an abstract symbol and a wordmark drawn from keywords. It requires no model download or API key.
- **Browser AI** runs [SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct) through [wllama](https://github.com/ngxson/wllama). The first use downloads about 105 MB of [quantized model weights](https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF). The brief stays in the browser. The model selects the name for each of the three brief-led logo directions. Devices without the required WebAssembly support can use Instant mode.
- **Hosted AI** appears when a fresh server-side `GROQ_API_KEY` is configured. In this mode only, Ozilly sends the brief and visual directions to Groq to generate names. Copy `.env.example` to `.env` locally, or set the environment variable in Vercel.

Generation falls back to Instant concepts if an AI request fails or returns too few valid results. Any valid AI concepts are retained and the fallback is disclosed in the UI. The previous prototype's exposed credential should be revoked in the provider console.

## Run locally

Use Node.js 22.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
```

## Deploy

Vercel builds the Vite site with `npm run build`, serves `dist`, and provides `/api/concepts` for optionally configured Groq. Browser AI and Instant mode require no environment variables. The model weights are downloaded by the browser and are excluded from the application bundle.

The earlier Streamlit demo history stays in the repository for reference and is excluded from deployment.
