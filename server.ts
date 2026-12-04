import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // In-memory appointments fallback / cache
  const appointments: any[] = [];

  // API Routes
  app.post('/api/appointments', (req, res) => {
    try {
      const appointmentData = req.body;
      if (!appointmentData.firstName || !appointmentData.lastName || !appointmentData.phone || !appointmentData.service || !appointmentData.date) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
      }

      const newAppointment = {
        id: 'AURA-' + Math.floor(100000 + Math.random() * 900000),
        ...appointmentData,
        createdAt: new Date().toISOString(),
        status: 'Confirmed'
      };

      appointments.push(newAppointment);
      console.log('New Appointment Booked:', newAppointment);

      return res.json({
        success: true,
        message: 'Appointment booked successfully!',
        appointment: newAppointment
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message || 'Server error' });
    }
  });

  app.get('/api/appointments', (req, res) => {
    res.json({ success: true, appointments });
  });

  // Gemini Chatbot Endpoint
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { messages } = req.body; // array of { role: 'user' | 'model', text: string }
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ success: false, error: 'Messages array required' });
      }

      const contents = messages.map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents,
        config: {
          systemInstruction: 'You are AuraSmile AI, an expert, warm, and professional virtual dental assistant for AuraSmile Advanced Dental Care in Beverly Hills. You provide expert guidance on oral hygiene, dental procedures (implants, aligners, root canals, whitening, veneers, braces), and help patients schedule appointments. Keep answers concise, empathetic, and encouraging.'
        }
      });

      return res.json({
        success: true,
        reply: response.text || 'I am here to help you with your dental care questions!'
      });
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      return res.status(500).json({ success: false, error: err.message || 'Failed to generate AI response' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
