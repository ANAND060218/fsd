import { useState } from 'react'

function DonorForm({ onAddDonor }) {
    const [donorName, setDonorName] = useState('')
    const [bloodGroup, setBloodGroup] = useState('')
    const [phone, setPhone] = useState('')
    const [city, setCity] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!donorName || !bloodGroup || !phone || !city) {
            alert('Please fill all fields')
            return
        }
        onAddDonor({ donorName, bloodGroup, phone, city })
        setDonorName('')
        setBloodGroup('')
        setPhone('')
        setCity('')
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Donor Name"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                required
            />
            <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} required>
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
            </select>
            <input
                type="tel"
                placeholder="Phone Number"
                pattern="[0-9]{10}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
            />
            <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
            />
            <button type="submit">Register Donor</button>
        </form>
    )
}

export default DonorForm
