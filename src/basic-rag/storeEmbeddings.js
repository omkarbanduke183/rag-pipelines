import "dotenv/config";
import { createHash } from "node:crypto";
import { QdrantClient } from "@qdrant/js-client-rest";

const vectorSize = 1536;
const collectionName = process.env.QDRANT_COLLECTION || "tech-people";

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

async function ensureCollection() {
  try {
    const { exists } = await getQdrantClient().collectionExists(collectionName);

    if (!exists) {
      await getQdrantClient().createCollection(collectionName, {
        vectors: { size: vectorSize, distance: "Cosine" },
      });
    }
  } catch (error) {
    throw new Error(
      `Failed to initialize Qdrant collection "${collectionName}": ${error.message}`,
      {
        cause: error,
      }
    );
  }
}

function createPointId(filePath, paragraphIndex) {
  const digest = createHash("sha256")
    .update(`${filePath}:${paragraphIndex}`)
    .digest("hex")
    .slice(0, 32);

  return `${digest.slice(0, 8)}-${digest.slice(8, 12)}-${digest.slice(
    12,
    16
  )}-${digest.slice(16, 20)}-${digest.slice(20)}`;
}

export async function storeEmbedding(
  documentChunks,
  filePath,
  embeddings,
  { batchSize = 100 } = {}
) {
  if (!Array.isArray(documentChunks) || documentChunks.length === 0) {
    throw new TypeError("documentChunks must be a non-empty array.");
  }
  if (typeof filePath !== "string" || !filePath.trim()) {
    throw new TypeError("filePath must be a non-empty string.");
  }
  if (!Array.isArray(embeddings) || embeddings.length !== documentChunks.length) {
    throw new Error("Each document chunk must have exactly one embedding.");
  }
  if (!Number.isInteger(batchSize) || batchSize <= 0) {
    throw new RangeError("batchSize must be a positive integer.");
  }

  await ensureCollection();

  for (let start = 0; start < documentChunks.length; start += batchSize) {
    const end = Math.min(start + batchSize, documentChunks.length);
    const points = [];

    for (let index = start; index < end; index += 1) {
      const vector = embeddings[index];
      if (!Array.isArray(vector) || vector.length !== vectorSize) {
        throw new Error(
          `Embedding ${index + 1} must contain ${vectorSize} values.`
        );
      }

      points.push({
        id: createPointId(filePath, index + 1),
        vector,
        payload: {
          text: documentChunks[index],
          filePath,
          paragraphIndex: index + 1,
        },
      });
    }

    try {
      await getQdrantClient().upsert(collectionName, { points });
    } catch (error) {
      throw new Error(
        `Failed to store Qdrant batch ${start + 1}-${end}: ${error.message}`,
        {
          cause: error,
        }
      );
    }
  }

  return {
    collectionName,
    stored: documentChunks.length,
  };
}
