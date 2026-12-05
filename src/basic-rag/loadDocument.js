import { readFile } from "node:fs/promises";

export async function loadDocument(filePath) {
  if (typeof filePath !== "string" || filePath.trim() === "") {
    throw new TypeError("A non-empty file path is required.");
  }

  try {
    const text = await readFile(filePath, "utf8");
    if (!text.trim()) {
      throw new Error(`Document is empty: ${filePath}`);
    }
    return text;
  } catch (error) {
    throw new Error(`Failed to load document "${filePath}": ${error.message}`, {
      cause: error,
    });
  }
}