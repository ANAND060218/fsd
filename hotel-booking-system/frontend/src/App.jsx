import { useState, useEffect } from 'react'

function App() {
    const [bookings, setBookings] = useState([])
    const [formData, setFormData] = useState({ guestName: '', roomType: '', checkIn: '', checkOut: '' })

    useEffect(() => { fetch('/api/bookings').then(res => res.json()).then(setBookings) }, [])

    const calculateNights = (checkIn, checkOut) => Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))

    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        const saved = await res.json()
        setBookings([saved, ...bookings])
        setFormData({ guestName: '', roomType: '', checkIn: '', checkOut: '' })
        alert('Booking Confirmed! 🎉')
    }

    const roomTypes = [
        { value: 'Single', label: 'Single - $80/night' },
        { value: 'Double', label: 'Double - $120/night' },
        { value: 'Deluxe', label: 'Deluxe - $200/night' },
        { value: 'Suite', label: 'Suite - $350/night' }
    ]

    return (
        <div className="container">
            <h1>🏨 Hotel Booking</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Guest Name" value={formData.guestName} onChange={e => setFormData({ ...formData, guestName: e.target.value })} required />
                <select value={formData.roomType} onChange={e => setFormData({ ...formData, roomType: e.target.value })} required>
                    <option value="">Select Room Type</option>
                    {roomTypes.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                <div className="date-group"><label>Check-in</label><input type="date" value={formData.checkIn} onChange={e => setFormData({ ...formData, checkIn: e.target.value })} required /></div>
                <div className="date-group"><label>Check-out</label><input type="date" value={formData.checkOut} onChange={e => setFormData({ ...formData, checkOut: e.target.value })} required /></div>
                <button type="submit">Book Room</button>
            </form>
            <h2>📋 Booking Summary</h2>
            <table>
                <thead><tr><th>ID</th><th>Guest</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Nights</th></tr></thead>
                <tbody>
                    {bookings.map(b => {
                        const checkIn = b.checkIn || b.check_in, checkOut = b.checkOut || b.check_out
                        return <tr key={b.id}><td>{b.id}</td><td>{b.guestName || b.guest_name}</td><td>{b.roomType || b.room_type}</td><td>{checkIn}</td><td>{checkOut}</td><td>{calculateNights(checkIn, checkOut)}</td></tr>
                    })}
                </tbody>
            </table>
        </div>
    )
}
export default App
