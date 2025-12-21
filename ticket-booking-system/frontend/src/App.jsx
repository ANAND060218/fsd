import { useState, useEffect } from 'react'
function App() {
    const [bookings, setBookings] = useState([])
    const [formData, setFormData] = useState({ userName: '', movieName: '', seatType: '', showDate: '', numTickets: '' })
    useEffect(() => { fetch('/api/bookings').then(res => res.json()).then(setBookings) }, [])
    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, numTickets: parseInt(formData.numTickets) }) })
        setBookings([await res.json(), ...bookings])
        setFormData({ userName: '', movieName: '', seatType: '', showDate: '', numTickets: '' })
        alert('Tickets Booked! 🎬')
    }
    const movies = ['Avengers: Endgame', 'Inception', 'The Dark Knight', 'Interstellar', 'Concert: Live Music']
    const seatTypes = [{ value: 'Regular', label: 'Regular - $10' }, { value: 'Premium', label: 'Premium - $20' }, { value: 'VIP', label: 'VIP - $35' }]
    return (
        <div className="container">
            <h1>🎬 Ticket Booking</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Your Name" value={formData.userName} onChange={e => setFormData({ ...formData, userName: e.target.value })} required />
                <select value={formData.movieName} onChange={e => setFormData({ ...formData, movieName: e.target.value })} required>
                    <option value="">Select Movie/Event</option>
                    {movies.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <select value={formData.seatType} onChange={e => setFormData({ ...formData, seatType: e.target.value })} required>
                    <option value="">Select Seat Type</option>
                    {seatTypes.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <input type="date" value={formData.showDate} onChange={e => setFormData({ ...formData, showDate: e.target.value })} required />
                <input type="number" placeholder="Number of Tickets" min="1" max="10" value={formData.numTickets} onChange={e => setFormData({ ...formData, numTickets: e.target.value })} required />
                <button type="submit">Book Tickets</button>
            </form>
            <h2>📋 Booked Tickets</h2>
            <table><thead><tr><th>ID</th><th>Name</th><th>Movie/Event</th><th>Seat Type</th><th>Show Date</th><th>Tickets</th></tr></thead>
                <tbody>{bookings.map(b => <tr key={b.id}><td>{b.id}</td><td>{b.userName || b.user_name}</td><td>{b.movieName || b.movie_name}</td><td><span className="seat-badge">{b.seatType || b.seat_type}</span></td><td>{b.showDate || b.show_date}</td><td>{b.numTickets || b.num_tickets}</td></tr>)}</tbody>
            </table>
        </div>
    )
}
export default App
