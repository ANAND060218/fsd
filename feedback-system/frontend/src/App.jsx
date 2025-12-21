import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [feedbacks, setFeedbacks] = useState([])
    const [formData, setFormData] = useState({ userName: '', email: '', category: 'General', rating: 5, comments: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', rating: '', category: '', status: '' })
    const [stats, setStats] = useState({ averageRating: 0, ratingDistribution: [] })

    useEffect(() => { fetchFeedbacks(); fetchStats() }, [filters])

    const fetchFeedbacks = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.rating) params.append('rating', filters.rating)
        if (filters.category) params.append('category', filters.category)
        if (filters.status) params.append('status', filters.status)
        const res = await fetch(`/api/feedback?${params}`)
        setFeedbacks(await res.json())
    }

    const fetchStats = async () => {
        const res = await fetch('/api/feedback/stats')
        setStats(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/feedback/${editingId}` : '/api/feedback'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        if (res.ok) { fetchFeedbacks(); fetchStats(); resetForm() }
    }

    const handleEdit = (fb) => {
        setEditingId(fb.id)
        setFormData({ userName: fb.user_name, email: fb.email || '', category: fb.category || 'General', rating: fb.rating, comments: fb.comments })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this feedback?')) return
        await fetch(`/api/feedback/${id}`, { method: 'DELETE' })
        fetchFeedbacks(); fetchStats()
    }

    const updateStatus = async (id, status) => {
        await fetch(`/api/feedback/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
        fetchFeedbacks()
    }

    const resetForm = () => { setFormData({ userName: '', email: '', category: 'General', rating: 5, comments: '' }); setEditingId(null) }

    const categories = ['General', 'Product', 'Service', 'Support', 'Other']
    const statuses = ['New', 'Reviewed', 'Actioned', 'Archived']
    const stars = [1, 2, 3, 4, 5]

    return (
        <div className="container">
            <h1>💬 Feedback System</h1>

            <div className="stats-bar">
                <div className="stat">⭐ Average: {stats.averageRating?.toFixed(1) || '0.0'}</div>
                <div className="stat">📝 Total: {feedbacks.length}</div>
            </div>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Your Name" value={formData.userName} onChange={e => setFormData({ ...formData, userName: e.target.value })} required />
                <input type="email" placeholder="Email (optional)" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <div className="rating-input">
                    {stars.map(s => (<span key={s} onClick={() => setFormData({ ...formData, rating: s })} className={formData.rating >= s ? 'filled' : ''}>★</span>))}
                </div>
                <textarea placeholder="Your feedback..." value={formData.comments} onChange={e => setFormData({ ...formData, comments: e.target.value })} required />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Submit Feedback'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.rating} onChange={e => setFilters({ ...filters, rating: e.target.value })}>
                    <option value="">All Ratings</option>
                    {stars.map(s => <option key={s} value={s}>{s} Stars</option>)}
                </select>
                <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                    <option value="">All Statuses</option>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
            </div>

            <h2>📋 Feedbacks</h2>
            <div className="cards">
                {feedbacks.map(fb => (
                    <div key={fb.id} className={`card status-${(fb.status || 'New').toLowerCase()}`}>
                        <div className="card-header">
                            <h3>{fb.user_name}</h3>
                            <span className="stars">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                        </div>
                        <p className="category-badge">{fb.category || 'General'}</p>
                        <p className="comment">{fb.comments}</p>
                        <div className="status-actions">
                            {statuses.map(s => (
                                <button key={s} onClick={() => updateStatus(fb.id, s)} className={fb.status === s ? 'active' : ''}>{s}</button>
                            ))}
                        </div>
                        <div className="card-actions">
                            <button onClick={() => handleEdit(fb)} className="edit-btn">✏️</button>
                            <button onClick={() => handleDelete(fb.id)} className="delete-btn">🗑️</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
