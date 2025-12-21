import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [donors, setDonors] = useState([])
    const [stats, setStats] = useState([])
    const [formData, setFormData] = useState({ donorName: '', bloodGroup: '', phone: '', email: '', city: '', age: '', lastDonation: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', bloodGroup: '', city: '', available: true })

    useEffect(() => { fetchDonors(); fetchStats() }, [filters])

    const fetchDonors = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.bloodGroup) params.append('bloodGroup', filters.bloodGroup)
        if (filters.city) params.append('city', filters.city)
        if (filters.available) params.append('available', 'true')
        const res = await fetch(`/api/donors?${params}`)
        setDonors(await res.json())
    }

    const fetchStats = async () => {
        const res = await fetch('/api/donors/stats')
        setStats(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/donors/${editingId}` : '/api/donors'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, age: parseInt(formData.age) }) })
        if (res.ok) { fetchDonors(); fetchStats(); resetForm() }
    }

    const handleEdit = (d) => {
        setEditingId(d.id)
        setFormData({ donorName: d.donor_name, bloodGroup: d.blood_group, phone: d.phone, email: d.email || '', city: d.city, age: d.age, lastDonation: d.last_donation || '' })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete donor?')) return
        await fetch(`/api/donors/${id}`, { method: 'DELETE' })
        fetchDonors(); fetchStats()
    }

    const toggleAvailability = async (id) => {
        await fetch(`/api/donors/${id}/availability`, { method: 'PATCH' })
        fetchDonors(); fetchStats()
    }

    const resetForm = () => { setFormData({ donorName: '', bloodGroup: '', phone: '', email: '', city: '', age: '', lastDonation: '' }); setEditingId(null) }

    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Other']

    return (
        <div className="container">
            <h1>🩸 Blood Donor Registry</h1>

            <div className="blood-stats">
                {bloodGroups.map(bg => {
                    const stat = stats.find(s => s.blood_group === bg)
                    return <div key={bg} className="blood-card"><span className="blood-type">{bg}</span><span className="count">{stat?.count || 0}</span></div>
                })}
            </div>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Donor Name" value={formData.donorName} onChange={e => setFormData({ ...formData, donorName: e.target.value })} required />
                <select value={formData.bloodGroup} onChange={e => setFormData({ ...formData, bloodGroup: e.target.value })} required>
                    <option value="">Blood Group</option>
                    {bloodGroups.map(bg => <option key={bg}>{bg}</option>)}
                </select>
                <input type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
                <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                <select value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} required>
                    <option value="">City</option>
                    {cities.map(c => <option key={c}>{c}</option>)}
                </select>
                <input type="number" placeholder="Age" min="18" max="65" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} required />
                <input type="date" placeholder="Last Donation" value={formData.lastDonation} onChange={e => setFormData({ ...formData, lastDonation: e.target.value })} />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Register Donor'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.bloodGroup} onChange={e => setFilters({ ...filters, bloodGroup: e.target.value })}>
                    <option value="">All Blood Groups</option>
                    {bloodGroups.map(bg => <option key={bg}>{bg}</option>)}
                </select>
                <select value={filters.city} onChange={e => setFilters({ ...filters, city: e.target.value })}>
                    <option value="">All Cities</option>
                    {cities.map(c => <option key={c}>{c}</option>)}
                </select>
                <label><input type="checkbox" checked={filters.available} onChange={e => setFilters({ ...filters, available: e.target.checked })} /> Available Only</label>
            </div>

            <h2>👥 Donors ({donors.length})</h2>
            <div className="donors-grid">
                {donors.map(d => (
                    <div key={d.id} className={`donor-card ${!d.available ? 'unavailable' : ''}`}>
                        <div className="donor-header">
                            <div className="blood-badge">{d.blood_group}</div>
                            <h3>{d.donor_name}</h3>
                            <button className="avail-btn" onClick={() => toggleAvailability(d.id)}>{d.available ? '✅' : '❌'}</button>
                        </div>
                        <p>📱 {d.phone}</p>
                        <p>📍 {d.city}</p>
                        <p>🎂 {d.age} years</p>
                        {d.last_donation && <p>🩸 Last: {d.last_donation}</p>}
                        <div className="card-actions">
                            <button onClick={() => handleEdit(d)} className="edit-btn">✏️</button>
                            <button onClick={() => handleDelete(d.id)} className="delete-btn">🗑️</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
