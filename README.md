# Store-Native Commerce AI Operations Engine

An enterprise-grade, decoupled multi-tier microservice architecture that integrates a Node.js orchestration gateway with an isolated Python semantic analytics hub. The system is architected to eliminate Large Language Model (LLM) hallucinations by drawing a strict engineering boundary between deterministic database mutations (MongoDB transaction tracking/returns) and conversational semantic searches (ChromaDB RAG).

---

## Authors & Contributions
* **LUCKY VERMA** — Frontend Presentation Layer, Axios Service Mapping, Component State Lifecycle, & Tailwind Dashboard Layout.
* **SMRITI JAISWAL** — Backend Infrastructure, Distributed Routing, Schema Architecture, Python RAG Engine, & NLP Pipelines.


---

## Technical Stack Topology

### Frontend (Presentation Tier) — Port 3000
* **Core Core Engine:** React.js (Create React App/Webpack)
* **Design Pattern:** Tailwind CSS (v3) utility-first fluid architecture
* **Network Client:** Axios asynchronously mapped to Port 5000 endpoints

### Controller Gateway (Orchestration Tier) — Port 5000
* **Runtime Core:** Node.js & Express.js asynchronous processing cluster
* **Object Data Modeling:** Mongoose (enforcing strict structural validations)
* **Proxy Routing:** Cross-Origin Resource Sharing (CORS) safe routing with downstream server-to-server proxies

### Analytics Hub (Semantic & NLP Tier) — Port 5001
* **Core Language:** Python 3.11+
* **Micro-Framework:** Flask REST API Node
* **Vector Vector Space Database:** ChromaDB (In-memory collection embedding vector matching)
* **Natural Language Processing:** TextBlob Lexical Sentiment Engine

### Persistence Tier — Port 27017
* **Database Engine:** MongoDB Enterprise Cluster
* **Collections Active:** * `orders`: Stores operational commerce shipping states, fulfillment indices, and delivery variables.
  * `messages`: Retains transactional chat histories to preserve auditing states.

---

## Core System Workflows

### 1. Retrieval-Augmented Generation (RAG) Pipeline
Conversational policy questions (e.g., return windows, corporate schedules) trigger server-to-server HTTP proxy requests to the Python Flask node over Port 5001. The Python pipeline runs local cosine-similarity metrics across vector spaces inside `knowledge_base.txt`, retrieves relevant text blocks, and injects them as an immutable context matrix wrapper to ground the Gemini API.

### 2. Deterministic State Lookups & Mutations
Incoming text strings are scanned by server-side regular expressions `/#?(\d{4})/` prior to striking the LLM pipeline. If 4-digit order codes are isolated:
* **Lookups:** The gateway directly routes a `.findOne()` request to MongoDB, outputting data cards natively.
* **Mutations (Returns):** If linguistic triggers match (`return`, `refund`), the system executes a `.findOneAndUpdate()` state write inside MongoDB, modifying the transactional flag live to `Return Requested (Pending Approval)`.

### 3. Graceful API Resiliency Gateways
The free evaluation tier of the Google Gemini API limits execution throughput to 20 requests per minute (RPM). To prevent an HTTP 429 quota exception from dropping client connection channels, the generation blocks are wrapped inside structural exception catch gates. If a rate limit hits, the Node backend catches the fault and passes a clean, informative error component down to the React layer, maintaining total server availability.

### 4. NLP Customer Sentiment Analytics Hub
A custom analytical validation pipeline connects natively to the MongoDB `messages` collection. It processes historic client conversation text arrays through TextBlob to calculate real-time polarity scores (-1.0 to +1.0 scale), grouping customer input into Statistical Class Distributions (Positive/Neutral/Negative) for store managers.

---

## Repository Directory Map
```text
ai-support-bot/
├── analytics/               # Python RAG & Sentiment Analysis Hub
│   ├── chroma_db/           # Local persistent vector directory
│   ├── knowledge_base.txt   # Proprietary store policy rules asset
│   ├── rag_service.py       # Flask service hosting ChromaDB vector queries
│   ├── sentiment_analysis.py# Isolated script calculating customer emotional metrics
│   └── requirements.txt     # Python analytical packages list
├── server/                  # Node.js Express Controller Gateway
│   ├── .env                 # Protected environment variables (Keys/URIs)
│   ├── index.js             # Master Express routing architecture
│   └── package.json         # Backend dependencies registry
└── client/                  # React Presentation Tier Workspace
    ├── public/              # Static public browser web configurations
    ├── src/
    │   ├── App.css          # Core system styles loading Tailwind v3 primitives
    │   ├── App.jsx          # Dual-column dashboard viewport rendering components
    │   └── index.js         # Master DOM injection path linking styles and layout
    └── package.json         # Frontend configuration manifest
```