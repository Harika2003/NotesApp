import React from 'react';
import NoteCard from './NoteCard';

const NotesList = ({ 
  notes, 
  onDeleteNote, 
  onEditNote, 
  onViewVersions, 
  onViewFlashcards, 
  onChatWithNote 
}) => {
  if (notes.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📭</div>
        <h2>No notes yet</h2>
        <p>Create your first note to get started!</p>
      </div>
    );
  }

  return (
    <div className="notes-list">
      <div className="notes-grid">
        {notes.map((note) => (
          <NoteCard
            key={note._id}
            note={note}
            onDelete={onDeleteNote}
            onEdit={onEditNote}
            onViewVersions={onViewVersions}
            onViewFlashcards={onViewFlashcards}
            onChatWithNote={onChatWithNote}
          />
        ))}
      </div>
    </div>
  );
};

export default NotesList;
