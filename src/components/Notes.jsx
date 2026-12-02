import { useState, useEffect } from 'react'
import NoteCard from './NoteCard.jsx'

const API_URL = import.meta.env.VITE_API_URL

function Notes() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(() => {
    const saved = localStorage.getItem('draft')
    return saved ? JSON.parse(saved) : { title: '', body: '' }
  })

  useEffect(() => {
    localStorage.setItem('draft', JSON.stringify(form))
  }, [form])

  useEffect(() => {
    let ignore = false

    async function loadNotes() {
      try {
        const res = await fetch(API_URL + '/notes')
        if (!res.ok) {
          throw new Error('The server answered ' + res.status)
        }
        const data = await res.json()
        if (!ignore) setNotes(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadNotes()
    return () => {
      ignore = true
    }
  }, [])

  return (
    <div className="notes">
      <div className="notes-list">
        <h1>All notes</h1>
        {loading && <p className="text-lg text-[#494949]">Loading notes...</p>}
        {error && <p className="text-lg text-[#b83f45]">{error}</p>}
        {!loading && !error && notes.length === 0 && (
          <p className="text-lg text-[#494949]">No notes found.</p>
        )}
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} />
        ))}
      </div>
    </div>
  )
}

export default Notes