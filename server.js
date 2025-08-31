const express = require('express');
const { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } = require('@google/generative-ai');
const dotenv = require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
app.use(express.json());

// ✅ Use correct Gemini model name
const MODEL_NAME = "gemini-1.5-pro"; // or "gemini-1.5-flash" for faster & cheaper responses
const API_KEY = process.env.API_KEY;

async function runChat(userInput) {
  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const generationConfig = {
    temperature: 0.9,
    topK: 1,
    topP: 1,
    maxOutputTokens: 1000,
  };

  const safetySettings = [
    {
      category: HarmCategory.HARM_CATEGORY_HARASSMENT,
      threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
    // Add other safety categories if needed
  ];

  // Start chat session
  const chat = model.startChat({
    generationConfig,
    safetySettings,
    history: [
      {
        role: "model",
        parts: [{ text: "Hello! Welcome to AquaVeda bot: AlterDroid. How can I assist you today?" }],
      }
    ],
  });

  // Send user input
  const result = await chat.sendMessage(userInput);

  // ✅ Safely return response text
  return result.response.candidates?.[0]?.content?.parts?.[0]?.text || "No response received.";
}

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.get('/loader.gif', (req, res) => {
  res.sendFile(__dirname + '/loader.gif');
});

app.post('/chat', async (req, res) => {
  try {
    const userInput = req.body?.userInput;
    console.log('incoming /chat req', userInput);

    if (!userInput) {
      return res.status(400).json({ error: 'Invalid request body' });
    }

    const response = await runChat(userInput);
    res.json({ response });
  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(port, () => {
  console.log(`✅ Server listening on port ${port}`);
});
