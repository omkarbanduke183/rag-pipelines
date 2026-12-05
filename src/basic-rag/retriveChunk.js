import "dotenv/config";
import { QdrantClient } from "@qdrant/js-client-rest";

const collectionName = process.env.QDRANT_COLLECTION || "tech-people";
const vectorSize = 1536;
let qdrant;

function getQdrantClient() {
  if (!process.env.QDRANT_HOST) {
    throw new Error("Missing required environment variable: QDRANT_HOST");
  }

  if (!qdrant) {
    qdrant = new QdrantClient({
      url: process.env.QDRANT_HOST,
      apiKey: process.env.QDRANT_API_KEY || undefined,
      checkCompatibility: false,
    });
  }

  return qdrant;
}

export async function retrieveChunks(embedding, { limit = 3 } = {}) {
  if (!Array.isArray(embedding) || embedding.length !== vectorSize) {
    throw new TypeError(`Embedding must contain exactly ${vectorSize} values.`);
  }
  if (!Number.isInteger(limit) || limit <= 0 || limit > 100) {
    throw new RangeError("limit must be an integer between 1 and 100.");
  }

  try {
    return await getQdrantClient().query(collectionName, {
      query: embedding,
      with_payload: true,
      limit,
    });
  } catch (error) {
    throw new Error(
      `Failed to retrieve chunks from Qdrant collection "${collectionName}": ${error.message}`,
      { cause: error }
    );
  }
}

// Backward-compatible export for existing imports.
export const retriveChunks = retrieveChunks;
