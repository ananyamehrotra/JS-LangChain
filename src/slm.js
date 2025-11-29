import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { PromptTemplate } from "@langchain/core/prompts";
import { ChatHuggingFace } from "@langchain/community/chat_models/huggingface";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { apparelSchema } from "./schema.js";

dotenv.config();

const llm = new ChatHuggingFace({
  model: "Qwen/Qwen2.5-7B-Instruct",
  apiKey: process.env.HF_API_KEY,
  temperature: 0.3,
});

const prompt = new PromptTemplate({
  inputVariables: ["instructions"],
  template: `You are a precise AI fashion vision model.
{{instructions}}
Return only **valid JSON** matching this schema:
{
  "item_name": "",
  "category": "",
  "color": "",
  "material": "",
  "fit": "",
  "pattern": "",
  "style_tags": [],
  "sub_tags": []
}
No text outside JSON.`,
});

export async function generateJSON(imagePath) {
  console.log("🖼️ Processing image:", imagePath);
  const resolvedPath = path.resolve(imagePath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Image not found: ${resolvedPath}`);
  }

  const instructions = `Describe the apparel in the image located at ${resolvedPath} as per the schema.`;

  try {
    const formattedPrompt = await prompt.format({ instructions });

    // ✅ Use ChatMessage format for conversational task
    const messages = [
      new SystemMessage("You are a structured JSON generator for apparel metadata."),
      new HumanMessage(formattedPrompt),
    ];

    const response = await llm.invoke(messages);

    const rawText = response.content?.trim() || response.trim();
    const match = rawText.match(/\{[\s\S]*\}/);

    if (!match) throw new Error("No JSON detected in model output");

    const parsed = JSON.parse(match[0]);
    const validated = apparelSchema.parse(parsed);

    console.log("✅ Validated JSON Output:", validated);
    return validated;
  } catch (err) {
    console.error("❌ Error in generateJSON:", err);
    throw err;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    const result = await generateJSON("./test.jpg");
    console.log("🎯 Final Clean JSON Output:\n", result);
  })();
}
