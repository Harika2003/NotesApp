import React, { useState, useEffect } from 'react';
import './App-BEAUTIFUL.css';
import VersionControlEditor from './components/VersionControlEditor';
import LoginPage from './components/LoginPage';

// Beautiful Note Card Component
const BeautifulNoteCard = ({ note, onDelete, onEdit, onToggleFavorite }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    setIsDeleting(true);
    try {
      await onDelete(note._id);
    } catch (error) {
      setIsDeleting(false);
    }
  };

  const handleFavorite = () => {
    onToggleFavorite(note._id);
  };

  return (
    <div className="beautiful-note-card">
      <div className="card-header">
        <h3 className="card-title">
          {note.title && typeof note.title === 'string' 
            ? note.title 
            : 'Untitled Note'
          }
        </h3>
        <button 
          onClick={handleFavorite}
          className={`favorite-btn ${note.isFavorite ? 'favorited' : ''}`}
          title={note.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {note.isFavorite ? '⭐' : '☆'}
        </button>
      </div>
      
      <div className="card-content">
        <p className="note-summary">
          {note.summary && typeof note.summary === 'string' 
            ? note.summary 
            : (note.content && typeof note.content === 'string' 
              ? note.content.substring(0, 150) + '...'
              : 'No content available'
            )
          }
        </p>
      </div>
      
      <div className="card-footer">
        <span className="card-date">
          📅 {new Date(note.createdAt).toLocaleDateString()}
        </span>
        <span className="note-id">ID: {note._id.substring(0, 8)}...</span>
        <div className="card-actions">
          <button 
            onClick={() => onEdit(note)} 
            className="icon-btn edit-btn"
            title="Edit note"
          >
            ✏️
          </button>
          <button 
            onClick={handleDelete} 
            className="icon-btn delete-btn"
            title="Delete note"
            disabled={isDeleting}
          >
            {isDeleting ? '⏳' : '🗑️'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Beautiful Editor Component
const BeautifulEditor = ({ onSave, onCancel, initialNote = null }) => {
  const [title, setTitle] = useState(initialNote?.title || '');
  const [content, setContent] = useState(initialNote?.content || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim()) {
      alert('Please fill in both title and content');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({ title: title.trim(), content: content.trim() });
      setTitle('');
      setContent('');
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="beautiful-editor">
      <div className="editor-header">
        <h2>{initialNote ? '✏️ Edit Note' : '✨ Create New Note'}</h2>
        <button onClick={onCancel} className="close-btn">✖️</button>
      </div>
      
      <form onSubmit={handleSubmit} className="editor-form">
        <div className="form-group">
          <label className="form-label">📝 Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter an amazing title..."
            className="form-input"
            autoFocus
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">📄 Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts, ideas, or notes here..."
            className="form-textarea"
            rows={8}
          />
        </div>
        
        <div className="form-actions">
          <button type="button" onClick={onCancel} className="btn btn-cancel">
            ❌ Cancel
          </button>
          <button type="submit" disabled={isSaving} className="btn btn-save">
            {isSaving ? '💾 Saving...' : '💾 Save Note'}
          </button>
        </div>
      </form>
    </div>
  );
};

// Empty State Component
const EmptyState = ({ onCreateNote }) => (
  <div className="empty-state">
    <div className="empty-icon">📝</div>
    <h2>No Notes Yet</h2>
    <p>Start by creating your first note!</p>
    <button onClick={onCreateNote} className="btn btn-primary btn-large">
      ✨ Create Your First Note
    </button>
  </div>
);

// Loading Component
const LoadingSpinner = () => (
  <div className="loading-container">
    <div className="spinner"></div>
    <p>Loading your notes...</p>
  </div>
);

// Error Component
const ErrorDisplay = ({ error, onRetry }) => (
  <div className="error-container">
    <div className="error-icon">⚠️</div>
    <h3>Something went wrong</h3>
    <p>{error}</p>
    <button onClick={onRetry} className="btn btn-retry">
      🔄 Try Again
    </button>
  </div>
);

function App() {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'favorites'
  const API_BASE = 'http://localhost:5000/api';

  // Handle login
  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setLoading(false);
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setNotes([]);
  };

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setLoading(false);
      } catch (error) {
        console.error('Failed to parse saved user data');
        localStorage.removeItem('user');
      }
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch notes
  const fetchNotes = async () => {
    if (!user) return; // Don't fetch if user is not logged in
    
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${API_BASE}/notes`);
      
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      const data = await response.json();
      setNotes(data);
      
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Failed to fetch notes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch notes when user logs in
  useEffect(() => {
    if (user) {
      fetchNotes();
    }
  }, [user]);

  // Save note
  const saveNote = async (noteData) => {
    try {
      const response = await fetch(`${API_BASE}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData),
      });

      if (!response.ok) {
        throw new Error('Failed to save note');
      }

      const savedNote = await response.json();
      setNotes(prev => [savedNote, ...prev]);
      setIsEditing(false);
      setEditingNote(null);
      
      return savedNote;
    } catch (error) {
      console.error('Save error:', error);
      setError('Failed to save note: ' + error.message);
      throw error;
    }
  };

  // Update note with version control
  const updateNote = async (noteData) => {
    try {
      const response = await fetch(`${API_BASE}/notes/${noteData.originalNoteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData),
      });

      if (!response.ok) {
        throw new Error('Failed to update note');
      }

      const updatedNote = await response.json();
      
      // Update the note in the list (no new note creation)
      setNotes(prev => prev.map(note => 
        note._id === updatedNote._id ? updatedNote : note
      ));
      
      setIsEditing(false);
      setEditingNote(null);
      
      return updatedNote;
    } catch (error) {
      console.error('Update error:', error);
      setError('Failed to update note: ' + error.message);
      throw error;
    }
  };

  // Delete note
  const deleteNote = async (noteId) => {
    try {
      const response = await fetch(`${API_BASE}/notes/${noteId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete note');
      }

      setNotes(prev => prev.filter(note => note._id !== noteId));
      console.log('✅ Note deleted');
    } catch (error) {
      console.error('❌ Delete error:', error);
      setError('Failed to delete note: ' + error.message);
      throw error;
    }
  };

  // Test connection
  const testConnection = async () => {
    try {
      const response = await fetch(`${API_BASE}/test`);
      
      if (response.ok) {
        const data = await response.json();
        alert('✅ ' + data.message);
      } else {
        alert('❌ Backend responded with error');
      }
    } catch (error) {
      alert('❌ Cannot connect to backend. Make sure it\'s running on port 5000.');
    }
  };

  // Toggle favorite status
  const toggleFavorite = async (noteId) => {
    try {
      const response = await fetch(`${API_BASE}/notes/${noteId}/favorite`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Failed to toggle favorite');
      }

      const updatedNote = await response.json();
      
      // Update the note in the local state
      setNotes(prev => prev.map(note => 
        note._id === noteId ? updatedNote : note
      ));
      
      console.log(`Note ${noteId} ${updatedNote.isFavorite ? 'added to' : 'removed from'} favorites`);
      
    } catch (error) {
      console.error('Toggle favorite error:', error);
    }
  };

  // Filter notes based on active tab
  const filteredNotes = notes.filter(note => {
    if (activeTab === 'favorites') {
      return note.isFavorite;
    }
    return true; // Show all notes for 'all' tab
  });

  // Get counts for tabs
  const allNotesCount = notes.length;
  const favoriteNotesCount = notes.filter(note => note.isFavorite).length;

  // Refresh note data
  const refreshNoteData = async () => {
    await fetchNotes();
  };

  // Edit note
  const editNote = (note) => {
    setEditingNote(note);
    setIsEditing(true);
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const title = e.target.title.value.trim();
    const content = e.target.content.value.trim();
    
    if (!title || !content) {
      alert('Please fill in both title and content');
      return;
    }

    try {
      setIsSaving(true);
      if (editingNote) {
        await updateNote({
          title,
          content,
          originalNoteId: editingNote._id
        });
      } else {
        await saveNote({ title, content });
      }
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    setIsEditing(false);
    setEditingNote(null);
    setTitle('');
    setContent('');
  };

  return (
    <div className="beautiful-app">
      {/* Show login page if user is not logged in */}
      {!user ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <>
          {/* Header */}
          <header className="beautiful-header">
            <div className="header-content">
              <div className="logo">
                📝 AI Notes App
              </div>
              <div className="header-actions">
                <button 
                  onClick={() => setIsEditing(true)}
                  className="btn btn-primary"
                >
                  ✨ New Note
                </button>
                <div className="user-menu">
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    className="user-avatar"
                  />
                  <span className="user-name">{user.name}</span>
                  <button 
                    onClick={handleLogout}
                    className="btn btn-logout"
                    title="Logout"
                  >
                    🚪
                  </button>
                </div>
              </div>
            </div>
          </header>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          📚 All Notes ({allNotesCount})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          ⭐ Favorites ({favoriteNotesCount})
        </button>
      </div>

      {/* Main Content */}
      <main className="beautiful-main">
        {error && (
          <ErrorDisplay 
            error={error} 
            onRetry={() => {
              setError('');
              fetchNotes();
            }} 
          />
        )}

        {loading && !error && <LoadingSpinner />}

        {!loading && !error && (
          <>
            {isEditing ? (
              <VersionControlEditor
                note={editingNote}
                onSave={editingNote ? updateNote : saveNote}
                onCancel={handleCancel}
                onNoteUpdate={refreshNoteData}
              />
            ) : (
              <>
                {filteredNotes.length === 0 ? (
                  <EmptyState onCreateNote={() => setIsEditing(true)} />
                ) : (
                  <>
                    <div className="notes-header">
                      <h2>📚 {activeTab === 'favorites' ? 'Favorite Notes' : 'Your Notes'} ({filteredNotes.length})</h2>
                      <p>{activeTab === 'favorites' ? 'Your starred notes' : 'Click on any note to edit, or create a new one!'}</p>
                    </div>
                    <div className="notes-grid">
                      {filteredNotes.map(note => (
                        <BeautifulNoteCard
                          key={note._id}
                          note={note}
                          onDelete={deleteNote}
                          onEdit={editNote}
                          onToggleFavorite={toggleFavorite}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="beautiful-footer">
        <p>🚀 AI Notes App - Built with ❤️ and React</p>
      </footer>
        </>
      )}
    </div>
  );
}

export default App;
