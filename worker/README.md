# Soueast S05 AI worker (backup copy)

Cloudflare Worker `soueast-ai` — `https://soueast-ai.eghaegypt2025.workers.dev/`
This is the proxy the Soueast S05 app uses for its Gemini calls.

- The Gemini key is **not** in this code. It lives in the Worker as the secret `GEMINI_KEY`.
- Allowed origins (CORS): `https://soueast-s05.pages.dev`, `https://eghaegypt2025.github.io`
- Models: `gemini-3-flash-preview`, with automatic fallback to `gemini-3.5-flash-lite` on 503 / 429.

Model notes (tested 2026-12-30 with this key, free tier):
- `gemini-3.8-flash`, `3.7-flash`, `3.6-flash`, `3.5-flash`, `gemini-flash-latest` returned 503 "high demand".
- Pro models (`gemini-3.1-pro-preview`, `gemini-2.5-pro`) returned 429 quota on the free tier.
- `gemini-2.5-flash` answers but is served as `gemini-3.5-flash-lite`, so it is not useful as a stronger primary.

Kept here as a recovery copy. The live Worker is edited in the Cloudflare dashboard
(Workers & Pages → soueast-ai → Edit code).
