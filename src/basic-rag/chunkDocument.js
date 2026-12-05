export function chunkDocument(text, { maxChunkLength = 2000 } = {}) {
  if (typeof text !== "string") {
    throw new TypeError("Document text must be a string.");
  }
  if (!Number.isInteger(maxChunkLength) || maxChunkLength <= 0) {
    throw new RangeError("maxChunkLength must be a positive integer.");
  }

  const normalized = text
    .replace(/\r\n?/g, "\n")
    .replace(/[\t ]+\n/g, "\n")
    .trim();

  if (!normalized) {
    return [];
  }

  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\n/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const chunks = [];

  for (const paragraph of paragraphs) {
    if (paragraph.length <= maxChunkLength) {
      chunks.push(paragraph);
      continue;
    }

    let remaining = paragraph;
    while (remaining.length > maxChunkLength) {
      let splitAt = remaining.lastIndexOf(" ", maxChunkLength);
      if (splitAt < maxChunkLength * 0.5) {
        splitAt = maxChunkLength;
      }
      chunks.push(remaining.slice(0, splitAt).trim());
      remaining = remaining.slice(splitAt).trim();
    }
    if (remaining) {
      chunks.push(remaining);
    }
  }

  return chunks;
}
