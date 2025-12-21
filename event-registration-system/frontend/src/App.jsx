import { useState, useEffect } from 'react'
import RegistrationForm from './components/RegistrationForm'
import ParticipantsTable from './components/ParticipantsTable'

function App() {
    const [participants, setParticipants] = useState([])

    useEffect(() => {
        fetchParticipants()
    }, [])

    const fetchParticipants = async () => {
        try {
            const response = await fetch('/api/participants')
            const data = await response.json()
            setParticipants(data)
        } catch (error) {
            console.error('Error fetching participants:', error)
        }
    }

    const addParticipant = async (participant) => {
        try {
            const response = await fetch('/api/participants', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(participant)
            })
            const saved = await response.json()
            setParticipants([saved, ...participants])
            alert('Registration Successful! 🎉')
        } catch (error) {
            console.error('Error adding participant:', error)
        }
    }

    return (
        <div className="container">
            <h1>🎉 Event Registration</h1>
            <RegistrationForm onAddParticipant={addParticipant} />
            <h2>📋 Registered Participants</h2>
            <ParticipantsTable participants={participants} />
        </div>
    )
}

export default App
