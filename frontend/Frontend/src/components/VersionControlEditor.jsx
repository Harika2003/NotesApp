import React, { useState, useEffect, useRef } from 'react';

const VersionControlEditor = ({ note, onSave, onCancel, onNoteUpdate }) => {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [isSaving, setIsSaving] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [previewedVersion, setPreviewedVersion] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  
  const titleRef = useRef(null);
  const contentRef = useRef(null);

  // Store original values for comparison
  const originalTitle = note?.title || '';
  const originalContent = note?.content || '';

  // Initialize with original note data for undo
  useEffect(() => {
    if (note) {
      setUndoStack([{
        title: note.title,
        content: note.content,
        timestamp: new Date().toISOString()
      }]);
    }
  }, [note]);

  // Focus on first render
  useEffect(() => {
    if (titleRef.current) {
      titleRef.current.focus();
    }
  }, []);

  // Check if there are actual changes
  const hasChanges = title !== originalTitle || content !== originalContent;

  // Save current state to undo stack
  const saveToUndoStack = () => {
    const currentState = {
      title,
      content,
      timestamp: new Date().toISOString()
    };
    setUndoStack(prev => [...prev, currentState]);
    setRedoStack([]); // Clear redo stack when new action is performed
  };

  // Handle title change
  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    saveToUndoStack();
  };

  // Handle content change
  const handleContentChange = (e) => {
    const newContent = e.target.value;
    setContent(newContent);
    saveToUndoStack();
  };

  // Undo functionality
  const handleUndo = () => {
    if (undoStack.length > 1) { // Keep at least one state
      const newUndoStack = [...undoStack];
      const currentState = newUndoStack.pop();
      
      setRedoStack(prev => [...prev, currentState]);
      setUndoStack(newUndoStack);
      
      const previousState = newUndoStack[newUndoStack.length - 1];
      setTitle(previousState.title);
      setContent(previousState.content);
    }
  };

  // Redo functionality
  const handleRedo = () => {
    if (redoStack.length > 0) {
      const newRedoStack = [...redoStack];
      const nextState = newRedoStack.pop();
      
      const currentState = {
        title,
        content,
        timestamp: new Date().toISOString()
      };
      
      setUndoStack(prev => [...prev, currentState]);
      setRedoStack(newRedoStack);
      setTitle(nextState.title);
      setContent(nextState.content);
    }
  };

  // Handle save
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim()) {
      alert('Please fill in both title and content');
      return;
    }

    // If no changes made, just cancel
    if (!hasChanges) {
      onCancel();
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        title: title.trim(),
        content: content.trim(),
        originalNoteId: note?._id,
        hasChanges: hasChanges
      });
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle preview version
  const handlePreviewVersion = (version) => {
    setPreviewedVersion(version);
  };

  // Handle restore from preview
  const handleRestoreFromPreview = () => {
    if (previewedVersion) {
      setTitle(previewedVersion.title);
      setContent(previewedVersion.content);
      setPreviewedVersion(null);
      saveToUndoStack();
    }
  };

  // Handle cancel preview
  const handleCancelPreview = () => {
    setPreviewedVersion(null);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        if (e.key === 'z') {
          e.preventDefault();
          handleUndo();
        } else if (e.key === 'y') {
          e.preventDefault();
          handleRedo();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undoStack, redoStack]);

  // Get versions from note
  const versions = note?.versions || [];

  return (
    <div className="version-control-editor">
      <div className="editor-header">
        <h2>{note ? '✏️ Edit Note' : '✨ Create New Note'}</h2>
        <div className="editor-toolbar">
          <button 
            onClick={handleUndo} 
            disabled={undoStack.length <= 1}
            className="toolbar-btn undo-btn"
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button 
            onClick={handleRedo} 
            disabled={redoStack.length === 0}
            className="toolbar-btn redo-btn"
            title="Redo (Ctrl+Y)"
          >
            ↷ Redo
          </button>
          {note && versions.length > 0 && (
            <button 
              onClick={() => setShowVersions(true)}
              className="toolbar-btn versions-btn"
              title="View Version History"
            >
              📜 Versions ({versions.length})
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="editor-form">
        <div className="form-group">
          <label className="form-label">📝 Title</label>
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Enter note title..."
            className="form-input"
            required
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">📄 Content</label>
          <textarea
            ref={contentRef}
            value={content}
            onChange={handleContentChange}
            placeholder="Write your thoughts, ideas, or notes here..."
            className="form-textarea"
            rows={8}
            required
          />
        </div>
        
        <div className="form-actions">
          <button type="button" onClick={onCancel} className="btn btn-cancel">
            ❌ Cancel
          </button>
          <button 
            type="submit" 
            disabled={isSaving} 
            className="btn btn-save"
          >
            {isSaving ? '💾 Saving...' : (hasChanges ? '💾 Save Changes' : '💾 No Changes')}
          </button>
        </div>
      </form>

      {/* Version History Modal */}
      {showVersions && (
        <div className="version-overlay">
          <div className="version-modal">
            <div className="version-header">
              <h3>📜 Version History</h3>
              <button 
                onClick={() => setShowVersions(false)}
                className="close-btn"
              >
                ✖️
              </button>
            </div>
            
            {versions.length > 0 ? (
              <div className="versions-list">
                {versions.map((version, index) => (
                  <div key={index} className="version-item">
                    <div className="version-info">
                      <strong>Version {versions.length - index}</strong>
                      <span className="version-date">
                        {new Date(version.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="version-content">
                      <p><strong>Title:</strong> {version.title}</p>
                      <p><strong>Content:</strong> {version.content.substring(0, 100)}...</p>
                    </div>
                    <div className="version-actions">
                      <button 
                        onClick={() => handlePreviewVersion(version)}
                        className="btn btn-preview"
                      >
                        👁️ Preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-versions">No previous versions available</p>
            )}
          </div>
        </div>
      )}

      {/* Version Preview Modal */}
      {previewedVersion && (
        <div className="version-overlay">
          <div className="version-modal">
            <div className="version-header">
              <h3>👁️ Version Preview</h3>
            </div>
            
            <div className="version-preview-content">
              <div className="preview-info">
                <strong>From:</strong> {new Date(previewedVersion.timestamp).toLocaleString()}
              </div>
              <div className="preview-form">
                <div className="form-group">
                  <label className="form-label">📝 Title</label>
                  <input
                    type="text"
                    value={previewedVersion.title}
                    readOnly
                    className="form-input preview-input"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">📄 Content</label>
                  <textarea
                    value={previewedVersion.content}
                    readOnly
                    className="form-textarea preview-input"
                    rows={8}
                  />
                </div>
              </div>
            </div>
            
            <div className="preview-actions">
              <button 
                onClick={handleCancelPreview}
                className="btn btn-cancel"
              >
                ❌ Cancel
              </button>
              <button 
                onClick={handleRestoreFromPreview}
                className="btn btn-restore"
              >
                🔄 Restore This Version
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VersionControlEditor;
