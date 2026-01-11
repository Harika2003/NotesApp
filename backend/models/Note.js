
import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  summary: { type: String, required: true },
  tags: [{ type: String }],
  versions: [{
    content: String,
    timestamp: { type: Date, default: Date.now }
  }],
  flashcards: [{
    question: String,
    answer: String,
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
  }],
  aiChat: [{
    question: String,
    answer: String,
    timestamp: { type: Date, default: Date.now }
  }],
  format: { type: String, enum: ['text', 'markdown', 'code'], default: 'text' },
  language: { type: String, default: 'en' },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
  subject: String,
  isFavorite: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 },
  lastAccessed: { type: Date, default: Date.now },
  learningProgress: {
    timesReviewed: { type: Number, default: 0 },
    lastReviewed: { type: Date },
    streakDays: [Number]
  }
}, { timestamps: true });

// Create text index for semantic search
noteSchema.index({ 
  title: 'text', 
  content: 'text', 
  summary: 'text', 
  tags: 'text' 
});

export default mongoose.model('Note', noteSchema);
