import { env } from '../../config/env.js';

/**
 * Gemini provider adapter. The rest of the app only depends on the
 * provider-neutral `generate({ system, message })` contract.
 */
export const geminiProvider = {
  name: 'gemini',
  isConfigured() {
    return Boolean(env.GEMINI_API_KEY);
  },
  async generate({ system, message }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      env.GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: message }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 350 },
        }),
      });

      if (!res.ok) {
        throw new Error(`Gemini request failed with status ${res.status}`);
      }

      const data = await res.json();
      return (
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text)
          .filter(Boolean)
          .join(' ')
          .trim() || ''
      );
    } finally {
      clearTimeout(timer);
    }
  },
};
