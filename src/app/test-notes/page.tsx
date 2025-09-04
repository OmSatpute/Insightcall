"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function TestNotesPage() {
  const { data: session } = useSession();
  const [testCallId, setTestCallId] = useState('test-call-123');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadNotes = async () => {
    if (!testCallId) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/call/${testCallId}/notes`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes || []);
        setMessage(`Loaded ${data.notes?.length || 0} notes`);
      } else {
        const error = await res.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage(`Failed to load notes: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    if (!testCallId) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/call/${testCallId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: `Test note created at ${new Date().toLocaleString()}` 
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setMessage(`Created note: ${data.note?.id}`);
        loadNotes(); // Refresh notes
      } else {
        const error = await res.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage(`Failed to create note: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      loadNotes();
    }
  }, [session, testCallId]);

  if (!session) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Test Notes API</h1>
        <p>Please sign in to test the notes functionality.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Test Notes API</h1>
      
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Test Call ID:</label>
        <input
          type="text"
          value={testCallId}
          onChange={(e) => setTestCallId(e.target.value)}
          className="w-full p-2 border rounded"
          placeholder="Enter a call ID to test"
        />
      </div>

      <div className="mb-6 flex gap-2">
        <button
          onClick={loadNotes}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Load Notes'}
        </button>
        <button
          onClick={createNote}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Test Note'}
        </button>
      </div>

      {message && (
        <div className="mb-6 p-3 bg-gray-100 rounded">
          <p className="text-sm">{message}</p>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">Notes ({notes.length})</h2>
        {notes.length === 0 ? (
          <p className="text-gray-500">No notes found.</p>
        ) : (
          <div className="space-y-3">
            {notes.map((note: any) => (
              <div key={note.id} className="p-3 border rounded">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">{note.userName}</span>
                  <span className="text-sm text-gray-500">
                    {new Date(note.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm">{note.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="text-sm text-gray-600">
        <p><strong>Current User:</strong> {session.user?.name} ({session.user?.email})</p>
        <p><strong>User ID:</strong> {session.user?.id}</p>
      </div>
    </div>
  );
} 