import { useState, useEffect, useRef } from 'react'
import NoteCard from './NoteCard.jsx'
import Info from './Info.jsx'

const API_URL = import.meta.env.VITE_API_URL

function Notes() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Added search state
  const [searchQuery, setSearchQuery] = useState('') 
  
  const [form, setForm] = useState(() => {
    const saved = localStorage.getItem('draft')
    return saved ? JSON.parse(saved) : { title: '', body: '' }
  })
  
  const titleInputRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('draft', JSON.stringify(form))
  }, [form])

  useEffect(() => {
    let ignore = false

    async function loadNotes() {
      try {
        const res = await fetch(API_URL + '/notes')
        if (!res.ok) throw new Error('The server answered ' + res.status)
        const data = await res.json()
        if (!ignore) setNotes(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadNotes()
    return () => { ignore = true }
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    const title = form.title.trim()
    const body = form.body.trim()
    if (!title || !body) return
    setForm({ title: '', body: '' })

    try {
      const res = await fetch(API_URL + '/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body }),
      })
      if (!res.ok) throw new Error('The server answered ' + res.status)
      const newNote = await res.json()
      setNotes([...notes, newNote])
      if (titleInputRef.current) titleInputRef.current.focus()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(API_URL + '/notes/' + id, { method: 'DELETE' })
      if (!res.ok) throw new Error('The server answered ' + res.status)
      setNotes(notes.filter((note) => note.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  // Filter the notes based on the search query
  const filteredNotes = notes.filter((note) => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* SIDEBAR */}
      <div className="w-80 bg-white flex flex-col border-r border-gray-200">
        <div className="p-6 pb-2 border-b border-gray-100">
          <h1 className="text-4xl text-[#c44949] font-light mb-6">notes</h1>
          
          <div className="mb-4">
            <label className="block text-xs text-gray-400 mb-1">SEARCH</label>
            <input 
              type="text" 
              placeholder="Search by title" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 p-2 text-sm italic placeholder:text-gray-400" 
            />
          </div>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <div className="mb-6">
            <label className="block text-xs text-gray-400 mb-2">NEW NOTE</label>
            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                ref={titleInputRef}
                className="w-full border border-gray-300 p-2 text-sm italic placeholder:text-gray-400"
              />
              <textarea
                placeholder="Write your note"
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="w-full border border-gray-300 p-2 text-sm h-24 resize-none italic placeholder:text-gray-400"
              />
              <button type="submit" className="bg-[#c44949] text-white p-2 mt-2 hover:bg-red-700 transition text-sm italic">
                Add note
              </button>
            </form>
          </div>
        </div>

        <Info name="John Chardy Q. Crayo" />
      </div>

      {/* MAIN AREA */}
      <div className="flex-1 p-10 overflow-y-auto">
        <h2 className="text-2xl mb-8 font-normal">All notes</h2>
        
        {loading && <p className="text-gray-500">Loading notes...</p>}
        {error && <p className="text-red-500">{error}</p>}
        
        {/* Use filteredNotes here instead of notes */}
        {!loading && !error && filteredNotes.length === 0 && (
          <p className="text-gray-500">No notes found.</p>
        )}
        
        <div className="flex flex-wrap gap-6">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              id={note.id}
              title={note.title}
              body={note.body}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Notes