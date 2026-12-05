import "dotenv/config";
import { QdrantClient } from "@qdrant/js-client-rest";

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
export async function retriveChunks(embedding) {
  const result = await getQdrantClient().query("tech-people", {
    query: embedding,
    with_payload: true,
    limit: 3,
  });

  return result;
}
