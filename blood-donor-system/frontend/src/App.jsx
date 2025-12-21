import { useState, useEffect } from 'react'
import DonorForm from './components/DonorForm'
import DonorList from './components/DonorList'

function App() {
    const [donors, setDonors] = useState([])

    useEffect(() => {
        fetchDonors()
    }, [])

    const fetchDonors = async () => {
        try {
            const response = await fetch('/api/donors')
            const data = await response.json()
            setDonors(data)
        } catch (error) {
            console.error('Error fetching donors:', error)
        }
    }

    const addDonor = async (donor) => {
        try {
            const response = await fetch('/api/donors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(donor)
            })
            const saved = await response.json()
            setDonors([saved, ...donors])
            alert('Donor Registered! 🩸')
        } catch (error) {
            console.error('Error adding donor:', error)
        }
    }

    return (
        <div className="container">
            <h1>🩸 Blood Donor Registry</h1>
            <DonorForm onAddDonor={addDonor} />
            <h2>📋 Donor List</h2>
            <DonorList donors={donors} />
        </div>
    )
}

export default App
