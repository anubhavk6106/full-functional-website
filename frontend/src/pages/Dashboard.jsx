import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await axios.get('/notes');
      setNotes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.title.trim() || !newNote.content.trim()) return;
    try {
      const res = await axios.post('/notes', newNote);
      setNotes([res.data, ...notes]);
      setNewNote({ title: '', content: '' });
      setIsAdding(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/notes/${id}`);
      setNotes(notes.filter(note => note._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const startEditing = (note) => {
    setEditingId(note._id);
    setNewNote({ title: note.title, content: note.content });
  };

  const handleUpdate = async (id) => {
    try {
      const res = await axios.put(`/notes/${id}`, newNote);
      setNotes(notes.map(note => note._id === id ? res.data : note));
      setEditingId(null);
      setNewNote({ title: '', content: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNewNote({ title: '', content: '' });
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading your space...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-slate-500 mt-1">Here's your personal workspace.</p>
        </div>
        {!isAdding && !editingId && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all"
          >
            <Plus className="h-5 w-5" />
            New Note
          </button>
        )}
      </div>

      {(isAdding || editingId) && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8 animation-fadeIn">
          <input
            type="text"
            placeholder="Note Title"
            className="w-full text-xl font-bold border-none outline-none placeholder-slate-400 mb-4 bg-transparent"
            value={newNote.title}
            onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
            autoFocus
          />
          <textarea
            placeholder="Write your thoughts here..."
            className="w-full h-32 border-none outline-none placeholder-slate-400 resize-none bg-transparent"
            value={newNote.content}
            onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
          />
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
            <button
              onClick={isAdding ? () => setIsAdding(false) : cancelEdit}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-2"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
            <button
              onClick={isAdding ? handleAddNote : () => handleUpdate(editingId)}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm transition-all flex items-center gap-2"
            >
              <Check className="h-4 w-4" /> {isAdding ? 'Save Note' : 'Update Note'}
            </button>
          </div>
        </div>
      )}

      {notes.length === 0 && !isAdding ? (
        <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border border-slate-100 border-dashed">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">No notes yet</h3>
          <p className="mt-1 text-slate-500">Create your first note to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map(note => (
            <div key={note._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group relative">
              <h3 className="text-xl font-bold text-slate-900 mb-3 pr-8">{note.title}</h3>
              <p className="text-slate-600 whitespace-pre-wrap">{note.content}</p>
              
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => startEditing(note)}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(note._id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
