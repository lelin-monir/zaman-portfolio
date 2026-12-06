import { env } from '../../config/env.js';
import { geminiProvider } from './gemini.provider.js';

const providers = {
  gemini: geminiProvider,
};

export function getChatProvider() {
  return providers[env.CHAT_PROVIDER] || geminiProvider;
}
