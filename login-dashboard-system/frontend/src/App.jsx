import { useState } from 'react'
function App() {
    const [user, setUser] = useState(null)
    const [formData, setFormData] = useState({ email: '', password: '' })
    const [error, setError] = useState('')
    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')
        const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        setUser(data)
    }
    const handleLogout = () => { setUser(null); setFormData({ email: '', password: '' }) }
    if (!user) return (
        <div className="container">
            <div className="login-box">
                <h1>🔐 Login</h1>
                <form onSubmit={handleLogin}>
                    <input type="email" placeholder="Email Address" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                    <input type="password" placeholder="Password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required />
                    <button type="submit">Login</button>
                </form>
                {error && <div className="error-msg">{error}</div>}
                <div className="sample-creds"><p><strong>Sample Credentials:</strong></p><p>Admin: admin@example.com / admin123</p><p>User: user@example.com / user123</p></div>
            </div>
        </div>
    )
    return (
        <div className="container">
            <div className="dashboard">
                <div className="header"><h1>📊 Dashboard</h1><button onClick={handleLogout} className="logout-btn">Logout</button></div>
                <div className="user-card">
                    <h2>Welcome, {user.name}!</h2>
                    <div className="user-details"><p><strong>Email:</strong> {user.email}</p><p><strong>Role:</strong> {user.role}</p><p><strong>User ID:</strong> {user.id}</p></div>
                </div>
                <div className="stats-grid">
                    <div className="stat-card"><h3>📈</h3><p>Total Projects</p><span className="stat-number">12</span></div>
                    <div className="stat-card"><h3>✅</h3><p>Completed Tasks</p><span className="stat-number">48</span></div>
                    <div className="stat-card"><h3>⏳</h3><p>Pending Tasks</p><span className="stat-number">7</span></div>
                </div>
            </div>
        </div>
    )
}
export default App
