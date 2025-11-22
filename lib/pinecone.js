import { Pinecone } from '@pinecone-database/pinecone';

/**
 * Pinecone client instance
 */
let pineconeClient = null;

/**
 * Pinecone index instance
 */
let pineconeIndex = null;

/**
 * Initialize Pinecone client and connect to index
 * @returns {Promise<void>}
 */
export async function initializePinecone() {
  try {
    if (!process.env.PINECONE_API_KEY) {
      throw new Error('PINECONE_API_KEY is not set in environment variables');
    }
    
    if (!process.env.PINECONE_INDEX) {
      throw new Error('PINECONE_INDEX is not set in environment variables');
    }
    
    console.log('🔌 Initializing Pinecone client...');
    
    // Create Pinecone client
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY
    });
    
    // Connect to the index
    pineconeIndex = pineconeClient.index(process.env.PINECONE_INDEX);
    
    console.log(`✅ Connected to Pinecone index: ${process.env.PINECONE_INDEX}`);
  } catch (error) {
    console.error('❌ Error initializing Pinecone:', error.message);
    throw error;
  }
}

/**
 * Get the Pinecone index instance
 * @returns {object} - The Pinecone index instance
 */
export function getPineconeIndex() {
  if (!pineconeIndex) {
    throw new Error('Pinecone not initialized. Call initializePinecone() first.');
  }
  return pineconeIndex;
}

/**
 * Upsert a vector with metadata to Pinecone
 * @param {string} id - Unique identifier for the vector
 * @param {number[]} vector - The embedding vector
 * @param {object} metadata - Metadata to store with the vector
 * @returns {Promise<void>}
 */
export async function upsertVector(id, vector, metadata) {
  try {
    console.log(`📤 Upserting vector with id: ${id}`);
    
    const index = getPineconeIndex();
    
    // Upsert the vector
    await index.upsert([
      {
        id: id,
        values: vector,
        metadata: metadata
      }
    ]);
    
    console.log(`✅ Vector upserted successfully: ${id}`);
  } catch (error) {
    console.error('❌ Error upserting vector:', error.message);
    throw new Error(`Failed to upsert vector: ${error.message}`);
  }
}

/**
 * Search for similar vectors in Pinecone
 * @param {number[]} queryVector - The query vector
 * @param {number} topK - Number of results to return (default: 5)
 * @param {object} filter - Optional metadata filter
 * @returns {Promise<object[]>} - Array of matches with id, score, and metadata
 */
export async function searchVectors(queryVector, topK = 5, filter = null) {
  try {
    console.log(`🔍 Searching for top ${topK} similar vectors...`);
    
    const index = getPineconeIndex();
    
    // Build query options
    const queryOptions = {
      vector: queryVector,
      topK: topK,
      includeMetadata: true
    };
    
    // Add filter if provided
    if (filter) {
      queryOptions.filter = filter;
    }
    
    // Query the index
    const results = await index.query(queryOptions);
    
    console.log(`✅ Found ${results.matches.length} matches`);
    
    return results.matches;
  } catch (error) {
    console.error('❌ Error searching vectors:', error.message);
    throw new Error(`Failed to search vectors: ${error.message}`);
  }
}

/**
 * Delete a vector from Pinecone by ID
 * @param {string} id - The vector ID to delete
 * @returns {Promise<void>}
 */
export async function deleteVector(id) {
  try {
    console.log(`🗑️ Deleting vector with id: ${id}`);
    
    const index = getPineconeIndex();
    await index.deleteOne(id);
    
    console.log(`✅ Vector deleted successfully: ${id}`);
  } catch (error) {
    console.error('❌ Error deleting vector:', error.message);
    throw new Error(`Failed to delete vector: ${error.message}`);
  }
}
