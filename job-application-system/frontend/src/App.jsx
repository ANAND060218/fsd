import { useState, useEffect } from 'react'
function App() {
    const [apps, setApps] = useState([])
    const [formData, setFormData] = useState({ applicantName: '', email: '', jobRole: '', experience: '' })
    useEffect(() => { fetch('/api/applications').then(res => res.json()).then(setApps) }, [])
    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, experience: parseInt(formData.experience) }) })
        setApps([await res.json(), ...apps])
        setFormData({ applicantName: '', email: '', jobRole: '', experience: '' })
        alert('Application Submitted! 💼')
    }
    const roles = ['Software Developer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'UI/UX Designer', 'Project Manager', 'DevOps Engineer']
    return (
        <div className="container">
            <h1>💼 Job Application</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Full Name" value={formData.applicantName} onChange={e => setFormData({ ...formData, applicantName: e.target.value })} required />
                <input type="email" placeholder="Email Address" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <select value={formData.jobRole} onChange={e => setFormData({ ...formData, jobRole: e.target.value })} required>
                    <option value="">Select Job Role</option>
                    {roles.map(r => <option key={r}>{r}</option>)}
                </select>
                <input type="number" placeholder="Experience (Years)" min="0" max="30" value={formData.experience} onChange={e => setFormData({ ...formData, experience: e.target.value })} required />
                <button type="submit">Submit Application</button>
            </form>
            <h2>📋 Submitted Applications</h2>
            <table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Experience</th></tr></thead>
                <tbody>{apps.map(a => <tr key={a.id}><td>{a.id}</td><td>{a.applicantName || a.applicant_name}</td><td>{a.email}</td><td><span className="role-badge">{a.jobRole || a.job_role}</span></td><td>{a.experience} yrs</td></tr>)}</tbody>
            </table>
        </div>
    )
}
export default App
