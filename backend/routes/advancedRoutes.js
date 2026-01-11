import express from 'express';
import Note from '../models/Note.js';
import { 
  summarize, 
  generateTags, 
  explainConcept, 
  generateFlashcards, 
  chatWithNote 
} from '../services/aiFeatures.js';

const router = express.Router();

// Generate AI summary for existing note
router.post('/:id/summarize', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    const summary = await summarize(note.content);
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

// Generate AI tags for existing note
router.post('/:id/tags', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    const tags = await generateTags(note.content);
    note.tags = tags;
    await note.save();
    
    res.json({ tags });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate tags' });
  }
});

// Generate flashcards from note
router.post('/:id/flashcards', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    const flashcards = await generateFlashcards(note.content);
    note.flashcards = flashcards;
    await note.save();
    
    res.json({ flashcards });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate flashcards' });
  }
});

// Chat with AI about specific note
router.post('/:id/chat', async (req, res) => {
  try {
    const { question } = req.body;
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    const answer = await chatWithNote(note.content, question);
    
    // Add chat to note's chat history
    note.aiChat.push({
      question,
      answer,
      timestamp: new Date()
    });
    
    await note.save();
    
    res.json({ answer });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process chat' });
  }
});

// Explain a concept
router.post('/explain', async (req, res) => {
  try {
    const { topic, difficulty } = req.body;
    const explanation = await explainConcept(topic, difficulty || 'intermediate');
    res.json({ explanation });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate explanation' });
  }
});

// Create new version of note
router.post('/:id/version', async (req, res) => {
  try {
    const { content } = req.body;
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    // Add new version
    note.versions.push({
      content: note.content,
      timestamp: new Date()
    });
    
    // Update current content
    note.content = content;
    note.lastAccessed = new Date();
    
    await note.save();
    
    res.json({ note });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create version' });
  }
});

// Get note versions
router.get('/:id/versions', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    res.json({ versions: note.versions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch versions' });
  }
});

// Update learning progress
router.put('/:id/progress', async (req, res) => {
  try {
    const { timesReviewed, streakDays } = req.body;
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    note.learningProgress = {
      timesReviewed: timesReviewed || note.learningProgress.timesReviewed,
      lastReviewed: new Date(),
      streakDays: streakDays || note.learningProgress.streakDays
    };
    
    await note.save();
    
    res.json({ progress: note.learningProgress });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

export default router;
