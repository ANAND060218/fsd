import { useState, useEffect } from 'react'

function App() {
    const [books, setBooks] = useState([])
    const [formData, setFormData] = useState({ studentName: '', bookName: '', issueDate: '', returnDate: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', overdue: false, returned: '' })

    useEffect(() => { fetchBooks() }, [filters])

    const fetchBooks = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.overdue) params.append('overdue', 'true')
        if (filters.returned) params.append('returned', filters.returned)
        const res = await fetch(`/api/books?${params}`)
        setBooks(await res.json())
    }

    const calcDays = (issue, ret) => Math.ceil((new Date(ret) - new Date(issue)) / (1000 * 60 * 60 * 24))

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/books/${editingId}` : '/api/books'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        const data = await res.json()
        if (editingId) setBooks(books.map(b => b.id === editingId ? { ...b, ...data } : b))
        else setBooks([data, ...books])
        resetForm()
    }

    const handleEdit = (b) => {
        setEditingId(b.id)
        setFormData({ studentName: b.student_name || b.studentName, bookName: b.book_name || b.bookName, issueDate: b.issue_date || b.issueDate, returnDate: b.return_date || b.returnDate })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this record?')) return
        await fetch(`/api/books/${id}`, { method: 'DELETE' })
        setBooks(books.filter(b => b.id !== id))
    }

    const markReturned = async (id) => {
        await fetch(`/api/books/${id}/return`, { method: 'PATCH' })
        setBooks(books.map(b => b.id === id ? { ...b, returned: 1 } : b))
    }

    const resetForm = () => { setFormData({ studentName: '', bookName: '', issueDate: '', returnDate: '' }); setEditingId(null) }

    return (
        <div className="container">
            <h1>📚 Library System</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Student Name" value={formData.studentName} onChange={e => setFormData({ ...formData, studentName: e.target.value })} required />
                <input type="text" placeholder="Book Name" value={formData.bookName} onChange={e => setFormData({ ...formData, bookName: e.target.value })} required />
                <input type="date" value={formData.issueDate} onChange={e => setFormData({ ...formData, issueDate: e.target.value })} required />
                <input type="date" value={formData.returnDate} onChange={e => setFormData({ ...formData, returnDate: e.target.value })} required />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Issue Book'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search student or book..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.returned} onChange={e => setFilters({ ...filters, returned: e.target.value })}>
                    <option value="">All Books</option>
                    <option value="false">Not Returned</option>
                    <option value="true">Returned</option>
                </select>
                <label className="checkbox-label">
                    <input type="checkbox" checked={filters.overdue} onChange={e => setFilters({ ...filters, overdue: e.target.checked })} /> Overdue Only
                </label>
            </div>

            <h2>📋 Issued Books ({books.length})</h2>
            <table>
                <thead><tr><th>Student</th><th>Book</th><th>Issue</th><th>Return</th><th>Days</th><th>Status</th><th>Fine</th><th>Actions</th></tr></thead>
                <tbody>
                    {books.map(b => (
                        <tr key={b.id} className={b.isOverdue ? 'overdue' : ''}>
                            <td>{b.student_name || b.studentName}</td>
                            <td>{b.book_name || b.bookName}</td>
                            <td>{b.issue_date || b.issueDate}</td>
                            <td>{b.return_date || b.returnDate}</td>
                            <td>{calcDays(b.issue_date || b.issueDate, b.return_date || b.returnDate)}</td>
                            <td>{b.returned ? <span className="returned">✅ Returned</span> : b.isOverdue ? <span className="overdue-text">⚠️ Overdue</span> : <span className="pending">📖 Issued</span>}</td>
                            <td>{b.fine > 0 ? `$${b.fine.toFixed(2)}` : '-'}</td>
                            <td>
                                {!b.returned && <button onClick={() => markReturned(b.id)} className="return-btn">↩️</button>}
                                <button onClick={() => handleEdit(b)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(b.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
