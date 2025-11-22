# SwipeSense JSON Validator

A Node.js + Express microservice for validating, fixing, embedding, and searching clothing item JSON data using LangChainJS, OpenAI, Zod, and Pinecone.

## 🚀 Features

- **JSON Validation**: Validate clothing item JSON against a strict Zod schema
- **AI-Powered Fixing**: Automatically fix invalid JSON using OpenAI's GPT models
- **Vector Embeddings**: Generate embeddings from validated data using OpenAI
- **Vector Search**: Store and search embeddings in Pinecone vector database
- **RESTful API**: Clean, well-documented endpoints with async/await
- **Error Handling**: Comprehensive error handling with friendly responses

## 📋 Prerequisites

- Node.js (v18 or higher)
- OpenAI API key
- Pinecone account with an index created

## 🛠️ Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd "c:\Users\ASUS VIVOBOOK\Desktop\json validator"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   - Copy `.env.example` to `.env`:
     ```bash
     copy .env.example .env
     ```
   - Edit `.env` and add your API keys:
     ```
     OPENAI_API_KEY=your-openai-api-key
     PINECONE_API_KEY=your-pinecone-api-key
     PINECONE_INDEX=your-pinecone-index-name
     PORT=3000
     ```

4. **Create a Pinecone index** (if not already created):
   - Go to [Pinecone Console](https://app.pinecone.io/)
   - Create a new index with dimension **1536** (for OpenAI text-embedding-3-small)
   - Use the index name in your `.env` file

## 🏃 Running the Service

### Development mode (with auto-restart):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

## 📡 API Endpoints

### 1. Health Check
**GET** `/health`

Check if the service is running.

**Response**:
```json
{
  "success": true,
  "message": "SwipeSense JSON Validator is running",
  "timestamp": "2025-11-21T10:00:00.000Z",
  "uptime": 123.456
}
```

### 2. Validate JSON
**POST** `/validate`

Validate and optionally fix JSON against the clothing item schema.

**Request Body**:
```json
{
  "item_name": "Blue Denim Jacket",
  "category": "Outerwear",
  "color": "Blue",
  "fit": "Regular",
  "pattern": "Solid",
  "material": "Denim",
  "style_tags": ["Casual", "Classic"],
  "sub_tags": ["Vintage"],
  "layer": "Outer",
  "season": "Fall",
  "gender": "Unisex",
  "occasion": "Casual"
}
```

**Response** (if valid):
```json
{
  "success": true,
  "message": "JSON validated successfully",
  "data": { /* validated data */ },
  "fixed": false
}
```

**Response** (if fixed by LLM):
```json
{
  "success": true,
  "message": "JSON fixed and validated successfully",
  "data": { /* corrected data */ },
  "fixed": true
}
```

### 3. Generate Embedding
**POST** `/embed`

Generate an embedding vector from validated clothing item JSON.

**Request Body**:
```json
{
  "item_name": "Blue Denim Jacket",
  "category": "Outerwear",
  "color": "Blue",
  "fit": "Regular",
  "pattern": "Solid",
  "material": "Denim",
  "style_tags": ["Casual", "Classic"],
  "sub_tags": ["Vintage"],
  "layer": "Outer",
  "season": "Fall",
  "gender": "Unisex",
  "occasion": "Casual"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Embedding generated successfully",
  "embedding": [0.123, -0.456, ...],
  "dimension": 1536,
  "canonicalText": "Item: Blue Denim Jacket. Category: Outerwear. ..."
}
```

### 4. Insert into Pinecone
**POST** `/insert`

Validate JSON, generate embedding, and insert into Pinecone.

**Request Body**:
```json
{
  "id": "item-12345",
  "data": {
    "item_name": "Blue Denim Jacket",
    "category": "Outerwear",
    "color": "Blue",
    "fit": "Regular",
    "pattern": "Solid",
    "material": "Denim",
    "style_tags": ["Casual", "Classic"],
    "sub_tags": ["Vintage"],
    "layer": "Outer",
    "season": "Fall",
    "gender": "Unisex",
    "occasion": "Casual"
  }
}
```

**Response**:
```json
{
  "success": true,
  "message": "Vector inserted successfully",
  "id": "item-12345",
  "dimension": 1536,
  "metadata": { /* clothing item data */ }
}
```

### 5. Search Vectors
**POST** `/search`

Search for similar items in Pinecone using text or vector.

**Request Body** (text query):
```json
{
  "query": "casual blue jacket for fall",
  "top_k": 5
}
```

**Request Body** (vector query):
```json
{
  "vector": [0.123, -0.456, ...],
  "top_k": 5,
  "filter": { "gender": "Unisex" }
}
```

**Response**:
```json
{
  "success": true,
  "message": "Search completed successfully",
  "results": [
    {
      "id": "item-12345",
      "score": 0.95,
      "metadata": { /* clothing item data */ }
    }
  ],
  "count": 5
}
```

## 📦 Project Structure

```
json validator/
├── server.js              # Main Express server
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables (create from .env.example)
├── .env.example           # Environment template
├── README.md             # This file
├── lib/
│   ├── llm.js            # OpenAI integration (chat + embeddings)
│   └── pinecone.js       # Pinecone vector database operations
├── routes/
│   ├── validate.js       # /validate endpoint
│   └── embed.js          # /embed, /insert, /search endpoints
└── schema/
    └── itemSchema.js     # Zod schema for clothing items
```

## 🔧 Tech Stack

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **LangChainJS** - LLM orchestration
- **OpenAI** - GPT models for JSON fixing, embeddings
- **Zod** - Schema validation
- **Pinecone** - Vector database
- **dotenv** - Environment variable management

## 🧪 Testing the API

You can test the endpoints using curl, Postman, or any HTTP client.

### Example: Validate JSON
```bash
curl -X POST http://localhost:3000/validate \
  -H "Content-Type: application/json" \
  -d '{
    "item_name": "Red Sweater",
    "category": "Tops",
    "color": "Red",
    "fit": "Slim",
    "pattern": "Solid",
    "material": "Wool",
    "style_tags": ["Cozy"],
    "sub_tags": [],
    "layer": "Base",
    "season": "Winter",
    "gender": "Female",
    "occasion": "Casual"
  }'
```

### Example: Search
```bash
curl -X POST http://localhost:3000/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "warm winter sweater",
    "top_k": 3
  }'
```

## 🎯 Clothing Item Schema

All clothing items must conform to this schema:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `item_name` | string | Yes | Name of the clothing item |
| `category` | string | Yes | Category (e.g., "Tops", "Outerwear") |
| `color` | string | Yes | Primary color |
| `fit` | string | Yes | Fit type (e.g., "Slim", "Regular") |
| `pattern` | string | Yes | Pattern (e.g., "Solid", "Striped") |
| `material` | string | Yes | Material (e.g., "Cotton", "Wool") |
| `style_tags` | string[] | Yes | Style tags (at least 1) |
| `sub_tags` | string[] | No | Additional tags |
| `layer` | string | Yes | Layer type (e.g., "Base", "Outer") |
| `season` | string | Yes | Season (e.g., "Summer", "Winter") |
| `gender` | string | Yes | Gender (e.g., "Male", "Female", "Unisex") |
| `occasion` | string | Yes | Occasion (e.g., "Casual", "Formal") |

## 🐛 Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad request (invalid input)
- `404` - Endpoint not found
- `500` - Internal server error

All error responses follow this format:
```json
{
  "success": false,
  "error": "Error description",
  "details": "Additional details (if available)"
}
```

## 📝 Logging

The service includes helpful console logs for debugging:
- 📥 Incoming requests
- 🔍 Validation attempts
- 🤖 LLM operations
- 🔢 Embedding generation
- 📤 Vector operations
- ✅ Success indicators
- ❌ Error messages

## 🚦 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | OpenAI API key for GPT and embeddings |
| `PINECONE_API_KEY` | Yes | Pinecone API key |
| `PINECONE_INDEX` | Yes | Name of your Pinecone index |
| `PORT` | No | Server port (default: 3000) |

## 📄 License

ISC

## 👨‍💻 Development

Built with ❤️ using modern JavaScript (ES modules) and best practices:
- Async/await throughout
- Clear error handling
- Modular architecture
- Comprehensive logging
- Type validation with Zod

---

**Note**: Make sure your Pinecone index dimension matches OpenAI's embedding model (1536 for text-embedding-3-small).
