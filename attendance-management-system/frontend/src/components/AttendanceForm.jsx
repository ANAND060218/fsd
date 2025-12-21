import { useState } from 'react'

function AttendanceForm({ onAddRecord }) {
    const [studentName, setStudentName] = useState('')
    const [rollNumber, setRollNumber] = useState('')
    const [date, setDate] = useState('')
    const [status, setStatus] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!studentName || !rollNumber || !date || !status) {
            alert('Please fill all fields')
            return
        }
        onAddRecord({ studentName, rollNumber, date, status })
        setStudentName('')
        setRollNumber('')
        setDate('')
        setStatus('')
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Student Name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
            />
            <input
                type="text"
                placeholder="Roll Number"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                required
            />
            <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)} required>
                <option value="">Select Status</option>
                <option value="Present">✅ Present</option>
                <option value="Absent">❌ Absent</option>
                <option value="Late">⏰ Late</option>
            </select>
            <button type="submit">Mark Attendance</button>
        </form>
    )
}

export default AttendanceForm
