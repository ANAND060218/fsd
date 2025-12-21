import { useState, useEffect } from 'react'
function App() {
    const [leaves, setLeaves] = useState([])
    const [formData, setFormData] = useState({ employeeName: '', leaveType: '', fromDate: '', toDate: '' })
    useEffect(() => { fetch('/api/leaves').then(res => res.json()).then(setLeaves) }, [])
    const calcDays = (from, to) => Math.ceil((new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24)) + 1
    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/leaves', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        setLeaves([await res.json(), ...leaves])
        setFormData({ employeeName: '', leaveType: '', fromDate: '', toDate: '' })
        alert('Leave Request Submitted! 📅')
    }
    const types = ['Casual', 'Sick', 'Paid', 'Maternity', 'Paternity']
    return (
        <div className="container">
            <h1>📅 Leave Request</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Employee Name" value={formData.employeeName} onChange={e => setFormData({ ...formData, employeeName: e.target.value })} required />
                <select value={formData.leaveType} onChange={e => setFormData({ ...formData, leaveType: e.target.value })} required>
                    <option value="">Select Leave Type</option>
                    {types.map(t => <option key={t} value={t}>{t} Leave</option>)}
                </select>
                <div className="date-group"><label>From Date</label><input type="date" value={formData.fromDate} onChange={e => setFormData({ ...formData, fromDate: e.target.value })} required /></div>
                <div className="date-group"><label>To Date</label><input type="date" value={formData.toDate} onChange={e => setFormData({ ...formData, toDate: e.target.value })} required /></div>
                <button type="submit">Submit Request</button>
            </form>
            <h2>📋 Leave Requests</h2>
            <table><thead><tr><th>ID</th><th>Employee</th><th>Leave Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th></tr></thead>
                <tbody>{leaves.map(l => <tr key={l.id}><td>{l.id}</td><td>{l.employeeName || l.employee_name}</td><td>{l.leaveType || l.leave_type}</td><td>{l.fromDate || l.from_date}</td><td>{l.toDate || l.to_date}</td><td>{calcDays(l.fromDate || l.from_date, l.toDate || l.to_date)}</td><td><span className={`status-${(l.status || 'pending').toLowerCase()}`}>{l.status || 'Pending'}</span></td></tr>)}</tbody>
            </table>
        </div>
    )
}
export default App
