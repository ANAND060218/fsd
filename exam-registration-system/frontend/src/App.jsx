import { useState, useEffect } from 'react'

function App() {
    const [registrations, setRegistrations] = useState([])
    const [formData, setFormData] = useState({ studentName: '', rollNumber: '', subject: '', examDate: '' })
    const [error, setError] = useState('')

    useEffect(() => { fetchRegistrations() }, [])

    const fetchRegistrations = async () => {
        try {
            const res = await fetch('/api/registrations')
            setRegistrations(await res.json())
        } catch (err) { console.error(err) }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        try {
            const res = await fetch('/api/registrations', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
            })
            const data = await res.json()
            if (!res.ok) { setError(data.error); return }
            setRegistrations([...registrations, data])
            setFormData({ studentName: '', rollNumber: '', subject: '', examDate: '' })
            alert('Registration Successful! ✅')
        } catch (err) { setError('Registration failed') }
    }

    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English', 'Biology']

    return (
        <div className="container">
            <h1>📝 Exam Registration</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Student Name" value={formData.studentName} onChange={e => setFormData({ ...formData, studentName: e.target.value })} required />
                <input type="text" placeholder="Roll Number" value={formData.rollNumber} onChange={e => setFormData({ ...formData, rollNumber: e.target.value })} required />
                <select value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} required>
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s}>{s}</option>)}
                </select>
                <input type="date" value={formData.examDate} onChange={e => setFormData({ ...formData, examDate: e.target.value })} required />
                <button type="submit">Register</button>
            </form>
            {error && <div className="error-msg show">{error}</div>}
            <h2>📋 Registered Candidates</h2>
            <table>
                <thead><tr><th>Roll No</th><th>Name</th><th>Subject</th><th>Exam Date</th></tr></thead>
                <tbody>
                    {registrations.map(r => (
                        <tr key={r.id}><td><strong>{r.rollNumber || r.roll_number}</strong></td><td>{r.studentName || r.student_name}</td><td>{r.subject}</td><td>{r.examDate || r.exam_date}</td></tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
