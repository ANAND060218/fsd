import { useState } from 'react'

function RegistrationForm({ onAddParticipant }) {
    const [name, setName] = useState('')
    const [eventName, setEventName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')

    const events = [
        'Tech Conference 2024',
        'Hackathon Winter',
        'AI/ML Workshop',
        'Startup Summit',
        'Design Sprint',
        'Cloud Computing Bootcamp'
    ]

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!name || !eventName || !email || !phone) {
            alert('Please fill all fields')
            return
        }
        onAddParticipant({ name, eventName, email, phone })
        setName('')
        setEventName('')
        setEmail('')
        setPhone('')
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Participant Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
            />
            <select value={eventName} onChange={(e) => setEventName(e.target.value)} required>
                <option value="">Select Event</option>
                {events.map(event => <option key={event} value={event}>{event}</option>)}
            </select>
            <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />
            <input
                type="tel"
                placeholder="Phone Number"
                pattern="[0-9]{10}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
            />
            <button type="submit">Register</button>
        </form>
    )
}

export default RegistrationForm
