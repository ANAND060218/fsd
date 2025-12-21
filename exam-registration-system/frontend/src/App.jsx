import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [exams, setExams] = useState([])
    const [registrations, setRegistrations] = useState([])
    const [view, setView] = useState('exams')
    const [selectedExam, setSelectedExam] = useState(null)
    const [examForm, setExamForm] = useState({ name: '', subject: '', examDate: '', examTime: '', venue: '', fee: 500 })
    const [regForm, setRegForm] = useState({ studentName: '', rollNumber: '', email: '', phone: '' })
    const [editingExamId, setEditingExamId] = useState(null)
    const [filters, setFilters] = useState({ search: '', upcoming: true })

    useEffect(() => { fetchExams() }, [filters])
    useEffect(() => { if (selectedExam) fetchRegistrations(selectedExam.id) }, [selectedExam])

    const fetchExams = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.upcoming) params.append('upcoming', 'true')
        const res = await fetch(`/api/exams?${params}`)
        setExams(await res.json())
    }

    const fetchRegistrations = async (examId) => {
        const res = await fetch(`/api/registrations?examId=${examId}`)
        setRegistrations(await res.json())
    }

    const handleExamSubmit = async (e) => {
        e.preventDefault()
        const url = editingExamId ? `/api/exams/${editingExamId}` : '/api/exams'
        const method = editingExamId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...examForm, fee: parseFloat(examForm.fee) }) })
        if (res.ok) { fetchExams(); resetExamForm() }
    }

    const handleRegSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/registrations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...regForm, examId: selectedExam.id }) })
        const data = await res.json()
        if (res.ok) { fetchRegistrations(selectedExam.id); fetchExams(); setRegForm({ studentName: '', rollNumber: '', email: '', phone: '' }) }
        else alert(data.error)
    }

    const editExam = (exam) => { setEditingExamId(exam.id); setExamForm({ name: exam.name, subject: exam.subject, examDate: exam.exam_date, examTime: exam.exam_time, venue: exam.venue, fee: exam.fee }) }
    const deleteExam = async (id) => { if (!confirm('Delete exam?')) return; await fetch(`/api/exams/${id}`, { method: 'DELETE' }); fetchExams(); if (selectedExam?.id === id) setSelectedExam(null) }
    const deleteReg = async (id) => { await fetch(`/api/registrations/${id}`, { method: 'DELETE' }); fetchRegistrations(selectedExam.id); fetchExams() }
    const updatePayment = async (id, status) => { await fetch(`/api/registrations/${id}/payment`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paymentStatus: status }) }); fetchRegistrations(selectedExam.id) }
    const resetExamForm = () => { setExamForm({ name: '', subject: '', examDate: '', examTime: '', venue: '', fee: 500 }); setEditingExamId(null) }

    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English', 'Other']

    return (
        <div className="container">
            <h1>📝 Exam Registration</h1>
            <div className="tabs">
                <button className={view === 'exams' ? 'active' : ''} onClick={() => { setView('exams'); setSelectedExam(null) }}>Exams</button>
                <button className={view === 'register' ? 'active' : ''} onClick={() => setView('register')}>Register</button>
            </div>

            {view === 'exams' && (
                <>
                    <form onSubmit={handleExamSubmit} className="exam-form">
                        <input type="text" placeholder="Exam Name" value={examForm.name} onChange={e => setExamForm({ ...examForm, name: e.target.value })} required />
                        <select value={examForm.subject} onChange={e => setExamForm({ ...examForm, subject: e.target.value })} required>
                            <option value="">Subject</option>
                            {subjects.map(s => <option key={s}>{s}</option>)}
                        </select>
                        <input type="date" value={examForm.examDate} onChange={e => setExamForm({ ...examForm, examDate: e.target.value })} required />
                        <input type="time" value={examForm.examTime} onChange={e => setExamForm({ ...examForm, examTime: e.target.value })} required />
                        <input type="text" placeholder="Venue" value={examForm.venue} onChange={e => setExamForm({ ...examForm, venue: e.target.value })} required />
                        <input type="number" placeholder="Fee" value={examForm.fee} onChange={e => setExamForm({ ...examForm, fee: e.target.value })} />
                        <div className="btn-group">
                            <button type="submit">{editingExamId ? 'Update' : 'Create Exam'}</button>
                            {editingExamId && <button type="button" onClick={resetExamForm} className="cancel-btn">Cancel</button>}
                        </div>
                    </form>

                    <div className="filters">
                        <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                        <label><input type="checkbox" checked={filters.upcoming} onChange={e => setFilters({ ...filters, upcoming: e.target.checked })} /> Upcoming Only</label>
                    </div>

                    <div className="exams-grid">
                        {exams.map(exam => (
                            <div key={exam.id} className={`exam-card ${selectedExam?.id === exam.id ? 'selected' : ''}`} onClick={() => setSelectedExam(exam)}>
                                <h3>{exam.name}</h3>
                                <p>📚 {exam.subject}</p>
                                <p>📅 {exam.exam_date} at {exam.exam_time}</p>
                                <p>📍 {exam.venue}</p>
                                <p>💰 ₹{exam.fee} • 👥 {exam.registered} registered</p>
                                <div className="card-actions" onClick={e => e.stopPropagation()}>
                                    <button onClick={() => editExam(exam)} className="edit-btn">✏️</button>
                                    <button onClick={() => deleteExam(exam.id)} className="delete-btn">🗑️</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {selectedExam && (
                        <div className="registrations-section">
                            <h2>👥 Registrations for {selectedExam.name}</h2>
                            <table>
                                <thead><tr><th>Name</th><th>Roll No</th><th>Email</th><th>Payment</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {registrations.map(r => (
                                        <tr key={r.id}>
                                            <td>{r.student_name}</td>
                                            <td>{r.roll_number}</td>
                                            <td>{r.email}</td>
                                            <td>
                                                <select value={r.payment_status} onChange={e => updatePayment(r.id, e.target.value)}>
                                                    <option>Pending</option>
                                                    <option>Paid</option>
                                                    <option>Failed</option>
                                                </select>
                                            </td>
                                            <td><button onClick={() => deleteReg(r.id)} className="delete-btn">🗑️</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {view === 'register' && (
                <div className="register-section">
                    <h2>📝 Register for Exam</h2>
                    <select value={selectedExam?.id || ''} onChange={e => setSelectedExam(exams.find(ex => ex.id == e.target.value))}>
                        <option value="">Select Exam</option>
                        {exams.map(e => <option key={e.id} value={e.id}>{e.name} - {e.subject} ({e.exam_date})</option>)}
                    </select>
                    {selectedExam && (
                        <form onSubmit={handleRegSubmit}>
                            <input type="text" placeholder="Student Name" value={regForm.studentName} onChange={e => setRegForm({ ...regForm, studentName: e.target.value })} required />
                            <input type="text" placeholder="Roll Number" value={regForm.rollNumber} onChange={e => setRegForm({ ...regForm, rollNumber: e.target.value })} required />
                            <input type="email" placeholder="Email" value={regForm.email} onChange={e => setRegForm({ ...regForm, email: e.target.value })} required />
                            <input type="tel" placeholder="Phone" value={regForm.phone} onChange={e => setRegForm({ ...regForm, phone: e.target.value })} required />
                            <p className="fee">Fee: ₹{selectedExam.fee}</p>
                            <button type="submit">Register & Pay Later</button>
                        </form>
                    )}
                </div>
            )}
        </div>
    )
}
export default App
