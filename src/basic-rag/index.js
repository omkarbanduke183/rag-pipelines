import "dotenv/config";
import { loadDocument } from "./loadDocument.js";
import { chunkDocument } from "./chunkDocument.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { storeEmbedding } from "./storeEmbeddings.js";

const filePath = process.argv[2] || "./src/docs/samAltman.txt";

async function main() {
  console.log(`Loading document: ${filePath}`);

  const data = await loadDocument(filePath);
  const documentChunks = chunkDocument(data);

  if (documentChunks.length === 0) {
    throw new Error("No text chunks were created from the document.");
  }

  console.log(`Created ${documentChunks.length} chunks.`);

  const embeddings = await createEmbeddings(documentChunks);
  console.log(`Created ${embeddings.length} embeddings.`);

  const result = await storeEmbedding(documentChunks, filePath, embeddings);
  console.log(`Stored ${result.stored} points in Qdrant collection "${result.collectionName}".`);
}

main().catch((error) => {
  console.error(`Basic RAG pipeline failed: ${error.message}`);
  if (error.cause) {
    console.error(error.cause);
  }
  process.exitCode = 1;
});
