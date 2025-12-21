import { useState, useEffect } from 'react'
function App() {
    const [books, setBooks] = useState([])
    const [formData, setFormData] = useState({ studentName: '', bookName: '', issueDate: '', returnDate: '' })
    useEffect(() => { fetch('/api/issues').then(res => res.json()).then(setBooks) }, [])
    const calcDays = (issue, ret) => Math.ceil((new Date(ret) - new Date(issue)) / (1000 * 60 * 60 * 24))
    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/issues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        setBooks([await res.json(), ...books])
        setFormData({ studentName: '', bookName: '', issueDate: '', returnDate: '' })
    }
    return (
        <div className="container">
            <h1>📚 Library Book Issue</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Student Name" value={formData.studentName} onChange={e => setFormData({ ...formData, studentName: e.target.value })} required />
                <input type="text" placeholder="Book Name" value={formData.bookName} onChange={e => setFormData({ ...formData, bookName: e.target.value })} required />
                <div className="date-group"><label>Issue Date</label><input type="date" value={formData.issueDate} onChange={e => setFormData({ ...formData, issueDate: e.target.value })} required /></div>
                <div className="date-group"><label>Return Date</label><input type="date" value={formData.returnDate} onChange={e => setFormData({ ...formData, returnDate: e.target.value })} required /></div>
                <button type="submit">Issue Book</button>
            </form>
            <h2>📋 Issued Books</h2>
            <table><thead><tr><th>ID</th><th>Student</th><th>Book</th><th>Issue Date</th><th>Return Date</th><th>Days</th></tr></thead>
                <tbody>{books.map(b => <tr key={b.id}><td>{b.id}</td><td>{b.studentName || b.student_name}</td><td>{b.bookName || b.book_name}</td><td>{b.issueDate || b.issue_date}</td><td>{b.returnDate || b.return_date}</td><td>{calcDays(b.issueDate || b.issue_date, b.returnDate || b.return_date)}</td></tr>)}</tbody>
            </table>
        </div>
    )
}
export default App
