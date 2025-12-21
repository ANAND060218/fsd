import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [bookings, setBookings] = useState([])
    const [stats, setStats] = useState({})
    const [prices, setPrices] = useState({})
    const [formData, setFormData] = useState({ guestName: '', email: '', phone: '', roomType: 'Standard', checkIn: '', checkOut: '', guests: 1, specialRequests: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', roomType: '', status: '' })

    useEffect(() => { fetchBookings(); fetchStats(); fetchPrices() }, [filters])

    const fetchBookings = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.roomType) params.append('roomType', filters.roomType)
        if (filters.status) params.append('status', filters.status)
        const res = await fetch(`/api/bookings?${params}`)
        setBookings(await res.json())
    }

    const fetchStats = async () => {
        const res = await fetch('/api/bookings/stats')
        setStats(await res.json())
    }

    const fetchPrices = async () => {
        const res = await fetch('/api/rooms/prices')
        setPrices(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/bookings/${editingId}` : '/api/bookings'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, guests: parseInt(formData.guests) }) })
        const data = await res.json()
        if (res.ok) { fetchBookings(); fetchStats(); resetForm() }
        else alert(data.error)
    }

    const handleEdit = (b) => {
        setEditingId(b.id)
        setFormData({ guestName: b.guest_name, email: b.email || '', phone: b.phone || '', roomType: b.room_type, checkIn: b.check_in, checkOut: b.check_out, guests: b.guests, specialRequests: b.special_requests || '' })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete booking?')) return
        await fetch(`/api/bookings/${id}`, { method: 'DELETE' })
        fetchBookings(); fetchStats()
    }

    const updateStatus = async (id, status) => {
        await fetch(`/api/bookings/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
        fetchBookings(); fetchStats()
    }

    const resetForm = () => { setFormData({ guestName: '', email: '', phone: '', roomType: 'Standard', checkIn: '', checkOut: '', guests: 1, specialRequests: '' }); setEditingId(null) }

    const calcNights = () => {
        if (!formData.checkIn || !formData.checkOut) return 0
        return Math.ceil((new Date(formData.checkOut) - new Date(formData.checkIn)) / (1000 * 60 * 60 * 24))
    }

    const roomTypes = Object.keys(prices)
    const statuses = ['Confirmed', 'Checked In', 'Checked Out', 'Cancelled']
    const statusColors = { Confirmed: '#4caf50', 'Checked In': '#2196f3', 'Checked Out': '#9e9e9e', Cancelled: '#f44336' }

    return (
        <div className="container">
            <h1>🏨 Hotel Booking</h1>

            <div className="stats-bar">
                <div className="stat">📋 Bookings: {stats.total || 0}</div>
                <div className="stat">🌙 Nights: {stats.totalNights || 0}</div>
                <div className="stat">💰 Revenue: ${(stats.revenue || 0).toLocaleString()}</div>
            </div>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Guest Name" value={formData.guestName} onChange={e => setFormData({ ...formData, guestName: e.target.value })} required />
                <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                <input type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
                <select value={formData.roomType} onChange={e => setFormData({ ...formData, roomType: e.target.value })}>
                    {roomTypes.map(r => <option key={r}>{r} (${prices[r]}/night)</option>)}
                </select>
                <input type="date" placeholder="Check In" value={formData.checkIn} onChange={e => setFormData({ ...formData, checkIn: e.target.value })} required min={new Date().toISOString().split('T')[0]} />
                <input type="date" placeholder="Check Out" value={formData.checkOut} onChange={e => setFormData({ ...formData, checkOut: e.target.value })} required min={formData.checkIn} />
                <input type="number" placeholder="Guests" min="1" max="6" value={formData.guests} onChange={e => setFormData({ ...formData, guests: e.target.value })} required />
                <div className="price-display">{calcNights()} nights = ${calcNights() * (prices[formData.roomType.split(' ')[0]] || 100)}</div>
                <textarea placeholder="Special Requests" value={formData.specialRequests} onChange={e => setFormData({ ...formData, specialRequests: e.target.value })} />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Book Now'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search guest..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.roomType} onChange={e => setFilters({ ...filters, roomType: e.target.value })}>
                    <option value="">All Rooms</option>
                    {roomTypes.map(r => <option key={r}>{r}</option>)}
                </select>
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                    <option value="">All Status</option>
                    {statuses.map(s => <option key={s}>{s}</option>)}
                </select>
            </div>

            <h2>📋 Bookings</h2>
            <div className="bookings-grid">
                {bookings.map(b => (
                    <div key={b.id} className="booking-card">
                        <div className="card-header">
                            <h3>{b.guest_name}</h3>
                            <span className="status" style={{ background: statusColors[b.status] }}>{b.status}</span>
                        </div>
                        <p>🛏️ {b.room_type} • 👥 {b.guests} guests</p>
                        <p>📅 {b.check_in} → {b.check_out} ({b.nights} nights)</p>
                        <p className="total">💰 ${b.total_amount}</p>
                        <div className="status-btns">
                            {statuses.map(s => (
                                <button key={s} onClick={() => updateStatus(b.id, s)} disabled={b.status === s} className={b.status === s ? 'active' : ''}>{s}</button>
                            ))}
                        </div>
                        <div className="card-actions">
                            <button onClick={() => handleEdit(b)} className="edit-btn">✏️</button>
                            <button onClick={() => handleDelete(b.id)} className="delete-btn">🗑️</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
