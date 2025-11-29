import { Pinecone } from "@pinecone-database/pinecone";
import dotenv from "dotenv";

dotenv.config();

// ✅ Initialize Pinecone
export async function initPinecone() {
  const client = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  const index = client.Index(process.env.PINECONE_INDEX_NAME);
  return index;
}

// ✅ Generate embeddings using Qwen (Hugging Face API)
export async function generateQwenEmbeddings(text) {
  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/pipeline/feature-extraction/Qwen/Qwen2.5-7B",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: text }),
      }
    );

    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Unexpected embedding format from Qwen");
    return data[0]; // embedding vector
  } catch (err) {
    console.error("❌ Qwen Embedding Error:", err);
    throw err;
  }
}

// ✅ Upsert embeddings to Pinecone
export async function upsertToPinecone(index, vector, metadata) {
  try {
    const id = `${metadata.item_name}-${Date.now()}`;
    await index.upsert([
      {
        id,
        values: vector,
        metadata,
      },
    ]);
    console.log(`✅ Stored embedding for ${metadata.item_name} in Pinecone.`);
  } catch (err) {
    console.error("❌ Pinecone upsert error:", err);
    throw err;
  }
}

// ✅ Query Pinecone for similar items
export async function queryPinecone(index, vector, topK = 5) {
  try {
    const queryResponse = await index.query({
      vector,
      topK,
      includeMetadata: true,
    });

    console.log("🔍 Query results:", queryResponse.matches.length, "items found.");
    return queryResponse.matches;
  } catch (err) {
    console.error("❌ Pinecone query error:", err);
    throw err;
  }
}

// ✅ Export all
export { initPinecone, upsertToPinecone, queryPinecone, generateQwenEmbeddings };

