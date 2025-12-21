import { useState, useEffect } from 'react'
function App() {
    const [reviews, setReviews] = useState([])
    const [formData, setFormData] = useState({ userName: '', movieName: '', rating: '', review: '' })
    useEffect(() => { fetch('/api/reviews').then(res => res.json()).then(setReviews) }, [])
    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, rating: parseInt(formData.rating) }) })
        setReviews([await res.json(), ...reviews])
        setFormData({ userName: '', movieName: '', rating: '', review: '' })
        alert('Review Submitted! 🎬')
    }
    const movies = ['Inception', 'The Dark Knight', 'Interstellar', 'Avengers: Endgame', 'The Matrix', 'Pulp Fiction']
    return (
        <div className="container">
            <h1>🎬 Movie Reviews</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Your Name" value={formData.userName} onChange={e => setFormData({ ...formData, userName: e.target.value })} required />
                <select value={formData.movieName} onChange={e => setFormData({ ...formData, movieName: e.target.value })} required>
                    <option value="">Select Movie</option>
                    {movies.map(m => <option key={m}>{m}</option>)}
                </select>
                <select value={formData.rating} onChange={e => setFormData({ ...formData, rating: e.target.value })} required>
                    <option value="">Select Rating</option>
                    {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{'⭐'.repeat(r)} ({r})</option>)}
                </select>
                <textarea placeholder="Write your review..." rows="3" value={formData.review} onChange={e => setFormData({ ...formData, review: e.target.value })} required />
                <button type="submit">Submit Review</button>
            </form>
            <h2>📋 All Reviews</h2>
            <div className="reviews-list">
                {reviews.map(r => (
                    <div key={r.id} className="review-card">
                        <div className="header"><span className="movie">{r.movieName || r.movie_name}</span><span className="stars">{'⭐'.repeat(r.rating)}</span></div>
                        <div className="user">By {r.userName || r.user_name}</div>
                        <div className="review">{r.review}</div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
