import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [complaints, setComplaints] = useState([])
    const [stats, setStats] = useState([])
    const [formData, setFormData] = useState({ userName: '', email: '', phone: '', category: '', priority: 'Medium', subject: '', description: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', status: '', priority: '' })
    const [resolveModal, setResolveModal] = useState(null)
    const [resolution, setResolution] = useState('')

    useEffect(() => { fetchComplaints(); fetchStats() }, [filters])

    const fetchComplaints = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.status) params.append('status', filters.status)
        if (filters.priority) params.append('priority', filters.priority)
        const res = await fetch(`/api/complaints?${params}`)
        setComplaints(await res.json())
    }

    const fetchStats = async () => {
        const res = await fetch('/api/complaints/stats')
        setStats(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/complaints/${editingId}` : '/api/complaints'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        if (res.ok) { fetchComplaints(); fetchStats(); resetForm() }
    }

    const handleEdit = (c) => {
        setEditingId(c.id)
        setFormData({ userName: c.user_name, email: c.email || '', phone: c.phone || '', category: c.category, priority: c.priority, subject: c.subject, description: c.description })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete complaint?')) return
        await fetch(`/api/complaints/${id}`, { method: 'DELETE' })
        fetchComplaints(); fetchStats()
    }

    const updateStatus = async (id, status) => {
        if (status === 'Resolved') { setResolveModal(id); return }
        await fetch(`/api/complaints/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
        fetchComplaints(); fetchStats()
    }

    const submitResolution = async () => {
        await fetch(`/api/complaints/${resolveModal}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Resolved', resolution }) })
        setResolveModal(null); setResolution('')
        fetchComplaints(); fetchStats()
    }

    const resetForm = () => { setFormData({ userName: '', email: '', phone: '', category: '', priority: 'Medium', subject: '', description: '' }); setEditingId(null) }

    const categories = ['Technical', 'Billing', 'Service', 'Product', 'Other']
    const priorities = ['Low', 'Medium', 'High']
    const statuses = ['Open', 'In Progress', 'Resolved', 'Closed']
    const statusColors = { Open: '#f44336', 'In Progress': '#ff9800', Resolved: '#4caf50', Closed: '#9e9e9e' }
    const priorityColors = { Low: '#2196f3', Medium: '#ff9800', High: '#f44336' }

    return (
        <div className="container">
            <h1>📢 Complaint Management</h1>

            <div className="stats-bar">
                {statuses.map(s => {
                    const stat = stats.find(st => st.status === s)
                    return <div key={s} className="stat" style={{ borderColor: statusColors[s] }}>{s}: {stat?.count || 0}</div>
                })}
            </div>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Your Name" value={formData.userName} onChange={e => setFormData({ ...formData, userName: e.target.value })} required />
                <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <input type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                    <option value="">Category</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={formData.priority} onChange={e => setFormData({ ...formData, priority: e.target.value })}>
                    {priorities.map(p => <option key={p}>{p}</option>)}
                </select>
                <input type="text" placeholder="Subject" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} required style={{ gridColumn: '1 / -1' }} />
                <textarea placeholder="Describe your complaint..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Submit Complaint'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                    <option value="">All Status</option>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
                <select value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })}>
                    <option value="">All Priority</option>
                    {priorities.map(p => <option key={p}>{p}</option>)}
                </select>
            </div>

            <h2>📋 Complaints</h2>
            <div className="complaints-list">
                {complaints.map(c => (
                    <div key={c.id} className="complaint-card">
                        <div className="card-header">
                            <h3>{c.subject}</h3>
                            <div className="badges">
                                <span className="priority-badge" style={{ background: priorityColors[c.priority] }}>{c.priority}</span>
                                <span className="status-badge" style={{ background: statusColors[c.status] }}>{c.status}</span>
                            </div>
                        </div>
                        <p className="description">{c.description}</p>
                        <p className="meta">👤 {c.user_name} • 📂 {c.category}</p>
                        {c.resolution && <p className="resolution">✅ Resolution: {c.resolution}</p>}
                        <div className="status-actions">
                            {statuses.map(s => (
                                <button key={s} onClick={() => updateStatus(c.id, s)} disabled={c.status === s} className={c.status === s ? 'active' : ''}>{s}</button>
                            ))}
                        </div>
                        <div className="card-actions">
                            <button onClick={() => handleEdit(c)} className="edit-btn">✏️ Edit</button>
                            <button onClick={() => handleDelete(c.id)} className="delete-btn">🗑️</button>
                        </div>
                    </div>
                ))}
            </div>

            {resolveModal && (
                <div className="modal">
                    <div className="modal-content">
                        <h3>Resolution</h3>
                        <textarea placeholder="Enter resolution..." value={resolution} onChange={e => setResolution(e.target.value)} />
                        <div className="btn-group">
                            <button onClick={submitResolution}>Submit</button>
                            <button onClick={() => setResolveModal(null)} className="cancel-btn">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
export default App
