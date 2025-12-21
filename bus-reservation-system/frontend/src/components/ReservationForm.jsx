import { useState } from 'react'

function ReservationForm({ onAddReservation }) {
    const [passengerName, setPassengerName] = useState('')
    const [source, setSource] = useState('')
    const [destination, setDestination] = useState('')
    const [travelDate, setTravelDate] = useState('')
    const [seats, setSeats] = useState('')

    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix']

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!passengerName || !source || !destination || !travelDate || !seats) {
            alert('Please fill all fields')
            return
        }
        onAddReservation({ passengerName, source, destination, travelDate, seats })
        setPassengerName('')
        setSource('')
        setDestination('')
        setTravelDate('')
        setSeats('')
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Passenger Name"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                required
            />
            <select value={source} onChange={(e) => setSource(e.target.value)} required>
                <option value="">Select Source City</option>
                {cities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
            <select value={destination} onChange={(e) => setDestination(e.target.value)} required>
                <option value="">Select Destination City</option>
                {cities.map(city => <option key={city} value={city}>{city}</option>)}
            </select>
            <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                required
            />
            <input
                type="number"
                placeholder="Number of Seats"
                min="1"
                max="10"
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                required
            />
            <button type="submit">Book Now</button>
        </form>
    )
}

export default ReservationForm
