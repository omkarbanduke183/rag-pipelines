export function buildContext(chunks) {
  if (!Array.isArray(chunks)) {
    throw new TypeError("chunks must be an array.");
  }

  return chunks
    .filter((chunk) => chunk?.payload)
    .map((chunk, index) => {
      const { text, filePath, paragraphIndex } = chunk.payload;

      if (typeof text !== "string" || !text.trim()) {
        throw new Error(`Retrieved chunk ${index + 1} has no text content.`);
      }
      if (typeof filePath !== "string" || !filePath.trim()) {
        throw new Error(`Retrieved chunk ${index + 1} has no file path.`);
      }
      if (!Number.isInteger(paragraphIndex) || paragraphIndex < 1) {
        throw new Error(`Retrieved chunk ${index + 1} has an invalid paragraph index.`);
      }

      return `[Source: ${filePath}, paragraph ${paragraphIndex}]\n${text.trim()}`;
    })
    .join("\n\n");
}