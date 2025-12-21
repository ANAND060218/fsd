import { useState, useEffect } from 'react'

function App() {
    const [leaves, setLeaves] = useState([])
    const [formData, setFormData] = useState({ employeeName: '', leaveType: '', fromDate: '', toDate: '', status: 'Pending' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ status: '', type: '', search: '' })

    useEffect(() => { fetchLeaves() }, [filters])

    const fetchLeaves = async () => {
        const params = new URLSearchParams()
        if (filters.status) params.append('status', filters.status)
        if (filters.type) params.append('type', filters.type)
        if (filters.search) params.append('search', filters.search)
        const res = await fetch(`/api/leaves?${params}`)
        setLeaves(await res.json())
    }

    const calcDays = (from, to) => Math.ceil((new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24)) + 1

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/leaves/${editingId}` : '/api/leaves'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        const data = await res.json()
        if (editingId) setLeaves(leaves.map(l => l.id === editingId ? data : l))
        else setLeaves([data, ...leaves])
        resetForm()
    }

    const handleEdit = (l) => {
        setEditingId(l.id)
        setFormData({ employeeName: l.employee_name || l.employeeName, leaveType: l.leave_type || l.leaveType, fromDate: l.from_date || l.fromDate, toDate: l.to_date || l.toDate, status: l.status })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this leave request?')) return
        await fetch(`/api/leaves/${id}`, { method: 'DELETE' })
        setLeaves(leaves.filter(l => l.id !== id))
    }

    const updateStatus = async (id, status) => {
        await fetch(`/api/leaves/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
        setLeaves(leaves.map(l => l.id === id ? { ...l, status } : l))
    }

    const resetForm = () => { setFormData({ employeeName: '', leaveType: '', fromDate: '', toDate: '', status: 'Pending' }); setEditingId(null) }

    const types = ['Casual', 'Sick', 'Paid', 'Maternity', 'Paternity']
    const statuses = ['Pending', 'Approved', 'Rejected']

    return (
        <div className="container">
            <h1>📅 Leave Management</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Employee Name" value={formData.employeeName} onChange={e => setFormData({ ...formData, employeeName: e.target.value })} required />
                <select value={formData.leaveType} onChange={e => setFormData({ ...formData, leaveType: e.target.value })} required>
                    <option value="">Leave Type</option>
                    {types.map(t => <option key={t}>{t}</option>)}
                </select>
                <input type="date" value={formData.fromDate} onChange={e => setFormData({ ...formData, fromDate: e.target.value })} required />
                <input type="date" value={formData.toDate} onChange={e => setFormData({ ...formData, toDate: e.target.value })} required />
                {editingId && <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>{statuses.map(s => <option key={s}>{s}</option>)}</select>}
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Submit Request'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search employee..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
                    <option value="">All Types</option>
                    {types.map(t => <option key={t}>{t}</option>)}
                </select>
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                    <option value="">All Status</option>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
            </div>

            <h2>📋 Leave Requests ({leaves.length})</h2>
            <table>
                <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                    {leaves.map(l => (
                        <tr key={l.id}>
                            <td>{l.employee_name || l.employeeName}</td>
                            <td>{l.leave_type || l.leaveType}</td>
                            <td>{l.from_date || l.fromDate}</td>
                            <td>{l.to_date || l.toDate}</td>
                            <td>{calcDays(l.from_date || l.fromDate, l.to_date || l.toDate)}</td>
                            <td><span className={`status-${l.status.toLowerCase()}`}>{l.status}</span></td>
                            <td>
                                {l.status === 'Pending' && <>
                                    <button onClick={() => updateStatus(l.id, 'Approved')} className="approve-btn">✓</button>
                                    <button onClick={() => updateStatus(l.id, 'Rejected')} className="reject-btn">✗</button>
                                </>}
                                <button onClick={() => handleEdit(l)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(l.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
