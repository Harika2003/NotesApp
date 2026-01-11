
import express from 'express';
import Note from '../models/Note.js';
import { summarize } from '../services/aiService.js';

const router = express.Router();

// GET all notes
router.get('/', async (req, res) => {
  try {
    console.log('GET /api/notes - Fetching all notes');
    const notes = await Note.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${notes.length} notes`);
    res.json(notes);
  } catch (error) {
    console.error('❌ Error fetching notes:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// POST create new note
router.post('/', async (req, res) => {
  try {
    console.log('POST /api/notes - Creating new note');
    console.log('Request body:', req.body);
    
    const { title, content } = req.body;
    
    if (!title || !content) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ 
        error: 'Title and content are required',
        details: { title: !!title, content: !!content }
      });
    }
    
    console.log('🤖 Generating AI summary...');
    const summary = await summarize(content);
    console.log('✅ Summary generated');
    
    const noteData = {
      title: title.trim(),
      content: content.trim(),
      summary,
      tags: [], // Will be populated by AI in future
      versions: [], // Will track versions
      flashcards: [], // Will be populated by AI in future
      aiChat: [], // Will track AI conversations
      format: 'text',
      language: 'en',
      isFavorite: false,
      viewCount: 0,
      learningProgress: {
        timesReviewed: 0,
        lastReviewed: null,
        streakDays: []
      }
    };
    
    console.log('💾 Saving note to database...');
    const note = await Note.create(noteData);
    console.log('✅ Note created successfully:', note._id);
    
    res.status(201).json(note);
  } catch (error) {
    console.error('❌ Error creating note:', error);
    res.status(500).json({ 
      error: 'Failed to create note',
      details: error.message 
    });
  }
});

// GET single note
router.get('/:id', async (req, res) => {
  try {
    console.log(`GET /api/notes/${req.params.id} - Fetching single note`);
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      console.log('❌ Note not found');
      return res.status(404).json({ error: 'Note not found' });
    }
    
    // Update view count
    note.viewCount += 1;
    note.lastAccessed = new Date();
    await note.save();
    
    console.log('✅ Note fetched successfully');
    res.json(note);
  } catch (error) {
    console.error('❌ Error fetching note:', error);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// PUT update note with version control
router.put('/:id', async (req, res) => {
  try {
    console.log(`PUT /api/notes/${req.params.id} - Updating note with version control`);
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      console.log('❌ Note not found');
      return res.status(404).json({ error: 'Note not found' });
    }
    
    const { title, content, hasChanges } = req.body;
    
    // Only create version if there are actual changes
    if (hasChanges && (note.title !== title || note.content !== content)) {
      // Create version before updating
      note.versions.push({
        title: note.title,
        content: note.content,
        timestamp: new Date()
      });
      
      console.log(`📝 Created new version. Total versions: ${note.versions.length + 1}`);
    } else {
      console.log('ℹ️ No changes detected, skipping version creation');
    }
    
    // Update note
    note.title = title.trim();
    note.content = content.trim();
    note.summary = await summarize(content);
    note.updatedAt = new Date();
    
    await note.save();
    console.log('✅ Note updated successfully');
    
    res.json(note);
  } catch (error) {
    console.error('❌ Error updating note:', error);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// DELETE note
router.delete('/:id', async (req, res) => {
  try {
    console.log(`DELETE /api/notes/${req.params.id} - Deleting note`);
    const note = await Note.findByIdAndDelete(req.params.id);
    
    if (!note) {
      console.log('❌ Note not found');
      return res.status(404).json({ error: 'Note not found' });
    }
    
    console.log('✅ Note deleted successfully');
    res.json({ message: 'Note deleted successfully', noteId: req.params.id });
  } catch (error) {
    console.error('❌ Error deleting note:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
