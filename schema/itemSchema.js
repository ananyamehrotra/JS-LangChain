import { z } from 'zod';

/**
 * Zod schema for clothing item validation
 * Defines all required fields and their types for a clothing item
 */
export const clothingItemSchema = z.object({
  item_name: z.string().min(1, "Item name is required"),
  category: z.string().min(1, "Category is required"),
  color: z.string().min(1, "Color is required"),
  fit: z.string().min(1, "Fit is required"),
  pattern: z.string().min(1, "Pattern is required"),
  material: z.string().min(1, "Material is required"),
  style_tags: z.array(z.string()).min(1, "At least one style tag is required"),
  sub_tags: z.array(z.string()).default([]),
  layer: z.string().min(1, "Layer is required"),
  season: z.string().min(1, "Season is required"),
  gender: z.string().min(1, "Gender is required"),
  occasion: z.string().min(1, "Occasion is required")
});

/**
 * Helper function to validate clothing item data
 * @param {object} data - The data to validate
 * @returns {object} - { success: boolean, data?: object, error?: string }
 */
export function validateClothingItem(data) {
  try {
    const validatedData = clothingItemSchema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    return { 
      success: false, 
      error: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
    };
  }
}

/**
 * Convert validated clothing item to canonical text string for embedding
 * @param {object} item - The validated clothing item
 * @returns {string} - Canonical text representation
 */
export function itemToText(item) {
  return `Item: ${item.item_name}. Category: ${item.category}. Color: ${item.color}. Fit: ${item.fit}. Pattern: ${item.pattern}. Material: ${item.material}. Style tags: ${item.style_tags.join(', ')}. Sub tags: ${item.sub_tags.join(', ')}. Layer: ${item.layer}. Season: ${item.season}. Gender: ${item.gender}. Occasion: ${item.occasion}.`;
}
