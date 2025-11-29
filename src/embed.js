import { generateQwenEmbeddings, initPinecone, upsertToPinecone } from "./pinecone.js";
import dotenv from "dotenv";

dotenv.config();

/**
 * Generate embeddings for apparel JSON and store them in Pinecone using Qwen-compatible model
 */
export async function embedAndStore(jsonData) {
  try {
    console.log("🧠 Generating Qwen-based vector embedding for:", jsonData.item_name);

    // Convert JSON to descriptive text
    const text = Object.entries(jsonData)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
      .join("; ");

    // Generate embeddings using Qwen-compatible model
    const vector = await generateQwenEmbeddings(text);

    // Initialize Pinecone and upsert data
    const index = await initPinecone();
    await upsertToPinecone(index, vector, jsonData);

    console.log("✅ Qwen embedding stored successfully!");
    return vector;
  } catch (err) {
    console.error("❌ Error in embedAndStore:", err);
    throw err;
  }
}

/**
 * Example test call (for debugging)
 */
if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    const sampleJSON = {
      item_name: "Red Oversized Hoodie",
      category: "hoodie",
      color: "red",
      material: "cotton",
      fit: "oversized",
      pattern: "solid",
      style_tags: ["streetwear", "casual"],
      sub_tags: ["unisex", "comfort"],
    };

    await embedAndStore(sampleJSON);
  })();
}

