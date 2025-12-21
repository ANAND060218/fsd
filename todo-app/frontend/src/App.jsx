import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [tasks, setTasks] = useState([])
    const [formData, setFormData] = useState({ title: '', taskNumber: '', taskDate: '', category: '', status: 'Pending' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ category: '', status: '', search: '' })

    useEffect(() => { fetchTasks() }, [filters])

    const fetchTasks = async () => {
        const params = new URLSearchParams()
        if (filters.category) params.append('category', filters.category)
        if (filters.status) params.append('status', filters.status)
        if (filters.search) params.append('search', filters.search)
        const res = await fetch(`/tasks?${params}`)
        setTasks(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/tasks/${editingId}` : '/add-task'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        const saved = await res.json()
        if (editingId) setTasks(tasks.map(t => t.id === editingId ? saved : t))
        else setTasks([...tasks, saved])
        resetForm()
    }

    const handleEdit = (t) => {
        setEditingId(t.id)
        setFormData({ title: t.title, taskNumber: t.task_number || t.taskNumber, taskDate: t.task_date || t.taskDate, category: t.category, status: t.status || 'Pending' })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this task?')) return
        await fetch(`/tasks/${id}`, { method: 'DELETE' })
        setTasks(tasks.filter(t => t.id !== id))
    }

    const toggleStatus = async (t) => {
        const newStatus = t.status === 'Completed' ? 'Pending' : 'Completed'
        await fetch(`/tasks/${t.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) })
        setTasks(tasks.map(task => task.id === t.id ? { ...task, status: newStatus } : task))
    }

    const resetForm = () => { setFormData({ title: '', taskNumber: '', taskDate: '', category: '', status: 'Pending' }); setEditingId(null) }

    const categories = ['Work', 'Personal', 'Shopping', 'Health', 'Other']
    const statuses = ['Pending', 'In Progress', 'Completed']

    return (
        <div className="container">
            <h1>📝 Todo List</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Task Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                <input type="number" placeholder="Task Number" value={formData.taskNumber} onChange={e => setFormData({ ...formData, taskNumber: e.target.value })} required />
                <input type="date" value={formData.taskDate} onChange={e => setFormData({ ...formData, taskDate: e.target.value })} required />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                    <option value="">Category</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Add Task'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                    <option value="">All Status</option>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
            </div>

            <h2>📋 Tasks ({tasks.length})</h2>
            <table>
                <thead><tr><th>✓</th><th>Title</th><th>No</th><th>Date</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                    {tasks.map(t => (
                        <tr key={t.id} className={t.status === 'Completed' ? 'completed' : ''}>
                            <td><input type="checkbox" checked={t.status === 'Completed'} onChange={() => toggleStatus(t)} /></td>
                            <td>{t.title}</td>
                            <td>{t.task_number || t.taskNumber}</td>
                            <td>{t.task_date || t.taskDate}</td>
                            <td><span className="category-badge">{t.category}</span></td>
                            <td><span className={`status-${(t.status || 'pending').toLowerCase().replace(' ', '-')}`}>{t.status || 'Pending'}</span></td>
                            <td>
                                <button onClick={() => handleEdit(t)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(t.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default App
