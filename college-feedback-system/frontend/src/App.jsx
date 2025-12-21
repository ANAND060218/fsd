import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [feedbacks, setFeedbacks] = useState([])
    const [stats, setStats] = useState([])
    const [formData, setFormData] = useState({ studentName: '', rollNumber: '', department: '', semester: '', facultyName: '', subject: '', rating: 5, comments: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', department: '', minRating: '' })

    useEffect(() => { fetchFeedbacks(); fetchStats() }, [filters])

    const fetchFeedbacks = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.department) params.append('department', filters.department)
        if (filters.minRating) params.append('minRating', filters.minRating)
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
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, semester: parseInt(formData.semester) }) })
        if (res.ok) { fetchFeedbacks(); fetchStats(); resetForm() }
    }

    const handleEdit = (f) => {
        setEditingId(f.id)
        setFormData({ studentName: f.student_name, rollNumber: f.roll_number, department: f.department, semester: f.semester, facultyName: f.faculty_name, subject: f.subject, rating: f.rating, comments: f.comments })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete feedback?')) return
        await fetch(`/api/feedback/${id}`, { method: 'DELETE' })
        fetchFeedbacks(); fetchStats()
    }

    const resetForm = () => { setFormData({ studentName: '', rollNumber: '', department: '', semester: '', facultyName: '', subject: '', rating: 5, comments: '' }); setEditingId(null) }

    const departments = ['CSE', 'ECE', 'ME', 'CE', 'EEE', 'IT']
    const semesters = [1, 2, 3, 4, 5, 6, 7, 8]

    return (
        <div className="container">
            <h1>🎓 College Feedback System</h1>

            {stats.length > 0 && (
                <div className="stats-section">
                    <h3>📊 Faculty Ratings</h3>
                    <div className="stats-grid">
                        {stats.slice(0, 6).map((s, i) => (
                            <div key={i} className="stat-card">
                                <span className="faculty">{s.faculty_name}</span>
                                <span className="subject">{s.subject}</span>
                                <span className="rating">{s.avgRating?.toFixed(1)}⭐ ({s.count})</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Your Name" value={formData.studentName} onChange={e => setFormData({ ...formData, studentName: e.target.value })} required />
                <input type="text" placeholder="Roll Number" value={formData.rollNumber} onChange={e => setFormData({ ...formData, rollNumber: e.target.value })} required />
                <select value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} required>
                    <option value="">Department</option>
                    {departments.map(d => <option key={d}>{d}</option>)}
                </select>
                <select value={formData.semester} onChange={e => setFormData({ ...formData, semester: e.target.value })} required>
                    <option value="">Semester</option>
                    {semesters.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input type="text" placeholder="Faculty Name" value={formData.facultyName} onChange={e => setFormData({ ...formData, facultyName: e.target.value })} required />
                <input type="text" placeholder="Subject" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} required />
                <div className="rating-input">
                    Rating: {[1, 2, 3, 4, 5].map(r => (
                        <span key={r} onClick={() => setFormData({ ...formData, rating: r })} className={formData.rating >= r ? 'filled' : ''}>★</span>
                    ))}
                </div>
                <textarea placeholder="Your feedback..." value={formData.comments} onChange={e => setFormData({ ...formData, comments: e.target.value })} required />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Submit Feedback'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.department} onChange={e => setFilters({ ...filters, department: e.target.value })}>
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d}>{d}</option>)}
                </select>
                <select value={filters.minRating} onChange={e => setFilters({ ...filters, minRating: e.target.value })}>
                    <option value="">All Ratings</option>
                    {[4, 3, 2].map(r => <option key={r} value={r}>{r}+ Stars</option>)}
                </select>
            </div>

            <h2>📋 Feedbacks ({feedbacks.length})</h2>
            <div className="feedback-grid">
                {feedbacks.map(f => (
                    <div key={f.id} className="feedback-card">
                        <div className="card-header">
                            <h3>{f.faculty_name}</h3>
                            <span className="stars">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                        </div>
                        <p className="subject">{f.subject} • {f.department}</p>
                        <p className="comment">{f.comments}</p>
                        <p className="meta">— {f.student_name} (Sem {f.semester})</p>
                        <div className="card-actions">
                            <button onClick={() => handleEdit(f)} className="edit-btn">✏️</button>
                            <button onClick={() => handleDelete(f.id)} className="delete-btn">🗑️</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
