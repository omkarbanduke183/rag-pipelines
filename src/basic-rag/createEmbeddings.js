import OpenAI from "openai";
import "dotenv/config";

export async function createEmbeddings(chunks, { batchSize = 100 } = {}) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing required environment variable: OPENAI_API_KEY");
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  if (!Array.isArray(chunks) || chunks.length === 0) {
    throw new TypeError("Chunks must be a non-empty array.");
  }
  if (chunks.some((chunk) => typeof chunk !== "string" || !chunk.trim())) {
    throw new TypeError("Every chunk must be a non-empty string.");
  }
  if (!Number.isInteger(batchSize) || batchSize <= 0) {
    throw new RangeError("batchSize must be a positive integer.");
  }

  const embeddings = [];

  for (let start = 0; start < chunks.length; start += batchSize) {
    const batch = chunks.slice(start, start + batchSize);

    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: batch,
        dimensions: 1536,
        encoding_format: "float",
      });

      if (!Array.isArray(response.data) || response.data.length !== batch.length) {
        throw new Error("OpenAI returned an unexpected number of embeddings.");
      }

      embeddings.push(...response.data.map((item) => item.embedding));
    } catch (error) {
      throw new Error(`Failed to create embeddings for chunks ${start + 1}-${start + batch.length}: ${error.message}`, {
        cause: error,
      });
    }
  }

  return embeddings;
}
