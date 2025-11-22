import express from 'express';
import { validateClothingItem, itemToText } from '../schema/itemSchema.js';
import { generateEmbedding } from '../lib/llm.js';
import { upsertVector, searchVectors } from '../lib/pinecone.js';

const router = express.Router();

/**
 * POST /embed
 * Accepts validated JSON, converts to canonical text, generates embedding.
 * Returns the embedding vector.
 */
router.post('/', async (req, res) => {
  try {
    console.log('\n📥 Received embedding request');
    
    const jsonData = req.body;
    
    // Validate the input
    console.log('🔍 Validating input data...');
    const validationResult = validateClothingItem(jsonData);
    
    if (!validationResult.success) {
      console.error('❌ Invalid data:', validationResult.error);
      return res.status(400).json({
        success: false,
        error: 'Invalid clothing item data',
        details: validationResult.error
      });
    }
    
    // Convert to canonical text
    const canonicalText = itemToText(validationResult.data);
    console.log('📝 Canonical text:', canonicalText);
    
    // Generate embedding
    const embedding = await generateEmbedding(canonicalText);
    
    console.log('✅ Embedding generated successfully');
    
    res.json({
      success: true,
      message: 'Embedding generated successfully',
      embedding: embedding,
      dimension: embedding.length,
      canonicalText: canonicalText
    });
    
  } catch (error) {
    console.error('❌ Error in /embed:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate embedding',
      details: error.message
    });
  }
});

/**
 * POST /insert
 * Accepts validated JSON + id, generates embedding, and upserts to Pinecone.
 * Returns success status and vector information.
 */
router.post('/insert', async (req, res) => {
  try {
    console.log('\n📥 Received insert request');
    
    const { id, data } = req.body;
    
    // Validate required fields
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: id'
      });
    }
    
    if (!data) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: data'
      });
    }
    
    // Validate the clothing item data
    console.log('🔍 Validating clothing item data...');
    const validationResult = validateClothingItem(data);
    
    if (!validationResult.success) {
      console.error('❌ Invalid data:', validationResult.error);
      return res.status(400).json({
        success: false,
        error: 'Invalid clothing item data',
        details: validationResult.error
      });
    }
    
    // Convert to canonical text
    const canonicalText = itemToText(validationResult.data);
    console.log('📝 Canonical text:', canonicalText);
    
    // Generate embedding
    const embedding = await generateEmbedding(canonicalText);
    
    // Upsert to Pinecone with metadata
    await upsertVector(id, embedding, validationResult.data);
    
    console.log('✅ Vector inserted successfully');
    
    res.json({
      success: true,
      message: 'Vector inserted successfully',
      id: id,
      dimension: embedding.length,
      metadata: validationResult.data
    });
    
  } catch (error) {
    console.error('❌ Error in /insert:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to insert vector',
      details: error.message
    });
  }
});

/**
 * POST /search
 * Accepts text or embedding vector, searches Pinecone for nearest neighbors.
 * Returns top_k results with metadata.
 */
router.post('/search', async (req, res) => {
  try {
    console.log('\n📥 Received search request');
    
    const { query, vector, top_k = 5, filter } = req.body;
    
    let queryVector;
    
    // Determine if we have a text query or a vector
    if (vector) {
      // Use provided vector directly
      console.log('🔢 Using provided vector for search');
      queryVector = vector;
    } else if (query) {
      // Generate embedding from text query
      console.log('📝 Generating embedding from text query:', query);
      queryVector = await generateEmbedding(query);
    } else {
      return res.status(400).json({
        success: false,
        error: 'Must provide either "query" (text) or "vector" (embedding array)'
      });
    }
    
    // Validate top_k
    const topK = Math.min(Math.max(1, parseInt(top_k) || 5), 100);
    
    // Search Pinecone
    const results = await searchVectors(queryVector, topK, filter);
    
    console.log(`✅ Search completed with ${results.length} results`);
    
    res.json({
      success: true,
      message: 'Search completed successfully',
      results: results.map(match => ({
        id: match.id,
        score: match.score,
        metadata: match.metadata
      })),
      count: results.length
    });
    
  } catch (error) {
    console.error('❌ Error in /search:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to search vectors',
      details: error.message
    });
  }
});

export default router;
