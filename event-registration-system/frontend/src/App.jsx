import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [events, setEvents] = useState([])
    const [participants, setParticipants] = useState([])
    const [selectedEvent, setSelectedEvent] = useState(null)
    const [eventForm, setEventForm] = useState({ name: '', description: '', date: '', venue: '', capacity: 50 })
    const [participantForm, setParticipantForm] = useState({ name: '', email: '', phone: '', eventId: '' })
    const [editingEventId, setEditingEventId] = useState(null)
    const [filters, setFilters] = useState({ search: '', upcoming: true })
    const [view, setView] = useState('events')

    useEffect(() => { fetchEvents() }, [filters])
    useEffect(() => { if (selectedEvent) fetchParticipants(selectedEvent.id) }, [selectedEvent])

    const fetchEvents = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.upcoming) params.append('upcoming', 'true')
        const res = await fetch(`/api/events?${params}`)
        setEvents(await res.json())
    }

    const fetchParticipants = async (eventId) => {
        const res = await fetch(`/api/participants?eventId=${eventId}`)
        setParticipants(await res.json())
    }

    const handleEventSubmit = async (e) => {
        e.preventDefault()
        const url = editingEventId ? `/api/events/${editingEventId}` : '/api/events'
        const method = editingEventId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...eventForm, capacity: parseInt(eventForm.capacity) }) })
        if (res.ok) { fetchEvents(); resetEventForm() }
    }

    const handleParticipantSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/participants', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...participantForm, eventId: selectedEvent.id }) })
        const data = await res.json()
        if (res.ok) { fetchParticipants(selectedEvent.id); fetchEvents(); setParticipantForm({ name: '', email: '', phone: '', eventId: '' }) }
        else alert(data.error)
    }

    const editEvent = (event) => { setEditingEventId(event.id); setEventForm({ name: event.name, description: event.description || '', date: event.date, venue: event.venue, capacity: event.capacity }) }
    const deleteEvent = async (id) => { if (!confirm('Delete event and all participants?')) return; await fetch(`/api/events/${id}`, { method: 'DELETE' }); fetchEvents(); if (selectedEvent?.id === id) setSelectedEvent(null) }
    const deleteParticipant = async (id) => { await fetch(`/api/participants/${id}`, { method: 'DELETE' }); fetchParticipants(selectedEvent.id); fetchEvents() }
    const updateParticipantStatus = async (id, status) => { await fetch(`/api/participants/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); fetchParticipants(selectedEvent.id) }
    const resetEventForm = () => { setEventForm({ name: '', description: '', date: '', venue: '', capacity: 50 }); setEditingEventId(null) }

    const statuses = ['Registered', 'Confirmed', 'Attended', 'Cancelled']

    return (
        <div className="container">
            <h1>🎪 Event Registration</h1>
            <div className="tabs">
                <button className={view === 'events' ? 'active' : ''} onClick={() => setView('events')}>Events</button>
                <button className={view === 'register' ? 'active' : ''} onClick={() => setView('register')}>Register</button>
            </div>

            {view === 'events' && (
                <>
                    <form onSubmit={handleEventSubmit} className="event-form">
                        <input type="text" placeholder="Event Name" value={eventForm.name} onChange={e => setEventForm({ ...eventForm, name: e.target.value })} required />
                        <input type="date" value={eventForm.date} onChange={e => setEventForm({ ...eventForm, date: e.target.value })} required />
                        <input type="text" placeholder="Venue" value={eventForm.venue} onChange={e => setEventForm({ ...eventForm, venue: e.target.value })} required />
                        <input type="number" placeholder="Capacity" min="1" value={eventForm.capacity} onChange={e => setEventForm({ ...eventForm, capacity: e.target.value })} required />
                        <textarea placeholder="Description" value={eventForm.description} onChange={e => setEventForm({ ...eventForm, description: e.target.value })} />
                        <div className="btn-group">
                            <button type="submit">{editingEventId ? 'Update' : 'Create Event'}</button>
                            {editingEventId && <button type="button" onClick={resetEventForm} className="cancel-btn">Cancel</button>}
                        </div>
                    </form>

                    <div className="filters">
                        <input type="text" placeholder="🔍 Search events..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                        <label><input type="checkbox" checked={filters.upcoming} onChange={e => setFilters({ ...filters, upcoming: e.target.checked })} /> Upcoming Only</label>
                    </div>

                    <div className="events-grid">
                        {events.map(event => (
                            <div key={event.id} className={`event-card ${selectedEvent?.id === event.id ? 'selected' : ''}`} onClick={() => setSelectedEvent(event)}>
                                <h3>{event.name}</h3>
                                <p>📅 {event.date}</p>
                                <p>📍 {event.venue}</p>
                                <p>👥 {event.registered}/{event.capacity}</p>
                                <div className="capacity-bar"><div className="fill" style={{ width: `${(event.registered / event.capacity) * 100}%` }} /></div>
                                <div className="card-actions">
                                    <button onClick={(e) => { e.stopPropagation(); editEvent(event) }} className="edit-btn">✏️</button>
                                    <button onClick={(e) => { e.stopPropagation(); deleteEvent(event.id) }} className="delete-btn">🗑️</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {selectedEvent && (
                        <div className="participants-section">
                            <h2>👥 Participants for {selectedEvent.name}</h2>
                            <table>
                                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {participants.map(p => (
                                        <tr key={p.id}>
                                            <td>{p.name}</td>
                                            <td>{p.email}</td>
                                            <td>{p.phone}</td>
                                            <td>
                                                <select value={p.status} onChange={e => updateParticipantStatus(p.id, e.target.value)}>
                                                    {statuses.map(s => <option key={s}>{s}</option>)}
                                                </select>
                                            </td>
                                            <td><button onClick={() => deleteParticipant(p.id)} className="delete-btn">🗑️</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {view === 'register' && (
                <div className="register-section">
                    <h2>📝 Register for an Event</h2>
                    <select value={participantForm.eventId} onChange={e => { setParticipantForm({ ...participantForm, eventId: e.target.value }); setSelectedEvent(events.find(ev => ev.id == e.target.value)) }}>
                        <option value="">Select Event</option>
                        {events.filter(e => e.registered < e.capacity).map(e => <option key={e.id} value={e.id}>{e.name} ({e.date})</option>)}
                    </select>
                    {participantForm.eventId && (
                        <form onSubmit={handleParticipantSubmit}>
                            <input type="text" placeholder="Your Name" value={participantForm.name} onChange={e => setParticipantForm({ ...participantForm, name: e.target.value })} required />
                            <input type="email" placeholder="Email" value={participantForm.email} onChange={e => setParticipantForm({ ...participantForm, email: e.target.value })} required />
                            <input type="tel" placeholder="Phone" value={participantForm.phone} onChange={e => setParticipantForm({ ...participantForm, phone: e.target.value })} required />
                            <button type="submit">Register</button>
                        </form>
                    )}
                </div>
            )}
        </div>
    )
}
export default App
