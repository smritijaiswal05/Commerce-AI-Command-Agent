import os
import chromadb
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

KB_FILE = "knowledge_base.txt"

# 1. Initialize the Persistent ChromaDB client (saves data to a folder on your disk)
chroma_client = chromadb.PersistentClient(path="./chroma_db")

# 2. Create or load a vector collection (acts like a database table)
collection = chroma_client.get_or_create_collection(name="company_policies")

def sync_knowledge_base():
    """Reads the text file and syncs/upserts the lines into ChromaDB vectors"""
    if not os.path.exists(KB_FILE):
        print(f"{KB_FILE} not found. Populating database skipped.")
        return

    with open(KB_FILE, 'r') as f:
        lines = [line.strip() for line in f.readlines() if line.strip()]

    if lines:
        # Use line indices as stable IDs so it updates instead of duplicating on restart
        ids = [f"policy_line_{i}" for i in range(len(lines))]
        
        # ChromaDB automatically vectorizes the text using its built-in embedding engine!
        collection.upsert(documents=lines, ids=ids)
        print(f"ChromaDB successfully synced and indexed {len(lines)} rules from knowledge base.")

# Sync the data file on startup
sync_knowledge_base()

@app.route('/retrieve', methods=['POST'])
def retrieve():
    data = request.json
    query = data.get('query', '')
    
    if not query:
        return jsonify({'context': ''})

    try:
        # 3. Query the Vector Database using Semantic Similarity Search
        results = collection.query(
            query_texts=[query],
            n_results=1 # Fetch only the single closest matching factual record
        )
        
        # Extract the text string from ChromaDB's data packet matrix
        if results and results['documents'] and results['documents'][0]:
            extracted_fact = results['documents'][0][0]
            print(f"🔍 ChromaDB Semantic Match: '{extracted_fact}'")
            return jsonify({'context': extracted_fact})
            
    except Exception as e:
        print(f"ChromaDB Search Error: {e}")
        
    return jsonify({'context': "No specific company policy matching this query was found."})

if __name__ == '__main__':
    print("Python ChromaDB Vector Service is listening on Port 5001...")
    app.run(port=5001)