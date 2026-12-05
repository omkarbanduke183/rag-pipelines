import { buildContext } from "./buildContext.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveChunks } from "./retriveChunk.js";

const query = "when and where was Sam Altman born";

async function main() {
  if (!query) {
    throw new Error(
      'A question is required. Usage: node src/basic-rag/query.js "your question"'
    );
  }

  const [embedding] = await createEmbeddings([query]);
  const relevantChunks = await retrieveChunks(embedding, { limit: 3 });

  if (!relevantChunks?.points) {
    throw new Error("Qdrant returned an invalid search result.");
  }

  const context = buildContext(relevantChunks.points);

  if (!context) {
    console.log("I don't have enough information to answer that.");
    return;
  }

  const answer = await generateResponse(query, context);
  console.log(answer);
}

main().catch((error) => {
  console.error(`Basic RAG pipeline failed: ${error.message}`);
  if (error.cause) {
    console.error(error.cause);
  }
  process.exitCode = 1;
});
