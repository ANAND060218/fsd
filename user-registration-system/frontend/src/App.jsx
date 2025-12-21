import { useState, useEffect } from 'react'

function App() {
    const [users, setUsers] = useState([])
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: '' })
    const [editingId, setEditingId] = useState(null)
    const [search, setSearch] = useState('')
    const [filterRole, setFilterRole] = useState('')
    const [error, setError] = useState('')

    useEffect(() => { fetchUsers() }, [search, filterRole])

    const fetchUsers = async () => {
        const params = new URLSearchParams()
        if (search) params.append('search', search)
        if (filterRole) params.append('role', filterRole)
        const res = await fetch(`/api/users?${params}`)
        setUsers(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        const url = editingId ? `/api/users/${editingId}` : '/api/users'
        const method = editingId ? 'PUT' : 'POST'

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        })
        const data = await res.json()

        if (!res.ok) { setError(data.error); return }

        if (editingId) {
            setUsers(users.map(u => u.id === editingId ? data : u))
        } else {
            setUsers([data, ...users])
        }
        resetForm()
        alert(editingId ? 'User Updated! ✅' : 'Registration Successful! 👤')
    }

    const handleEdit = (user) => {
        setEditingId(user.id)
        setFormData({ name: user.name, email: user.email, password: '', role: user.role })
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return
        await fetch(`/api/users/${id}`, { method: 'DELETE' })
        setUsers(users.filter(u => u.id !== id))
    }

    const resetForm = () => {
        setFormData({ name: '', email: '', password: '', role: '' })
        setEditingId(null)
        setError('')
    }

    return (
        <div className="container">
            <h1>👤 User Registration</h1>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input type="email" placeholder="Email Address" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <input type="password" placeholder={editingId ? "New Password (leave blank to keep)" : "Password (min 6 chars)"} minLength={editingId ? 0 : 6} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required={!editingId} />
                <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} required>
                    <option value="">Select Role</option>
                    <option value="Admin">Admin</option>
                    <option value="User">User</option>
                </select>
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update User' : 'Register'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>
            {error && <div className="error-msg">{error}</div>}

            <div className="filters">
                <input type="text" placeholder="🔍 Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} className="search-input" />
                <select value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                    <option value="">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="User">User</option>
                </select>
            </div>

            <h2>📋 Registered Users ({users.length})</h2>
            <table>
                <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u.id}>
                            <td>{u.id}</td>
                            <td>{u.name}</td>
                            <td>{u.email}</td>
                            <td><span className={`role-badge role-${u.role.toLowerCase()}`}>{u.role}</span></td>
                            <td>
                                <button onClick={() => handleEdit(u)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(u.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default App
