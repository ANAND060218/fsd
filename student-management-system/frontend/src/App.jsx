import { useState, useEffect } from 'react'
function App() {
    const [students, setStudents] = useState([])
    const [formData, setFormData] = useState({ name: '', rollNumber: '', department: '', admissionDate: '' })
    const [error, setError] = useState('')
    useEffect(() => { fetch('/api/students').then(res => res.json()).then(setStudents) }, [])
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        const res = await fetch('/api/students', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, rollNumber: parseInt(formData.rollNumber) }) })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        setStudents([data, ...students])
        setFormData({ name: '', rollNumber: '', department: '', admissionDate: '' })
        alert('Student Added! 🎓')
    }
    const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical']
    return (
        <div className="container">
            <h1>🎓 Student Portal</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Student Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input type="number" placeholder="Roll Number" min="1" value={formData.rollNumber} onChange={e => setFormData({ ...formData, rollNumber: e.target.value })} required />
                <select value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} required>
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <input type="date" value={formData.admissionDate} onChange={e => setFormData({ ...formData, admissionDate: e.target.value })} required />
                <button type="submit">Add Student</button>
            </form>
            {error && <div className="error-msg">{error}</div>}
            <h2>📋 Student Records</h2>
            <table><thead><tr><th>Roll No.</th><th>Name</th><th>Department</th><th>Admission Date</th></tr></thead>
                <tbody>{students.map(s => <tr key={s.id}><td><strong>{s.rollNumber || s.roll_number}</strong></td><td>{s.name}</td><td>{s.department}</td><td>{s.admissionDate || s.admission_date}</td></tr>)}</tbody>
            </table>
        </div>
    )
}
export default App
