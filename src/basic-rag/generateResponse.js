import OpenAI from "openai";
import "dotenv/config";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const RAG_INSTRUCTIONS = `You are a factual RAG assistant.

Use only the supplied context to answer the user's question.
Do not use outside knowledge or invent missing facts.
If the context is insufficient, say: "I don't have enough information to answer that."
Keep the answer concise and well structured.
If the answer lies in multiple paragraph please mention all of them in ref
When answering, cite the source using the format: (filePath, paragraphIndex).
If there are no relevant citations, do not invent them.`;

export async function generateResponse(query, context) {
  if (typeof query !== "string" || !query.trim()) {
    throw new TypeError("query must be a non-empty string.");
  }
  if (typeof context !== "string") {
    throw new TypeError("context must be a string.");
  }

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_CHAT_MODEL || "gpt-4.1-mini",
      instructions: RAG_INSTRUCTIONS,
      input: `QUESTION:
${query.trim()}

CONTEXT:
${context.trim() || "No relevant context was retrieved."}`,
    });

    return response.output_text;
  } catch (error) {
    throw new Error(`Failed to generate a response: ${error.message}`, {
      cause: error,
    });
  }


}
