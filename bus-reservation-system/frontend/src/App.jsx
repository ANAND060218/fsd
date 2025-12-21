import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [reservations, setReservations] = useState([])
    const [stats, setStats] = useState({})
    const [formData, setFormData] = useState({ passengerName: '', email: '', phone: '', source: '', destination: '', travelDate: '', seats: 1 })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', date: '', source: '', status: '' })

    useEffect(() => { fetchReservations(); fetchStats() }, [filters])

    const fetchReservations = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.date) params.append('date', filters.date)
        if (filters.source) params.append('source', filters.source)
        if (filters.status) params.append('status', filters.status)
        const res = await fetch(`/api/reservations?${params}`)
        setReservations(await res.json())
    }

    const fetchStats = async () => {
        const res = await fetch('/api/reservations/stats')
        setStats(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/reservations/${editingId}` : '/api/reservations'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, seats: parseInt(formData.seats) }) })
        if (res.ok) { fetchReservations(); fetchStats(); resetForm() }
    }

    const handleEdit = (r) => {
        setEditingId(r.id)
        setFormData({ passengerName: r.passenger_name, email: r.email || '', phone: r.phone || '', source: r.source, destination: r.destination, travelDate: r.travel_date, seats: r.seats })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete reservation?')) return
        await fetch(`/api/reservations/${id}`, { method: 'DELETE' })
        fetchReservations(); fetchStats()
    }

    const updateStatus = async (id, status) => {
        await fetch(`/api/reservations/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
        fetchReservations(); fetchStats()
    }

    const resetForm = () => { setFormData({ passengerName: '', email: '', phone: '', source: '', destination: '', travelDate: '', seats: 1 }); setEditingId(null) }

    const cities = ['Mumbai', 'Pune', 'Bangalore', 'Chennai', 'Delhi', 'Hyderabad', 'Kolkata', 'Ahmedabad']
    const SEAT_PRICE = 150

    return (
        <div className="container">
            <h1>🚌 Bus Reservation</h1>

            <div className="stats-bar">
                <div className="stat">📋 Bookings: {stats.total || 0}</div>
                <div className="stat">💺 Seats: {stats.totalSeats || 0}</div>
                <div className="stat">💰 Revenue: ₹{(stats.revenue || 0).toLocaleString()}</div>
            </div>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Passenger Name" value={formData.passengerName} onChange={e => setFormData({ ...formData, passengerName: e.target.value })} required />
                <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <input type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
                <select value={formData.source} onChange={e => setFormData({ ...formData, source: e.target.value })} required>
                    <option value="">From</option>
                    {cities.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={formData.destination} onChange={e => setFormData({ ...formData, destination: e.target.value })} required>
                    <option value="">To</option>
                    {cities.filter(c => c !== formData.source).map(c => <option key={c}>{c}</option>)}
                </select>
                <input type="date" value={formData.travelDate} onChange={e => setFormData({ ...formData, travelDate: e.target.value })} required min={new Date().toISOString().split('T')[0]} />
                <input type="number" placeholder="Seats" min="1" max="10" value={formData.seats} onChange={e => setFormData({ ...formData, seats: e.target.value })} required />
                <div className="price-display">Total: ₹{formData.seats * SEAT_PRICE}</div>
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Book Now'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <input type="date" value={filters.date} onChange={e => setFilters({ ...filters, date: e.target.value })} />
                <select value={filters.source} onChange={e => setFilters({ ...filters, source: e.target.value })}>
                    <option value="">All Routes</option>
                    {cities.map(c => <option key={c}>{c}</option>)}
                </select>
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                    <option value="">All Status</option>
                    <option>Confirmed</option>
                    <option>Cancelled</option>
                    <option>Completed</option>
                </select>
            </div>

            <h2>📋 Reservations</h2>
            <table>
                <thead><tr><th>Passenger</th><th>Route</th><th>Date</th><th>Seats</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                    {reservations.map(r => (
                        <tr key={r.id} className={r.status?.toLowerCase()}>
                            <td><strong>{r.passenger_name}</strong><br /><small>{r.phone}</small></td>
                            <td>{r.source} → {r.destination}</td>
                            <td>{r.travel_date}</td>
                            <td>{r.seats}</td>
                            <td>₹{r.total_amount}</td>
                            <td>
                                <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)}>
                                    <option>Confirmed</option>
                                    <option>Cancelled</option>
                                    <option>Completed</option>
                                </select>
                            </td>
                            <td>
                                <button onClick={() => handleEdit(r)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(r.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
