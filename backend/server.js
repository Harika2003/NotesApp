import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import noteRoutes from './routes/noteRoutes.js';

dotenv.config();

const app = express();

// Enable CORS for all routes
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

// Routes
app.use('/api/notes', noteRoutes);

// MongoDB connection with fallback
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.log('❌ MongoDB connection failed:', err.message);
    console.log('🔄 Trying local MongoDB fallback...');
    
    // Fallback to local MongoDB
    mongoose.connect('mongodb://localhost:27017/ai-notes')
      .then(() => console.log('✅ Local MongoDB connected'))
      .catch(localErr => {
        console.log('❌ Local MongoDB also failed:', localErr.message);
        console.log('⚠️  App will run but notes won\'t persist');
      });
  });

app.listen(5000, () => console.log('Server running on port 5000'));
