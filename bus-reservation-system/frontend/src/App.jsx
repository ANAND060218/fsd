import { useState, useEffect } from 'react'
import ReservationForm from './components/ReservationForm'
import ReservationTable from './components/ReservationTable'

function App() {
    const [reservations, setReservations] = useState([])

    useEffect(() => {
        fetchReservations()
    }, [])

    const fetchReservations = async () => {
        try {
            const response = await fetch('/api/reservations')
            const data = await response.json()
            setReservations(data)
        } catch (error) {
            console.error('Error fetching reservations:', error)
        }
    }

    const addReservation = async (reservation) => {
        try {
            const response = await fetch('/api/reservations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reservation)
            })
            const saved = await response.json()
            setReservations([saved, ...reservations])
            alert('Booking Confirmed! 🎉')
        } catch (error) {
            console.error('Error adding reservation:', error)
        }
    }

    return (
        <div className="container">
            <h1>🚌 Bus Reservation</h1>
            <ReservationForm onAddReservation={addReservation} />
            <h2>📋 Booking Details</h2>
            <ReservationTable reservations={reservations} />
        </div>
    )
}

export default App
