// src/schema.js
import { z } from "zod";

export const apparelSchema = z.object({
  item_name: z.string().min(1),
  category: z.string().min(1),   // hoodie, tshirt, jeans, etc.
  color: z.string().optional(),
  material: z.string().optional(),
  fit: z.string().optional(),    // oversized, slim, relaxed
  pattern: z.string().optional(),// solid, striped, printed
  style_tags: z.array(z.string()).default([]),
  sub_tags: z.array(z.string()).default([])
});

