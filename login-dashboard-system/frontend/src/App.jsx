import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [user, setUser] = useState(null)
    const [users, setUsers] = useState([])
    const [loginData, setLoginData] = useState({ email: '', password: '' })
    const [registerData, setRegisterData] = useState({ name: '', email: '', password: '' })
    const [isRegistering, setIsRegistering] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [editData, setEditData] = useState({ name: '', email: '', role: '', password: '' })
    const [filters, setFilters] = useState({ search: '', role: '', status: '' })
    const [error, setError] = useState('')

    useEffect(() => { if (user?.role === 'Admin') fetchUsers() }, [user, filters])

    const fetchUsers = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.role) params.append('role', filters.role)
        if (filters.status) params.append('status', filters.status)
        const res = await fetch(`/api/users?${params}`)
        setUsers(await res.json())
    }

    const handleLogin = async (e) => {
        e.preventDefault(); setError('')
        const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(loginData) })
        const data = await res.json()
        if (res.ok) { setUser(data.user); setLoginData({ email: '', password: '' }) }
        else setError(data.error)
    }

    const handleRegister = async (e) => {
        e.preventDefault(); setError('')
        const res = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(registerData) })
        const data = await res.json()
        if (res.ok) { setIsRegistering(false); setError('Registration successful! Please login.') }
        else setError(data.error)
    }

    const handleEdit = async (e) => {
        e.preventDefault()
        const res = await fetch(`/api/users/${editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editData) })
        if (res.ok) { fetchUsers(); setEditingId(null) }
    }

    const toggleStatus = async (id, status) => {
        await fetch(`/api/users/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: status === 'Active' ? 'Inactive' : 'Active' }) })
        fetchUsers()
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this user?')) return
        await fetch(`/api/users/${id}`, { method: 'DELETE' })
        fetchUsers()
    }

    const startEdit = (u) => {
        setEditingId(u.id)
        setEditData({ name: u.name, email: u.email, role: u.role, password: '' })
    }

    if (!user) {
        return (
            <div className="container auth-container">
                <h1>🔐 {isRegistering ? 'Register' : 'Login'}</h1>
                {error && <div className="error">{error}</div>}
                {isRegistering ? (
                    <form onSubmit={handleRegister}>
                        <input type="text" placeholder="Full Name" value={registerData.name} onChange={e => setRegisterData({ ...registerData, name: e.target.value })} required />
                        <input type="email" placeholder="Email" value={registerData.email} onChange={e => setRegisterData({ ...registerData, email: e.target.value })} required />
                        <input type="password" placeholder="Password" value={registerData.password} onChange={e => setRegisterData({ ...registerData, password: e.target.value })} required />
                        <button type="submit">Register</button>
                        <p>Already have an account? <a onClick={() => setIsRegistering(false)}>Login</a></p>
                    </form>
                ) : (
                    <form onSubmit={handleLogin}>
                        <input type="email" placeholder="Email" value={loginData.email} onChange={e => setLoginData({ ...loginData, email: e.target.value })} required />
                        <input type="password" placeholder="Password" value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} required />
                        <button type="submit">Login</button>
                        <p>Don't have an account? <a onClick={() => setIsRegistering(true)}>Register</a></p>
                    </form>
                )}
            </div>
        )
    }

    return (
        <div className="container">
            <div className="header">
                <h1>👋 Welcome, {user.name}!</h1>
                <button onClick={() => setUser(null)} className="logout-btn">Logout</button>
            </div>
            <div className="user-info">
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> <span className={`role-badge ${user.role.toLowerCase()}`}>{user.role}</span></p>
            </div>

            {user.role === 'Admin' && (
                <div className="admin-panel">
                    <h2>👥 User Management</h2>
                    <div className="filters">
                        <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                        <select value={filters.role} onChange={e => setFilters({ ...filters, role: e.target.value })}>
                            <option value="">All Roles</option>
                            <option value="Admin">Admin</option>
                            <option value="User">User</option>
                        </select>
                        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                            <option value="">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <table>
                        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last Login</th><th>Actions</th></tr></thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id} className={u.status === 'Inactive' ? 'inactive' : ''}>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td><span className={`role-badge ${u.role?.toLowerCase()}`}>{u.role}</span></td>
                                    <td><span className={`status-badge ${u.status?.toLowerCase()}`} onClick={() => toggleStatus(u.id, u.status)}>{u.status}</span></td>
                                    <td>{u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'}</td>
                                    <td>
                                        <button onClick={() => startEdit(u)} className="edit-btn">✏️</button>
                                        <button onClick={() => handleDelete(u.id)} className="delete-btn">🗑️</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {editingId && (
                        <div className="modal">
                            <form onSubmit={handleEdit}>
                                <h3>Edit User</h3>
                                <input type="text" placeholder="Name" value={editData.name} onChange={e => setEditData({ ...editData, name: e.target.value })} required />
                                <input type="email" placeholder="Email" value={editData.email} onChange={e => setEditData({ ...editData, email: e.target.value })} required />
                                <select value={editData.role} onChange={e => setEditData({ ...editData, role: e.target.value })}>
                                    <option value="User">User</option>
                                    <option value="Admin">Admin</option>
                                </select>
                                <input type="password" placeholder="New Password (leave blank to keep)" value={editData.password} onChange={e => setEditData({ ...editData, password: e.target.value })} />
                                <div className="btn-group">
                                    <button type="submit">Save</button>
                                    <button type="button" onClick={() => setEditingId(null)} className="cancel-btn">Cancel</button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
export default App
