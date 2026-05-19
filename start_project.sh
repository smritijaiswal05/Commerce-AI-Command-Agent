#!/bin/bash

# 1. Wake up the Filing Cabinet (MongoDB)
sudo systemctl start mongod

# 2. Start the Manager Server
konsole --new-tab -e bash -c "cd server && node index.js; exec bash" &
sleep 0.5

# 3. Start the Front Counter (React Client)
konsole --new-tab -e bash -c "cd client && npm start; exec bash" &
sleep 0.5

# 4. Open the Analytics Lab and run the RAG microservice
konsole --new-tab -e bash -c 'cd analytics && bash --rcfile <(echo "source ~/.bashrc; source venv/bin/activate; python3 rag_service.py")' &

echo "All systems are starting up in new tabs!"