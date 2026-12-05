import { buildContext } from "./buildContext.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { generateResponse } from "./generateResponse.js";
import { retriveChunks } from "./retriveChunk.js";

const query = "when and where was Sam Altman born";

async function main() {
  const [embedding] = await createEmbeddings([query]);
  const relevantChunks = await retriveChunks(embedding);
  const context = buildContext(relevantChunks.points);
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
