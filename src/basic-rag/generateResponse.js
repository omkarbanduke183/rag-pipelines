import OpenAI from "openai";
import "dotenv/config";

const RAG_INSTRUCTIONS = `You are a factual RAG assistant.

Use only the supplied context to answer the user's question.
Do not use outside knowledge or invent missing facts.
If the context is insufficient, say: "I don't have enough information to answer that."
Keep the answer concise and well structured.
When multiple sources support the answer, mention all relevant paragraph citations.
Cite the source using the format: (filePath, paragraphIndex).
If no source supports the answer, do not invent a citation.`;

let openai;

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing required environment variable: OPENAI_API_KEY");
  }

  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return openai;
}

export async function generateResponse(query, context) {
  if (typeof query !== "string" || !query.trim()) {
    throw new TypeError("query must be a non-empty string.");
  }
  if (typeof context !== "string") {
    throw new TypeError("context must be a string.");
  }

  try {
    const response = await getOpenAIClient().responses.create({
      model: process.env.OPENAI_CHAT_MODEL || "gpt-4.1-mini",
      instructions: RAG_INSTRUCTIONS,
      input: `QUESTION:
${query.trim()}

CONTEXT:
${context.trim() || "No relevant context was retrieved."}`,
    });

    if (typeof response.output_text !== "string" || !response.output_text.trim()) {
      throw new Error("OpenAI returned no text response.");
    }

    return response.output_text.trim();
  } catch (error) {
    throw new Error(`Failed to generate a response: ${error.message}`, {
      cause: error,
    });
  }
}
