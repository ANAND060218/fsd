import { useState, useEffect } from 'react'
import FeedbackForm from './components/FeedbackForm'
import FeedbackList from './components/FeedbackList'

function App() {
    const [feedbacks, setFeedbacks] = useState([])

    useEffect(() => {
        fetchFeedbacks()
    }, [])

    const fetchFeedbacks = async () => {
        try {
            const response = await fetch('/api/feedback')
            const data = await response.json()
            setFeedbacks(data)
        } catch (error) {
            console.error('Error fetching feedbacks:', error)
        }
    }

    const addFeedback = async (feedback) => {
        try {
            const response = await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(feedback)
            })
            const saved = await response.json()
            setFeedbacks([saved, ...feedbacks])
            alert('Feedback Submitted! 🎓')
        } catch (error) {
            console.error('Error adding feedback:', error)
        }
    }

    return (
        <div className="container">
            <h1>🎓 College Feedback</h1>
            <FeedbackForm onAddFeedback={addFeedback} />
            <h2>📋 Feedback Entries</h2>
            <FeedbackList feedbacks={feedbacks} />
        </div>
    )
}

export default App
