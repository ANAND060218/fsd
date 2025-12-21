import { useState } from 'react'

function ComplaintForm({ onAddComplaint }) {
    const [userName, setUserName] = useState('')
    const [category, setCategory] = useState('')
    const [date, setDate] = useState('')
    const [description, setDescription] = useState('')

    const categories = ['Technical Issue', 'Billing Problem', 'Service Quality', 'Staff Behavior', 'Facility Issue', 'Other']

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!userName || !category || !date || !description) {
            alert('Please fill all fields')
            return
        }
        onAddComplaint({ userName, category, date, description })
        setUserName('')
        setCategory('')
        setDate('')
        setDescription('')
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Your Name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)} required>
                <option value="">Select Category</option>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
            />
            <textarea
                placeholder="Describe your complaint..."
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
            />
            <button type="submit">Submit Complaint</button>
        </form>
    )
}

export default ComplaintForm
