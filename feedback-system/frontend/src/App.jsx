import { useState, useEffect } from 'react'

function App() {
    const [feedbacks, setFeedbacks] = useState([])
    const [formData, setFormData] = useState({ userName: '', rating: '', comments: '' })

    useEffect(() => { fetchFeedbacks() }, [])

    const fetchFeedbacks = async () => {
        try { const res = await fetch('/api/feedback'); setFeedbacks(await res.json()) } catch (err) { console.error(err) }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/feedback', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, rating: parseInt(formData.rating) })
        })
        const saved = await res.json()
        setFeedbacks([saved, ...feedbacks])
        setFormData({ userName: '', rating: '', comments: '' })
        alert('Thank you for your feedback! 🙏')
    }

    return (
        <div className="container">
            <h1>💬 Feedback Form</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Your Name" value={formData.userName} onChange={e => setFormData({ ...formData, userName: e.target.value })} required />
                <div className="rating-group">
                    <label>Rating</label>
                    <select value={formData.rating} onChange={e => setFormData({ ...formData, rating: e.target.value })} required>
                        <option value="">Select Rating</option>
                        <option value="5">⭐⭐⭐⭐⭐ Excellent (5)</option>
                        <option value="4">⭐⭐⭐⭐ Good (4)</option>
                        <option value="3">⭐⭐⭐ Average (3)</option>
                        <option value="2">⭐⭐ Poor (2)</option>
                        <option value="1">⭐ Very Poor (1)</option>
                    </select>
                </div>
                <textarea placeholder="Your comments and suggestions..." rows="4" value={formData.comments} onChange={e => setFormData({ ...formData, comments: e.target.value })} required />
                <button type="submit">Submit Feedback</button>
            </form>
            <h2>📋 All Feedback</h2>
            <div className="feedback-list">
                {feedbacks.length === 0 ? <div className="empty-state">No feedback yet. Be the first to share!</div> :
                    feedbacks.map(f => (
                        <div key={f.id} className="feedback-card">
                            <div className="header"><span className="name">{f.userName || f.user_name}</span><span className="stars">{'⭐'.repeat(f.rating)}</span></div>
                            <div className="comments">{f.comments}</div>
                        </div>
                    ))
                }
            </div>
        </div>
    )
}
export default App
