import express from "express";
import multer from "multer";
import path from "path";
import dotenv from "dotenv";
import { generateJSON } from "./slm.js";
import { embedAndStore } from "./embed.js";
import { initPinecone, queryPinecone, generateQwenEmbeddings } from "./pinecone.js";

dotenv.config();

const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Health check
app.get("/health", (req, res) => {
  res.json({ success: true, message: "SwipeSense API running!" });
});

// Generate apparel JSON from image
app.post("/generate-json", upload.single("image"), async (req, res) => {
  try {
    const imagePath = req.file.path;
    console.log("🖼️ Received image for processing:", imagePath);

    const jsonResult = await generateJSON(imagePath);
    res.status(200).json({ success: true, data: jsonResult });
  } catch (err) {
    console.error("❌ Error generating JSON:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Embed apparel JSON into Pinecone
app.post("/embed-json", async (req, res) => {
  try {
    const jsonData = req.body;
    const vector = await embedAndStore(jsonData);
    res.status(200).json({ success: true, message: "Embedding stored", vectorLength: vector.length });
  } catch (err) {
    console.error("❌ Embedding error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Query Pinecone for similar items
app.post("/search", async (req, res) => {
  try {
    const { queryText, topK } = req.body;

    const vector = await generateQwenEmbeddings(queryText);
    const index = await initPinecone();
    const results = await queryPinecone(index, vector, topK || 5);

    res.status(200).json({ success: true, results });
  } catch (err) {
    console.error("❌ Search error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 SwipeSense Qwen API running on port ${port}`);
  console.log(`📍 Health check: http://localhost:${port}/health`);
});

