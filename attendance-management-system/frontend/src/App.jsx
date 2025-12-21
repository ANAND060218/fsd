import { useState, useEffect } from 'react'
import AttendanceForm from './components/AttendanceForm'
import AttendanceTable from './components/AttendanceTable'

function App() {
    const [records, setRecords] = useState([])

    useEffect(() => {
        fetchRecords()
    }, [])

    const fetchRecords = async () => {
        try {
            const response = await fetch('/api/attendance')
            const data = await response.json()
            setRecords(data)
        } catch (error) {
            console.error('Error fetching records:', error)
        }
    }

    const addRecord = async (record) => {
        try {
            const response = await fetch('/api/attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(record)
            })
            const saved = await response.json()
            setRecords([saved, ...records])
        } catch (error) {
            console.error('Error adding record:', error)
        }
    }

    return (
        <div className="container">
            <h1>📊 Attendance Portal</h1>
            <AttendanceForm onAddRecord={addRecord} />
            <h2>📋 Attendance Records</h2>
            <AttendanceTable records={records} />
        </div>
    )
}

export default App
