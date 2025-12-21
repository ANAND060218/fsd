import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [movies, setMovies] = useState([])
    const [shows, setShows] = useState([])
    const [bookings, setBookings] = useState([])
    const [prices, setPrices] = useState({})
    const [selectedShow, setSelectedShow] = useState(null)
    const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0])
    const [formData, setFormData] = useState({ userName: '', email: '', phone: '', seatType: 'Regular', numTickets: 1 })
    const [view, setView] = useState('movies')

    useEffect(() => { fetchMovies(); fetchPrices() }, [])
    useEffect(() => { fetchShows() }, [dateFilter])
    useEffect(() => { if (view === 'bookings') fetchBookings() }, [view])

    const fetchMovies = async () => { const res = await fetch('/api/movies'); setMovies(await res.json()) }
    const fetchShows = async () => { const res = await fetch(`/api/shows?date=${dateFilter}`); setShows(await res.json()) }
    const fetchBookings = async () => { const res = await fetch('/api/bookings'); setBookings(await res.json()) }
    const fetchPrices = async () => { const res = await fetch('/api/prices'); setPrices(await res.json()) }

    const handleBooking = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, showId: selectedShow.id, numTickets: parseInt(formData.numTickets) }) })
        if (res.ok) { alert('Booking confirmed!'); fetchShows(); setFormData({ userName: '', email: '', phone: '', seatType: 'Regular', numTickets: 1 }); setSelectedShow(null) }
    }

    const cancelBooking = async (id) => {
        await fetch(`/api/bookings/${id}/cancel`, { method: 'PATCH' })
        fetchBookings()
    }

    return (
        <div className="container">
            <h1>🎬 Movie Tickets</h1>
            <div className="tabs">
                <button className={view === 'movies' ? 'active' : ''} onClick={() => setView('movies')}>Book</button>
                <button className={view === 'bookings' ? 'active' : ''} onClick={() => setView('bookings')}>Bookings</button>
            </div>

            {view === 'movies' && (
                <>
                    <div className="date-picker">
                        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
                    </div>
                    <div className="movies-section">
                        {movies.map(m => (
                            <div key={m.id} className="movie-card">
                                <h3>{m.name}</h3>
                                <p>{m.genre} • {m.duration}min</p>
                                <div className="shows">
                                    {shows.filter(s => s.movie_name === m.name).map(s => (
                                        <button key={s.id} onClick={() => setSelectedShow(s)} className={selectedShow?.id === s.id ? 'selected' : ''}>
                                            {s.show_time} ({s.available_seats})
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    {selectedShow && (
                        <form onSubmit={handleBooking} className="booking-form">
                            <h3>{selectedShow.movie_name} - {selectedShow.show_time}</h3>
                            <input type="text" placeholder="Name" value={formData.userName} onChange={e => setFormData({ ...formData, userName: e.target.value })} required />
                            <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                            <input type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
                            <select value={formData.seatType} onChange={e => setFormData({ ...formData, seatType: e.target.value })}>
                                {Object.keys(prices).map(s => <option key={s}>{s} (${prices[s]})</option>)}
                            </select>
                            <input type="number" min="1" max={selectedShow.available_seats} value={formData.numTickets} onChange={e => setFormData({ ...formData, numTickets: e.target.value })} />
                            <p>Total: ${(prices[formData.seatType.split(' ')[0]] || 10) * formData.numTickets}</p>
                            <button type="submit">Book Now</button>
                        </form>
                    )}
                </>
            )}

            {view === 'bookings' && (
                <div className="bookings-list">
                    {bookings.map(b => (
                        <div key={b.id} className="booking-card">
                            <h3>{b.movie_name}</h3>
                            <p>{b.show_date} • {b.show_time}</p>
                            <p>{b.num_tickets}x {b.seat_type} - ${b.total_amount}</p>
                            <span className={`status ${b.status.toLowerCase()}`}>{b.status}</span>
                            {b.status === 'Confirmed' && <button onClick={() => cancelBooking(b.id)}>Cancel</button>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
export default App
