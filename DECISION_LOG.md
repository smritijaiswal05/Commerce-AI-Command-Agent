# Architecture Decision Log (ADL)

### Decision 1: Direct LLM Database Access vs. Deterministic Pre-Filtering Layers
* **Context:** We needed the AI agent to pull order track logs and request product return processing live from MongoDB. 
* **Considered:** Allowing the LLM to write database statements or natively handle function-calling paths.
* **Chosen:** Explicit Server-Side Regex Filtering (`/#?(\d{4})/`) before the data strikes the LLM pipeline.
* **Reasoning:** Natural language parsing introduces unpredictable mutations and injection risks. Isolating 4-digit order codes via server regex patterns guarantees deterministic data lookups and complete protection against LLM structural hallucinations.

### Decision 2: Local Processing Engine vs. Commercial Vector Cloud Libraries
* **Context:** Storing corporate knowledge assets for our Retrieval-Augmented Generation (RAG) structure.
* **Considered:** Connecting directly to commercial hosted enterprise cloud vectors.
* **Chosen:** Local Python Flask Microservice running an active in-memory ChromaDB instances on Port 5001.
* **Reasoning:** Keeps project workflows independent of internet transit costs, isolates computational complexity cleanly away from our Node.js operational layer, and protects proprietary shop data by processing text arrays locally.

### Decision 3: Strategic Frontend Framework Realignment
* **Context:** Compiling modern style engines inside a Create React App build pipeline wrapper.
* **Considered:** Tailwind CSS v4 using PostCSS configuration injectors.
* **Chosen:** Downgrading to Tailwind CSS v3 stable utility primitives.
* **Reasoning:** Modern Tailwind v4 introduces engine dependencies that clash with legacy Webpack bundling configurations inside `react-scripts`. Stepping down to v3 resolved compilation failures immediately and ensured native compatibility without bloated configuration boilerplate.

### Decision 4: Resiliency Gateway Controls for Generative Failures
* **Context:** High-frequency prompt interactions hitting Google Gemini API Free-Tier metric limits (20 RPM restriction).
* **Considered:** Allowing runtime errors to slide down to client connection routes.
* **Chosen:** Dedicated API Exception Interception Try-Catch Block wrapper returning safe degradation states.
* **Reasoning:** Instead of letting an HTTP 429 rate limit crash the application port or freeze the frontend interface, the Node.js server catches the failure and drops a descriptive warning notice into the conversation stream. The client app stays running, and the database remains live.