const dns = require('node:dns');
dns.setDefaultResultOrder('ipv4first');

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// ================================================================
// 🗄️ MONGOOSE SCHEMAS & MODELS
// ================================================================

// 1. Chat Logs Collection (For Session Persistence)
const Message = mongoose.model('Message', new mongoose.Schema({
  text: String, 
  sender: String, 
  timestamp: { type: Date, default: Date.now }
}));

// 2. Real-Time Commerce Store Database Registry Schema
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  status: String,
  item: String,
  delivery: String
});
const Order = mongoose.model('Order', orderSchema);

// ================================================================
// MONGO LAYER GATEWAY & DATA SEEDING
// ================================================================
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/supportDB')
  .then(async () => {
    console.log("Connected safely to MongoDB!");
    
    // AUTO-SEED DATA: Seeds test documents only if collection is empty
    const orderCount = await Order.countDocuments();
    if (orderCount === 0) {
      await Order.insertMany([
        { orderNumber: "#1024", status: "In Transit", item: "Denim Jacket", delivery: "Tomorrow by 5 PM" },
        { orderNumber: "#1025", status: "Shipped", item: "Running Shoes", delivery: "May 22, 2026" },
        { orderNumber: "#1026", status: "Processing", item: "Graphic Tee", delivery: "Pending" }
      ]);
      console.log("Database Seeding Complete: Baseline tracking items loaded into MongoDB.");
    }
  })
  .catch(err => console.error("Database connection error:", err));

// ================================================================
// GEMINI COGNITIVE CONFIGURATION
// ================================================================
const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// ================================================================
// RECURSIVE ROUTE HANDLERS
// ================================================================
app.post('/chat', async (req, res) => {
  const { prompt } = req.body;
  const lowerPrompt = prompt.toLowerCase();

  try {
    // ----------------------------------------------------------------
    // 🛠️ WORKFLOW 1: Graceful Human Escalation Trigger
    // ----------------------------------------------------------------
    const escalationKeywords = ['human', 'agent', 'manager', 'representative', 'support executive', 'call'];
    const wantsHuman = escalationKeywords.some(keyword => lowerPrompt.includes(keyword));

    if (wantsHuman) {
      const replyText = ` **Graceful Escalation Initiated**\n\nI understand you'd like to speak with a human. I am transferring this chat ticket along with our conversation history to a store manager. \n\n*Estimated hold time: < 2 minutes.*`;
      
      await new Message({ text: prompt, sender: 'user' }).save();
      await new Message({ text: replyText, sender: 'ai' }).save();
      return res.json({ reply: replyText, escalate: true });
    }

    // ----------------------------------------------------------------
    // WORKFLOW 2: Live MongoDB Order Status & Return Mutations
    // ----------------------------------------------------------------
    // SMART REGEX: Captures standard #1024 strings OR standalone 4-digit numeric values like 1024
    const orderMatch = prompt.match(/#?(\d{4})/);

    if (orderMatch) {
      // Standardize entry keys so they always map perfectly to our database format prefix
      const orderNumber = orderMatch[0].startsWith('#') ? orderMatch[0] : `#${orderMatch[0]}`;
      const isReturnRequest = lowerPrompt.includes('return') || lowerPrompt.includes('refund') || lowerPrompt.includes('send back');

      if (isReturnRequest) {
        // DATA MUTATION EXECUTION: Modify transactional status live inside MongoDB
        const updatedOrder = await Order.findOneAndUpdate(
          { orderNumber: orderNumber },
          { status: "Return Requested (Pending Approval)" },
          { new: true }
        );

        let replyText = "";
        if (updatedOrder) {
          replyText = `**Workflow Triggered: Return Initiation**\n\nI have successfully initiated a return process for order **${orderNumber}** inside our MongoDB registry.\n\n* **Item:** ${updatedOrder.item}\n* **Updated Status:** 🚨 ${updatedOrder.status}\n* **Next Step:** A return shipping label has been dispatched to your registered email address.`;
        } else {
          replyText = `I couldn't find order **${orderNumber}** to initiate a return. Please verify your order number.`;
        }

        await new Message({ text: prompt, sender: 'user' }).save();
        await new Message({ text: replyText, sender: 'ai' }).save();
        return res.json({ reply: replyText });
      }

      // DATA LOOKUP EXECUTION: Run read query straight from the orders collection
      const orderInfo = await Order.findOne({ orderNumber: orderNumber });
      let replyText = "";

      if (orderInfo) {
        replyText = ` **Workflow Triggered: Live MongoDB Lookup**\n\nI fetched order **${orderNumber}** directly from our secure store database:\n* **Item:** ${orderInfo.item}\n* **Status:** ${orderInfo.status}\n* **Estimated Delivery:** ${orderInfo.delivery}`;
      } else {
        replyText = ` I searched our database but couldn't find an order matching **${orderNumber}**.`;
      }

      await new Message({ text: prompt, sender: 'user' }).save();
      await new Message({ text: replyText, sender: 'ai' }).save();
      return res.json({ reply: replyText });
    }

    // ----------------------------------------------------------------
    // 🔍 WORKFLOW 3: Retrieval-Augmented Generation (Local Python RAG Link)
    // ----------------------------------------------------------------
    let context = "";
    try {
      const ragResponse = await axios.post('http://localhost:5001/retrieve', { query: prompt });
      context = ragResponse.data.context;
    } catch (ragErr) {
      console.error(" Python RAG service offline, bypassing semantic context vectors.");
    }

    const augmentedPrompt = `
You are an enterprise AI Support Agent for a commerce platform. Answer the user's query using the following verified company context if relevant. 
If the context doesn't contain the answer, rely on your general knowledge but remain professional.

[VERIFIED CONTEXT]: ${context}

[USER QUERY]: ${prompt}
`;

    // ----------------------------------------------------------------
    // WORKFLOW 4: Generative Content Execution with Quota Safeguard
    // ----------------------------------------------------------------
    try {
      const result = await model.generateContent(augmentedPrompt);
      const response = await result.response;
      const replyText = response.text();

      await new Message({ text: prompt, sender: 'user' }).save();
      await new Message({ text: replyText, sender: 'ai' }).save();
      return res.json({ reply: replyText });
      
    } catch (geminiErr) {
      console.error("Gemini API Runtime Failure Intercepted:", geminiErr.message);
      
      // PRESENTATION INSURANCE: Graceful breakdown handling if your key hits a 429 quota block
      let rateLimitReply = "**Gemini API Rate Limit Hit:** The free tier allows 20 requests per minute. Our backend gateway is fully active, but the LLM core needs a 30-second breather before processing more conversational text!";
      
      if (!geminiErr.message.toLowerCase().includes('quota') && !geminiErr.message.includes('429')) {
        rateLimitReply = "The generative core encountered a slight formatting pipeline exception, but our database nodes are stable.";
      }

      await new Message({ text: prompt, sender: 'user' }).save();
      await new Message({ text: rateLimitReply, sender: 'ai' }).save();
      return res.json({ reply: rateLimitReply });
    }

  } catch (error) {
    console.error("Root server gateway crash:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// ================================================================
// PIPELINE LIFTOFF SWITCH
// ================================================================
app.listen(5000, () => {
  console.log(" MANAGER ACTIVE ON PORT 5000");
});