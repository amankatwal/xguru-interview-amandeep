import { createOpenAI } from "@ai-sdk/openai";
import { getOpenAIEnv } from "@/lib/utils/env";

/**
 * Returns a configured OpenAI language model instance using server-only
 * environment variables validated at invocation time.
 */
export function getOpenAIModel() {
  const { apiKey, model } = getOpenAIEnv();
  const client = createOpenAI({ apiKey });
  return client(model);
}

