import { useState, useEffect } from 'react'
function App() {
    const [users, setUsers] = useState([])
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: '' })
    const [error, setError] = useState('')
    useEffect(() => { fetch('/api/users').then(res => res.json()).then(setUsers) }, [])
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        setUsers([data, ...users])
        setFormData({ name: '', email: '', password: '', role: '' })
        alert('Registration Successful! 👤')
    }
    return (
        <div className="container">
            <h1>👤 User Registration</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input type="email" placeholder="Email Address" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <input type="password" placeholder="Password (min 6 chars)" minLength="6" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
                <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} required>
                    <option value="">Select Role</option>
                    <option value="Admin">Admin</option>
                    <option value="User">User</option>
                </select>
                <button type="submit">Register</button>
            </form>
            {error && <div className="error-msg">{error}</div>}
            <h2>📋 Registered Users</h2>
            <table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
                <tbody>{users.map(u => <tr key={u.id}><td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td><span className={`role-badge role-${u.role.toLowerCase()}`}>{u.role}</span></td></tr>)}</tbody>
            </table>
        </div>
    )
}
export default App
