import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

/**
 * Initialize OpenAI Chat model for JSON correction
 */
let chatModel = null;

/**
 * Initialize OpenAI Embeddings model
 */
let embeddingsModel = null;

/**
 * Get or create the chat model instance
 * @returns {ChatOpenAI} - The chat model instance
 */
export function getChatModel() {
  if (!chatModel) {
    chatModel = new ChatOpenAI({
      modelName: 'gpt-3.5-turbo',
      temperature: 0,
      openAIApiKey: process.env.OPENAI_API_KEY
    });
    console.log('✅ OpenAI Chat model initialized');
  }
  return chatModel;
}

/**
 * Get or create the embeddings model instance
 * @returns {OpenAIEmbeddings} - The embeddings model instance
 */
export function getEmbeddingsModel() {
  if (!embeddingsModel) {
    embeddingsModel = new OpenAIEmbeddings({
      modelName: 'text-embedding-3-small',
      openAIApiKey: process.env.OPENAI_API_KEY
    });
    console.log('✅ OpenAI Embeddings model initialized');
  }
  return embeddingsModel;
}

/**
 * Use LLM to fix invalid JSON and make it conform to the clothing item schema
 * @param {string} invalidJson - The invalid JSON string
 * @param {string} validationError - The validation error message
 * @returns {Promise<object>} - The fixed JSON object
 */
export async function fixJsonWithLLM(invalidJson, validationError) {
  try {
    console.log('🔧 Attempting to fix JSON using OpenAI...');
    
    const chat = getChatModel();
    
    // System message with schema definition
    const systemMessage = new SystemMessage(
      `You are a JSON correction assistant. Your task is to fix invalid JSON to match this clothing item schema:
      
{
  "item_name": "string (required)",
  "category": "string (required)",
  "color": "string (required)",
  "fit": "string (required)",
  "pattern": "string (required)",
  "material": "string (required)",
  "style_tags": ["array of strings (required, at least 1)"],
  "sub_tags": ["array of strings (optional)"],
  "layer": "string (required)",
  "season": "string (required)",
  "gender": "string (required)",
  "occasion": "string (required)"
}

Return ONLY valid JSON without any explanation or markdown formatting. All required fields must have non-empty values.`
    );
    
    // Human message with the invalid JSON and error
    const humanMessage = new HumanMessage(
      `Fix this JSON:\n\n${invalidJson}\n\nValidation error: ${validationError}\n\nReturn the corrected JSON:`
    );
    
    // Call the LLM
    const response = await chat.invoke([systemMessage, humanMessage]);
    const fixedJsonString = response.content.trim();
    
    // Remove markdown code blocks if present
    const cleanedJson = fixedJsonString
      .replace(/^```json\s*\n?/, '')
      .replace(/\n?```\s*$/, '')
      .trim();
    
    // Parse the fixed JSON
    const fixedJson = JSON.parse(cleanedJson);
    console.log('✅ JSON successfully fixed by LLM');
    
    return fixedJson;
  } catch (error) {
    console.error('❌ Error fixing JSON with LLM:', error.message);
    throw new Error(`LLM failed to fix JSON: ${error.message}`);
  }
}

/**
 * Generate embeddings for a given text using OpenAI
 * @param {string} text - The text to embed
 * @returns {Promise<number[]>} - The embedding vector
 */
export async function generateEmbedding(text) {
  try {
    console.log('🔢 Generating embedding for text...');
    
    const embeddings = getEmbeddingsModel();
    const vector = await embeddings.embedQuery(text);
    
    console.log(`✅ Embedding generated (dimension: ${vector.length})`);
    return vector;
  } catch (error) {
    console.error('❌ Error generating embedding:', error.message);
    throw new Error(`Failed to generate embedding: ${error.message}`);
  }
}
