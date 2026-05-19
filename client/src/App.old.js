import React, { useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

function App() {
  const [input, setInput] = useState('');
  const [chat, setChat] = useState([]);

  const sendMessage = async () => {
    if (!input) return;

    // 1. Show your message on the screen immediately
    const userMsg = { text: input, sender: 'user' };
    setChat(prev => [...prev, userMsg]);

    try {
      // 2. Send the message to the Manager (Node.js)
      const res = await axios.post('http://localhost:5000/chat', { prompt: input });

      // 3. Show the AI's reply
      const aiMsg = { text: res.data.reply, sender: 'ai' };
      setChat(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("The Manager didn't answer!", error);
      setChat(prev => [...prev, { text: "Error: The Manager is not responding.", sender: 'ai' }]);
    }

    setInput(''); // Clear the text box
  };

  return (
    // Expanded window canvas constraint layout to 800px wide
    <div style={{ padding: '20px', fontFamily: 'Arial', maxWidth: '800px', margin: 'auto' }}>
      <h1 style={{ textAlign: 'center' }}>🤖 AI Support Agent</h1>

      {/* Expanded height window box panel to 600px tall */}
      <div style={{
        border: '2px solid #333',
        height: '600px',
        overflowY: 'scroll',
        marginBottom: '20px',
        padding: '15px',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
      }}>
        {/* Cleaned loop: Only ONE map layer mapping messages safely */}
        {chat.map((m, i) => (
          <div key={i} style={{ textAlign: m.sender === 'user' ? 'right' : 'left', margin: '15px 0' }}>
            <div style={{
              background: m.sender === 'user' ? '#007bff' : '#444',
              color: 'white',
              padding: '2px 14px',
              borderRadius: '15px',
              display: 'inline-block',
              textAlign: 'left',
              maxWidth: '75%' // Keeps message text from stretching awkwardly wide
            }}>
              <ReactMarkdown>{m.text}</ReactMarkdown>
            </div>
          </div>
        ))}
      </div>

      {/* Input Action Panel Layout controls */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          style={{ flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything..."
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button
          onClick={sendMessage}
          style={{
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;