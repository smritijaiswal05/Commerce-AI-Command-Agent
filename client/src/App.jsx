import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function App() {
  // Chat States
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { text: "👋 Hello! I am your store's AI Command Agent. How can I assist you with corporate policy, database tracking, or return workflows today?", sender: "ai" }
  ]);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(false);
  const [isEscalated, setIsEscalated] = useState(false);

  // FAQ Interactive State
  const [expandedFaq, setExpandedFaq] = useState(null);

  const messagesEndRef = useRef(null);

  // Auto-scroll layout to the latest message update bubble
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const faqs = [
    {
      question: "How do I track my order?",
      answer: "You can track your order live by typing your 4-digit order ID (e.g., #1024 or simply 1024) directly into our AI Chat Agent support panel."
    },
    {
      question: "What is your return policy?",
      answer: "We offer a 30-day return policy on most items. You can initiate a return live through this chat panel by typing 'I want to return order 1024'."
    },
    {
      question: "How long does shipping take?",
      answer: "Standard shipping takes 5–7 business days. Express shipping is available for 2–3 day delivery windows depending on your region."
    },
    {
      question: "Can I change my order after placing it?",
      answer: "Contact our support team executive immediately if you need to modify an order. We can update it instantly if it hasn't shipped out yet."
    }
  ];

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isEscalated) return;

    const userPrompt = input.trim();
    setInput("");
    setServerError(false);
    
    // Append user message locally
    setMessages(prev => [...prev, { text: userPrompt, sender: "user" }]);
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/chat', { prompt: userPrompt });
      
      setMessages(prev => [...prev, { text: response.data.reply, sender: "ai" }]);
      
      // Check if the backend gateway flagged a human escalation rule hook
      if (response.data.escalate) {
        setIsEscalated(true);
      }
    } catch (err) {
      console.error("Express Gateway Communication Fault:", err);
      setServerError(true);
    } finally {
      setLoading(false);
    }
  };

  // Helper utility to apply professional presentation conditional coloring card styles
  const getMessageBubbleStyle = (msg) => {
    if (msg.sender === 'user') {
      return "bg-slate-800 text-white rounded-br-none ml-auto max-w-[75%]";
    }

    const text = msg.text;
    if (text.includes('🚨 **Graceful Escalation')) {
      return "bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-none max-w-[85%] shadow-sm";
    }
    if (text.includes('🔄 **Workflow Triggered: Return')) {
      return "bg-amber-50 border border-amber-200 text-amber-900 rounded-bl-none max-w-[85%] shadow-sm";
    }
    if (text.includes('📦 **Workflow Triggered: Live')) {
      return "bg-cyan-50 border border-cyan-200 text-cyan-900 rounded-bl-none max-w-[85%] shadow-sm";
    }
    
    return "bg-white border border-slate-100 text-slate-800 rounded-bl-none max-w-[85%] shadow-sm";
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans antialiased text-slate-600">
      
      {/* 📊 LEFT SECTION: ENTERPRISE TOPOLOGY MONITOR PANEL */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 pb-6 border-b border-slate-100">
            <span className="text-3xl">🤖</span>
            <div>
              <h1 className="font-bold text-lg text-slate-800 tracking-tight leading-none">Commerce AI Agent</h1>
              <p className="text-xs text-slate-400 mt-1 font-medium">B.Tech 6th Sem Evaluation Panel</p>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Pipeline Infrastructure</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                <span className="text-sm font-medium text-slate-700">Node.js Gateway</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Port 5000</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                <span className="text-sm font-medium text-slate-700">Python ChromaDB</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Port 5001</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                <span className="text-sm font-medium text-slate-700">MongoDB Cabinet</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800">Active DB</span>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Active Pipeline Workflows</h3>
            <ul className="space-y-2 text-sm font-medium text-slate-600">
              <li className="flex items-center gap-2">🟢 <span className="hover:text-slate-900">Semantic Search (RAG)</span></li>
              <li className="flex items-center gap-2">📦 <span className="hover:text-slate-900">Live MongoDB Lookups</span></li>
              <li className="flex items-center gap-2">🔄 <span className="hover:text-slate-900">Dynamic State Mutations</span></li>
              <li className="flex items-center gap-2">🚨 <span className="hover:text-slate-900">Metadata Escalation Hooks</span></li>
            </ul>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs leading-relaxed text-slate-500">
          <strong>Architecture Note:</strong> Deep-learning embeddings are processed locally via ChromaDB vectors before forwarding variables straight to Gemini 2.5 models.
        </div>
      </div>

      {/* 💬 RIGHT SECTION: OPERATIONS INTERACTION SYSTEM */}
      <div className="flex-1 flex flex-col h-full bg-slate-50">
        
        {/* Top Header Status Strip */}
        <div className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm z-10">
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${isEscalated ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></span>
            <span className="text-sm font-semibold text-slate-700">
              {isEscalated ? "Session Flagged: Routed to Human Manager" : "All Pipeline Nodes Active"}
            </span>
          </div>
          <div className="text-xs text-slate-400 font-medium">Evaluation Workspace Status</div>
        </div>

        {/* Scrollable Chat & Component Display Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-5 py-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line shadow-sm ${getMessageBubbleStyle(msg)}`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-100 text-slate-400 px-5 py-4 rounded-2xl rounded-bl-none text-sm shadow-sm flex items-center gap-2">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  <span className="text-xs font-medium text-slate-400 ml-1">Analyzing channels...</span>
                </div>
              </div>
            )}

            {serverError && (
              <div className="max-w-md mx-auto bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium shadow-sm my-4">
                ❌ <div>Error: The Manager Server is not responding. Ensure port 5000 is running.</div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 🌟 INTEGRATED STATIC FAQS COMPONENT SECTION */}
          <div className="w-full max-w-4xl mx-auto pt-10 border-t border-slate-200 mt-12">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Common questions</h2>
              <p className="text-slate-400 text-xs mt-1 font-medium">Quick answers to frequently asked policy rules</p>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isExpanded = expandedFaq === index;
                return (
                  <div key={index} className="bg-white border border-slate-200 rounded-xl shadow-sm transition-all duration-150">
                    <button
                      onClick={() => setExpandedFaq(isExpanded ? null : index)}
                      className="w-full text-left px-5 py-4 flex justify-between items-center focus:outline-none"
                    >
                      <span className="font-semibold text-slate-700 text-sm">{faq.question}</span>
                      <span className={`text-slate-400 transition-transform duration-150 text-xs ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
                    </button>
                    {isExpanded && (
                      <div className="px-5 pb-4 text-slate-600 text-xs leading-relaxed border-t border-slate-50 pt-3 bg-slate-50 rounded-b-xl">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Form Chat Input Controller Strip */}
        <div className="bg-white border-t border-slate-200 p-6 z-10 shadow-md">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isEscalated}
              placeholder={isEscalated ? "Session locked out. Redirected to manager..." : "Ask about policies (returns, shipping) or track items using order tags like #1024..."}
              className="flex-1 border border-slate-300 rounded-xl px-5 py-3.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-800 focus:border-slate-800 disabled:bg-slate-100 disabled:text-slate-400 transition-all"
            />
            <button
              type="submit"
              disabled={loading || isEscalated || !input.trim()}
              className="bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all shadow disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
              Send Query
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}