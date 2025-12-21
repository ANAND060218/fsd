import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [students, setStudents] = useState([])
    const [attendance, setAttendance] = useState({})
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
    const [studentForm, setStudentForm] = useState({ name: '', rollNumber: '', department: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', department: '' })
    const [view, setView] = useState('attendance')
    const [stats, setStats] = useState({})

    useEffect(() => { fetchStudents() }, [filters])
    useEffect(() => { if (selectedDate) fetchAttendance() }, [selectedDate])

    const fetchStudents = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.department) params.append('department', filters.department)
        const res = await fetch(`/api/students?${params}`)
        setStudents(await res.json())
    }

    const fetchAttendance = async () => {
        const res = await fetch(`/api/attendance?date=${selectedDate}`)
        const data = await res.json()
        const map = {}
        data.forEach(a => map[a.student_id] = a.status)
        setAttendance(map)
    }

    const handleStudentSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/students/${editingId}` : '/api/students'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(studentForm) })
        if (res.ok) { fetchStudents(); resetForm() }
    }

    const saveAttendance = async () => {
        const records = Object.entries(attendance).map(([studentId, status]) => ({ studentId: parseInt(studentId), status }))
        await fetch('/api/attendance/bulk', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: selectedDate, records }) })
        alert('Attendance saved!')
    }

    const markAll = (status) => {
        const newAtt = {}
        students.forEach(s => newAtt[s.id] = status)
        setAttendance(newAtt)
    }

    const fetchStats = async (studentId) => {
        const res = await fetch(`/api/attendance/stats/${studentId}`)
        setStats(prev => ({ ...prev, [studentId]: await res.json() }))
    }

    const editStudent = (s) => { setEditingId(s.id); setStudentForm({ name: s.name, rollNumber: s.roll_number, department: s.department }) }
    const deleteStudent = async (id) => { if (!confirm('Delete?')) return; await fetch(`/api/students/${id}`, { method: 'DELETE' }); fetchStudents() }
    const resetForm = () => { setStudentForm({ name: '', rollNumber: '', department: '' }); setEditingId(null) }

    const departments = ['CSE', 'ECE', 'ME', 'CE', 'EEE']

    return (
        <div className="container">
            <h1>📋 Attendance Management</h1>
            <div className="tabs">
                <button className={view === 'attendance' ? 'active' : ''} onClick={() => setView('attendance')}>Take Attendance</button>
                <button className={view === 'students' ? 'active' : ''} onClick={() => setView('students')}>Manage Students</button>
            </div>

            {view === 'students' && (
                <>
                    <form onSubmit={handleStudentSubmit}>
                        <input type="text" placeholder="Student Name" value={studentForm.name} onChange={e => setStudentForm({ ...studentForm, name: e.target.value })} required />
                        <input type="text" placeholder="Roll Number" value={studentForm.rollNumber} onChange={e => setStudentForm({ ...studentForm, rollNumber: e.target.value })} required />
                        <select value={studentForm.department} onChange={e => setStudentForm({ ...studentForm, department: e.target.value })} required>
                            <option value="">Department</option>
                            {departments.map(d => <option key={d}>{d}</option>)}
                        </select>
                        <div className="btn-group">
                            <button type="submit">{editingId ? 'Update' : 'Add Student'}</button>
                            {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                        </div>
                    </form>



                    <table>
                        <thead><tr><th>Roll No</th><th>Name</th><th>Dept</th><th>Attendance %</th><th>Actions</th></tr></thead>
                        <tbody>
                            {students.map(s => (
                                <tr key={s.id}>
                                    <td>{s.roll_number}</td>
                                    <td>{s.name}</td>
                                    <td>{s.department}</td>
                                    <td>
                                        {stats[s.id] ? `${stats[s.id].percentage}%` : <button onClick={() => fetchStats(s.id)} className="stats-btn">View</button>}
                                    </td>
                                    <td>
                                        <button onClick={() => editStudent(s)} className="edit-btn">✏️</button>
                                        <button onClick={() => deleteStudent(s.id)} className="delete-btn">🗑️</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}

            {view === 'attendance' && (
                <>
                    <div className="date-picker">
                        <label>Date:</label>
                        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                        <button onClick={() => markAll('Present')} className="mark-all present">All Present</button>
                        <button onClick={() => markAll('Absent')} className="mark-all absent">All Absent</button>
                    </div>

                    <table>
                        <thead><tr><th>Roll No</th><th>Name</th><th>Department</th><th>Status</th></tr></thead>
                        <tbody>
                            {students.map(s => (
                                <tr key={s.id} className={attendance[s.id]?.toLowerCase() || ''}>
                                    <td>{s.roll_number}</td>
                                    <td>{s.name}</td>
                                    <td>{s.department}</td>
                                    <td>
                                        <div className="status-btns">
                                            {['Present', 'Absent', 'Late'].map(status => (
                                                <button key={status} onClick={() => setAttendance({ ...attendance, [s.id]: status })} className={`status-btn ${status.toLowerCase()} ${attendance[s.id] === status ? 'active' : ''}`}>{status}</button>
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button onClick={saveAttendance} className="save-btn">💾 Save Attendance</button>
                </>
            )}
        </div>
    )
}
export default App
