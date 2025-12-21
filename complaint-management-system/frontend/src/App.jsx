import { useState, useEffect } from 'react'
import ComplaintForm from './components/ComplaintForm'
import ComplaintList from './components/ComplaintList'

function App() {
    const [complaints, setComplaints] = useState([])

    useEffect(() => {
        fetchComplaints()
    }, [])

    const fetchComplaints = async () => {
        try {
            const response = await fetch('/api/complaints')
            const data = await response.json()
            setComplaints(data)
        } catch (error) {
            console.error('Error fetching complaints:', error)
        }
    }

    const addComplaint = async (complaint) => {
        try {
            const response = await fetch('/api/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(complaint)
            })
            const saved = await response.json()
            setComplaints([saved, ...complaints])
            alert('Complaint Submitted! 📢')
        } catch (error) {
            console.error('Error adding complaint:', error)
        }
    }

    return (
        <div className="container">
            <h1>📢 Complaint Management</h1>
            <ComplaintForm onAddComplaint={addComplaint} />
            <h2>📋 Complaints List</h2>
            <ComplaintList complaints={complaints} />
        </div>
    )
}

export default App
