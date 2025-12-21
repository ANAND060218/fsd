import { useState } from 'react'

function FeedbackForm({ onAddFeedback }) {
    const [userName, setUserName] = useState('')
    const [department, setDepartment] = useState('')
    const [rating, setRating] = useState('')
    const [comments, setComments] = useState('')

    const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Administration', 'Library', 'Cafeteria']

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!userName || !department || !rating || !comments) {
            alert('Please fill all fields')
            return
        }
        onAddFeedback({ userName, department, rating: parseInt(rating), comments })
        setUserName('')
        setDepartment('')
        setRating('')
        setComments('')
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
            <select value={department} onChange={(e) => setDepartment(e.target.value)} required>
                <option value="">Select Department</option>
                {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
            </select>
            <select value={rating} onChange={(e) => setRating(e.target.value)} required>
                <option value="">Select Rating</option>
                <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                <option value="4">⭐⭐⭐⭐ Good</option>
                <option value="3">⭐⭐⭐ Average</option>
                <option value="2">⭐⭐ Poor</option>
                <option value="1">⭐ Very Poor</option>
            </select>
            <textarea
                placeholder="Your comments..."
                rows="3"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                required
            />
            <button type="submit">Submit Feedback</button>
        </form>
    )
}

export default FeedbackForm
