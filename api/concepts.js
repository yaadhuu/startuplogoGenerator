import { localConcepts, styles } from "../lib/concepts.js";
import { brandMessages, brandResponseFormat, readGeneratedConcepts } from "../lib/generative.js";

class InputError extends Error {}

async function bodyOf(request) {
  const contentType = request.headers["content-type"] ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) throw new InputError();
  if (request.body !== undefined) {
    return typeof request.body === "string" ? JSON.parse(request.body) : request.body;
  }
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 8000) throw new InputError();
  }
  return JSON.parse(raw);
}

export function conceptsRoute(getKey) {
  return async (request, response) => {
    function send(status, data) {
      response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      response.end(JSON.stringify(data));
    }

    const apiKey = getKey();
    if (request.method === "GET") return send(200, { aiAvailable: Boolean(apiKey) });
    if (request.method !== "POST") {
      response.setHeader("Allow", "GET, POST");
      return send(405, { error: "Method not allowed." });
    }
    if (!apiKey) return send(503, { error: "AI naming is currently unavailable." });

    let payload;
    try {
      payload = await bodyOf(request);
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof InputError) return send(400, { error: "Use a valid JSON brief." });
      return send(400, { error: "The brief could not be read." });
    }
    const { brief, style, excluded } = payload ?? {};
    if (typeof brief !== "string" || brief.trim().length < 12 || brief.trim().length > 500 ||
      !styles.includes(style) || !Array.isArray(excluded) ||
      excluded.length > 24 || excluded.some((name) => typeof name !== "string" || name.length > 32)) {
      return send(400, { error: "Use a brief of 12–500 characters and a valid logo style." });
    }

    const directions = localConcepts(brief.trim(), style, 0, excluded);
    try {
      const result = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          max_completion_tokens: 1300,
          reasoning_effort: "low",
          messages: brandMessages(brief.trim(), style, excluded, directions),
          response_format: brandResponseFormat,
        }),
      });
      if (!result.ok) return send(502, { error: "AI naming is temporarily unavailable." });
      const envelope = await result.json();
      const concepts = readGeneratedConcepts(envelope.choices?.[0]?.message?.content, excluded, directions);
      if (concepts.length < 3) return send(502, { error: "AI naming returned incomplete concepts." });
      return send(200, { concepts });
    } catch {
      return send(502, { error: "AI naming is temporarily unavailable." });
    }
  };
}

export default conceptsRoute(() => process.env.GROQ_API_KEY);
