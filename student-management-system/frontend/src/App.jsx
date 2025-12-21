import { useState, useEffect } from 'react'

function App() {
    const [students, setStudents] = useState([])
    const [formData, setFormData] = useState({ name: '', rollNumber: '', department: '', admissionDate: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ department: '', search: '' })
    const [error, setError] = useState('')

    useEffect(() => { fetchStudents() }, [filters])

    const fetchStudents = async () => {
        const params = new URLSearchParams()
        if (filters.department) params.append('department', filters.department)
        if (filters.search) params.append('search', filters.search)
        const res = await fetch(`/api/students?${params}`)
        setStudents(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        const url = editingId ? `/api/students/${editingId}` : '/api/students'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, rollNumber: parseInt(formData.rollNumber) }) })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        if (editingId) setStudents(students.map(s => s.id === editingId ? data : s))
        else setStudents([data, ...students])
        resetForm()
    }

    const handleEdit = (s) => {
        setEditingId(s.id)
        setFormData({ name: s.name, rollNumber: s.roll_number || s.rollNumber, department: s.department, admissionDate: s.admission_date || s.admissionDate })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this student?')) return
        await fetch(`/api/students/${id}`, { method: 'DELETE' })
        setStudents(students.filter(s => s.id !== id))
    }

    const resetForm = () => { setFormData({ name: '', rollNumber: '', department: '', admissionDate: '' }); setEditingId(null); setError('') }

    const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical']

    return (
        <div className="container">
            <h1>🎓 Student Portal</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Student Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input type="number" placeholder="Roll Number" min="1" value={formData.rollNumber} onChange={e => setFormData({ ...formData, rollNumber: e.target.value })} required />
                <select value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} required>
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d}>{d}</option>)}
                </select>
                <input type="date" value={formData.admissionDate} onChange={e => setFormData({ ...formData, admissionDate: e.target.value })} required />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Add Student'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>
            {error && <div className="error-msg">{error}</div>}

            <div className="filters">
                <input type="text" placeholder="🔍 Search name or roll..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.department} onChange={e => setFilters({ ...filters, department: e.target.value })}>
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d}>{d}</option>)}
                </select>
            </div>

            <h2>📋 Students ({students.length})</h2>
            <table>
                <thead><tr><th>Roll No.</th><th>Name</th><th>Department</th><th>Admission</th><th>Actions</th></tr></thead>
                <tbody>
                    {students.map(s => (
                        <tr key={s.id}>
                            <td><strong>{s.roll_number || s.rollNumber}</strong></td>
                            <td>{s.name}</td>
                            <td><span className="dept-badge">{s.department}</span></td>
                            <td>{s.admission_date || s.admissionDate}</td>
                            <td>
                                <button onClick={() => handleEdit(s)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(s.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
