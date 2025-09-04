"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Save, 
  Download, 
  Share2, 
  Clock, 
  User,
  Edit3,
  Trash2,
  Plus
} from 'lucide-react';

interface Note {
  id: string;
  content: string;
  userId: string;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NotesProps {
  callId: string;
  currentUserId: string;
  currentUserName: string;
}

export function Notes({ callId, currentUserId, currentUserName }: NotesProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNote, setCurrentNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const loadNotes = useCallback(async () => {
    try {
      const res = await fetch(`/api/call/${callId}/notes`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes);
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  }, [callId]);

  const saveCurrentNote = useCallback(async () => {
    if (!currentNote.trim()) return;

    setIsSaving(true);
    try {
      const res = await fetch(`/api/call/${callId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: currentNote }),
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentNote('');
        setLastSaved(new Date());
        loadNotes(); // Refresh notes list
      }
    } catch (error) {
      console.error('Failed to save note:', error);
    } finally {
      setIsSaving(false);
    }
  }, [currentNote, callId, loadNotes]);

  // Load notes on component mount and poll for updates
  useEffect(() => {
    loadNotes();
    
    // Poll for new notes every 5 seconds
    const interval = setInterval(() => {
      loadNotes();
    }, 5000);

    return () => clearInterval(interval);
  }, [callId]); // Only depend on callId, not loadNotes to avoid infinite re-renders

  // Auto-save current note
  useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    if (currentNote.trim()) {
      saveTimeoutRef.current = setTimeout(() => {
        saveCurrentNote();
      }, 2000); // Auto-save after 2 seconds of inactivity
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [currentNote, saveCurrentNote]);

  const updateNote = async (noteId: string, content: string) => {
    try {
      const res = await fetch(`/api/call/${callId}/notes/${noteId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        setEditingNoteId(null);
        setEditingContent('');
        loadNotes(); // Refresh notes list
      }
    } catch (error) {
      console.error('Failed to update note:', error);
    }
  };

  const deleteNote = async (noteId: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      const res = await fetch(`/api/call/${callId}/notes/${noteId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        loadNotes(); // Refresh notes list
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  };

  const downloadNotes = () => {
    const notesText = notes.map(note => 
      `[${new Date(note.createdAt).toLocaleString()}] ${note.userName}:\n${note.content}\n\n`
    ).join('---\n');
    
    const blob = new Blob([notesText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `call-notes-${callId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-gray-800 p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Edit3 className="w-5 h-5" />
          Call Notes ({notes.length})
        </h3>
        <div className="flex items-center gap-2">
          {lastSaved && (
            <div className="text-gray-400 text-xs flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Saved {formatTime(lastSaved)}
            </div>
          )}
          <button
            onClick={downloadNotes}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Download notes"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Current Note Input */}
      <div className="mb-4">
        <div className="bg-gray-700 rounded-lg p-3">
          <textarea
            ref={textareaRef}
            value={currentNote}
            onChange={(e) => setCurrentNote(e.target.value)}
            placeholder="Take notes during the call..."
            className="w-full bg-transparent text-white placeholder-gray-400 resize-none border-none outline-none"
            rows={4}
            disabled={isSaving}
          />
          <div className="flex items-center justify-between mt-2">
            <div className="text-gray-400 text-xs">
              {currentNote.length} characters
            </div>
            <button
              onClick={saveCurrentNote}
              disabled={!currentNote.trim() || isSaving}
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <Save className="w-3 h-3" />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {notes.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <Edit3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No notes yet</p>
            <p className="text-sm">Start taking notes above</p>
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="bg-gray-700 rounded-lg p-3">
              {editingNoteId === note.id ? (
                <div>
                  <textarea
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                    className="w-full bg-gray-600 text-white rounded p-2 resize-none border-none outline-none"
                    rows={3}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <button
                      onClick={() => {
                        setEditingNoteId(null);
                        setEditingContent('');
                      }}
                      className="text-gray-400 hover:text-white text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => updateNote(note.id, editingContent)}
                      disabled={!editingContent.trim()}
                      className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-white font-medium text-sm">
                        {note.userName}
                      </span>
                      <span className="text-gray-400 text-xs">
                        {formatTime(note.createdAt)}
                      </span>
                    </div>
                    {note.userId === currentUserId && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingNoteId(note.id);
                            setEditingContent(note.content);
                          }}
                          className="p-1 text-gray-400 hover:text-white transition-colors"
                          title="Edit note"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => deleteNote(note.id)}
                          className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                          title="Delete note"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-white text-sm whitespace-pre-wrap">
                    {note.content}
                  </div>
                  {note.updatedAt > note.createdAt && (
                    <div className="text-gray-400 text-xs mt-1">
                      Edited {formatTime(note.updatedAt)}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
} 