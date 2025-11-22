import express from 'express';
import { validateClothingItem } from '../schema/itemSchema.js';
import { fixJsonWithLLM } from '../lib/llm.js';

const router = express.Router();

/**
 * POST /validate
 * Accepts raw JSON, validates it against the clothing item schema.
 * If invalid, uses LLM to fix the JSON, then re-validates.
 * Returns the validated JSON.
 */
router.post('/', async (req, res) => {
  try {
    console.log('\n📥 Received validation request');
    
    // Get the raw JSON from request body
    let jsonData = req.body;
    
    // If body is a string, try to parse it
    if (typeof jsonData === 'string') {
      try {
        jsonData = JSON.parse(jsonData);
      } catch (parseError) {
        console.error('❌ Failed to parse JSON string:', parseError.message);
        return res.status(400).json({
          success: false,
          error: 'Invalid JSON format',
          details: parseError.message
        });
      }
    }
    
    console.log('🔍 Validating JSON against schema...');
    
    // First validation attempt
    let validationResult = validateClothingItem(jsonData);
    
    if (validationResult.success) {
      console.log('✅ JSON is valid!');
      return res.json({
        success: true,
        message: 'JSON validated successfully',
        data: validationResult.data,
        fixed: false
      });
    }
    
    // If validation failed, use LLM to fix it
    console.log('⚠️ Initial validation failed:', validationResult.error);
    console.log('🤖 Using LLM to fix JSON...');
    
    try {
      // Convert jsonData to string for LLM
      const jsonString = JSON.stringify(jsonData, null, 2);
      
      // Use LLM to fix the JSON
      const fixedJson = await fixJsonWithLLM(jsonString, validationResult.error);
      
      // Re-validate the fixed JSON
      console.log('🔍 Re-validating fixed JSON...');
      validationResult = validateClothingItem(fixedJson);
      
      if (validationResult.success) {
        console.log('✅ Fixed JSON is now valid!');
        return res.json({
          success: true,
          message: 'JSON fixed and validated successfully',
          data: validationResult.data,
          fixed: true,
          originalError: validationResult.error
        });
      } else {
        // LLM fix didn't work
        console.error('❌ Fixed JSON still invalid:', validationResult.error);
        return res.status(400).json({
          success: false,
          error: 'LLM could not fix JSON to match schema',
          validationError: validationResult.error
        });
      }
    } catch (llmError) {
      console.error('❌ LLM fix failed:', llmError.message);
      return res.status(500).json({
        success: false,
        error: 'Failed to fix JSON using LLM',
        details: llmError.message,
        originalValidationError: validationResult.error
      });
    }
    
  } catch (error) {
    console.error('❌ Unexpected error in /validate:', error.message);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

export default router;
