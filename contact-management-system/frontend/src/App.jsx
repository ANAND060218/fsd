import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [contacts, setContacts] = useState([])
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', company: '', category: 'Personal', notes: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', category: '', favorite: false })

    useEffect(() => { fetchContacts() }, [filters])

    const fetchContacts = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.category) params.append('category', filters.category)
        if (filters.favorite) params.append('favorite', 'true')
        const res = await fetch(`/api/contacts?${params}`)
        setContacts(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/contacts/${editingId}` : '/api/contacts'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        if (res.ok) { fetchContacts(); resetForm() }
    }

    const handleEdit = (c) => {
        setEditingId(c.id)
        setFormData({ name: c.name, email: c.email || '', phone: c.phone || '', company: c.company || '', category: c.category || 'Personal', notes: c.notes || '' })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete contact?')) return
        await fetch(`/api/contacts/${id}`, { method: 'DELETE' })
        fetchContacts()
    }

    const toggleFavorite = async (id) => {
        await fetch(`/api/contacts/${id}/favorite`, { method: 'PATCH' })
        fetchContacts()
    }

    const resetForm = () => { setFormData({ name: '', email: '', phone: '', company: '', category: 'Personal', notes: '' }); setEditingId(null) }

    const categories = ['Personal', 'Work', 'Family', 'Friends', 'Other']

    return (
        <div className="container">
            <h1>📇 Contact Manager</h1>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                <input type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                <input type="text" placeholder="Company" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <textarea placeholder="Notes" value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Add Contact'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <label className="checkbox-label">
                    <input type="checkbox" checked={filters.favorite} onChange={e => setFilters({ ...filters, favorite: e.target.checked })} /> Favorites Only
                </label>
            </div>

            <h2>👥 Contacts ({contacts.length})</h2>
            <div className="contacts-grid">
                {contacts.map(c => (
                    <div key={c.id} className={`contact-card ${c.favorite ? 'favorite' : ''}`}>
                        <div className="card-header">
                            <div className="avatar">{c.name.charAt(0).toUpperCase()}</div>
                            <div className="contact-info">
                                <h3>{c.name}</h3>
                                <span className="category-badge">{c.category}</span>
                            </div>
                            <button className="fav-btn" onClick={() => toggleFavorite(c.id)}>{c.favorite ? '⭐' : '☆'}</button>
                        </div>
                        {c.email && <p>📧 {c.email}</p>}
                        {c.phone && <p>📱 {c.phone}</p>}
                        {c.company && <p>🏢 {c.company}</p>}
                        {c.notes && <p className="notes">📝 {c.notes}</p>}
                        <div className="card-actions">
                            <button onClick={() => handleEdit(c)} className="edit-btn">✏️ Edit</button>
                            <button onClick={() => handleDelete(c.id)} className="delete-btn">🗑️</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
