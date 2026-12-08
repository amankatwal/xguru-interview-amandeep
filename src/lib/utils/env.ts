import { z } from "zod";

const nonEmptyEnvString = (name: string) =>
  z
    .string({ message: `Missing required environment variable: ${name}` })
    .trim()
    .min(1, `Missing required environment variable: ${name}`);

export class ServerConfigError extends Error {
  readonly code = "SERVER_CONFIG_ERROR";

  constructor(message: string) {
    super(message);
    this.name = "ServerConfigError";
  }
}

function assertServerSide() {
  if (typeof window !== "undefined") {
    throw new ServerConfigError(
      "Server environment configuration cannot be accessed in the browser.",
    );
  }
}

const openAIEnvSchema = z.object({
  OPENAI_API_KEY: nonEmptyEnvString("OPENAI_API_KEY"),
  OPENAI_MODEL: nonEmptyEnvString("OPENAI_MODEL"),
});

const tavilyEnvSchema = z.object({
  TAVILY_API_KEY: nonEmptyEnvString("TAVILY_API_KEY"),
});

export interface OpenAIEnv {
  apiKey: string;
  model: string;
}

export interface TavilyEnv {
  apiKey: string;
}

export function getOpenAIEnv(): OpenAIEnv {
  assertServerSide();
  const parsed = openAIEnvSchema.safeParse({
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_MODEL: process.env.OPENAI_MODEL,
  });

  if (!parsed.success) {
    throw new ServerConfigError(
      parsed.error.issues[0]?.message ?? "OpenAI configuration is incomplete.",
    );
  }

  return {
    apiKey: parsed.data.OPENAI_API_KEY,
    model: parsed.data.OPENAI_MODEL,
  };
}

export function getTavilyEnv(): TavilyEnv {
  assertServerSide();
  const parsed = tavilyEnvSchema.safeParse({
    TAVILY_API_KEY: process.env.TAVILY_API_KEY,
  });

  if (!parsed.success) {
    throw new ServerConfigError(
      parsed.error.issues[0]?.message ?? "Tavily configuration is incomplete.",
    );
  }

  return {
    apiKey: parsed.data.TAVILY_API_KEY,
  };
}

