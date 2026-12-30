# Soueast S05 AI worker (backup copy)

Cloudflare Worker `soueast-ai` — `https://soueast-ai.eghaegypt2025.workers.dev/`
This is the proxy the Soueast S05 app uses for its Gemini calls.

- The Gemini key is **not** in this code. It lives in the Worker as the secret `GEMINI_KEY`.
- Allowed origins (CORS): `https://soueast-s05.pages.dev`, `https://eghaegypt2025.github.io`
- Models: `gemini-3.8-flash`, with automatic fallback to `gemini-3.5-flash-lite` on 503 / 429.

Kept here as a recovery copy. The live Worker is edited in the Cloudflare dashboard
(Workers & Pages → soueast-ai → Edit code).
