import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [applications, setApplications] = useState([])
    const [formData, setFormData] = useState({ applicantName: '', email: '', jobRole: '', experience: '', notes: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', status: '', jobRole: '' })

    useEffect(() => { fetchApplications() }, [filters])

    const fetchApplications = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.status) params.append('status', filters.status)
        if (filters.jobRole) params.append('jobRole', filters.jobRole)
        const res = await fetch(`/api/applications?${params}`)
        setApplications(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/applications/${editingId}` : '/api/applications'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, experience: parseInt(formData.experience) }) })
        if (res.ok) { fetchApplications(); resetForm() }
    }

    const handleEdit = (app) => {
        setEditingId(app.id)
        setFormData({ applicantName: app.applicant_name, email: app.email, jobRole: app.job_role, experience: app.experience, notes: app.notes || '' })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this application?')) return
        await fetch(`/api/applications/${id}`, { method: 'DELETE' })
        setApplications(applications.filter(a => a.id !== id))
    }

    const updateStatus = async (id, status) => {
        await fetch(`/api/applications/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
        fetchApplications()
    }

    const resetForm = () => { setFormData({ applicantName: '', email: '', jobRole: '', experience: '', notes: '' }); setEditingId(null) }

    const statuses = ['Pending', 'Shortlisted', 'Interviewed', 'Hired', 'Rejected']
    const roles = ['Software Engineer', 'Frontend Dev', 'Backend Dev', 'Designer', 'Manager', 'Analyst']
    const statusColors = { Pending: '#ffc107', Shortlisted: '#2196f3', Interviewed: '#9c27b0', Hired: '#4caf50', Rejected: '#f44336' }

    return (
        <div className="container">
            <h1>💼 Job Application Portal</h1>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Applicant Name" value={formData.applicantName} onChange={e => setFormData({ ...formData, applicantName: e.target.value })} required />
                <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <select value={formData.jobRole} onChange={e => setFormData({ ...formData, jobRole: e.target.value })} required>
                    <option value="">Select Role</option>
                    {roles.map(r => <option key={r}>{r}</option>)}
                </select>
                <input type="number" placeholder="Experience (years)" min="0" value={formData.experience} onChange={e => setFormData({ ...formData, experience: e.target.value })} required />
                <textarea placeholder="Notes (optional)" value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Submit Application'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search name/email..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                    <option value="">All Statuses</option>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
                <select value={filters.jobRole} onChange={e => setFilters({ ...filters, jobRole: e.target.value })}>
                    <option value="">All Roles</option>
                    {roles.map(r => <option key={r}>{r}</option>)}
                </select>
            </div>

            <h2>📋 Applications ({applications.length})</h2>
            <div className="cards">
                {applications.map(app => (
                    <div key={app.id} className="card">
                        <div className="card-header">
                            <h3>{app.applicant_name}</h3>
                            <span className="status-badge" style={{ background: statusColors[app.status] }}>{app.status}</span>
                        </div>
                        <p><strong>Email:</strong> {app.email}</p>
                        <p><strong>Role:</strong> {app.job_role}</p>
                        <p><strong>Experience:</strong> {app.experience} years</p>
                        {app.notes && <p><strong>Notes:</strong> {app.notes}</p>}
                        <div className="status-actions">
                            {statuses.map(s => (
                                <button key={s} onClick={() => updateStatus(app.id, s)} disabled={app.status === s} className={`status-btn ${s.toLowerCase()}`}>{s}</button>
                            ))}
                        </div>
                        <div className="card-actions">
                            <button onClick={() => handleEdit(app)} className="edit-btn">✏️ Edit</button>
                            <button onClick={() => handleDelete(app.id)} className="delete-btn">🗑️ Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
