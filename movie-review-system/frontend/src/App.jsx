import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [reviews, setReviews] = useState([])
    const [topMovies, setTopMovies] = useState([])
    const [formData, setFormData] = useState({ userName: '', movieName: '', genre: 'Action', rating: 5, review: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', genre: '', minRating: '' })

    useEffect(() => { fetchReviews(); fetchStats() }, [filters])

    const fetchReviews = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.genre) params.append('genre', filters.genre)
        if (filters.minRating) params.append('minRating', filters.minRating)
        const res = await fetch(`/api/reviews?${params}`)
        setReviews(await res.json())
    }

    const fetchStats = async () => {
        const res = await fetch('/api/reviews/stats')
        setTopMovies(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/reviews/${editingId}` : '/api/reviews'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
        if (res.ok) { fetchReviews(); fetchStats(); resetForm() }
    }

    const handleEdit = (r) => {
        setEditingId(r.id)
        setFormData({ userName: r.user_name, movieName: r.movie_name, genre: r.genre || 'Other', rating: r.rating, review: r.review })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this review?')) return
        await fetch(`/api/reviews/${id}`, { method: 'DELETE' })
        fetchReviews(); fetchStats()
    }

    const resetForm = () => { setFormData({ userName: '', movieName: '', genre: 'Action', rating: 5, review: '' }); setEditingId(null) }

    const genres = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary', 'Other']

    return (
        <div className="container">
            <h1>🎬 Movie Reviews</h1>

            {topMovies.length > 0 && (
                <div className="top-movies">
                    <h3>🏆 Top Rated</h3>
                    <div className="top-list">
                        {topMovies.slice(0, 5).map((m, i) => (
                            <span key={i} className="top-item">{i + 1}. {m.movie_name} ({m.avgRating?.toFixed(1)}⭐)</span>
                        ))}
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Your Name" value={formData.userName} onChange={e => setFormData({ ...formData, userName: e.target.value })} required />
                <input type="text" placeholder="Movie Name" value={formData.movieName} onChange={e => setFormData({ ...formData, movieName: e.target.value })} required />
                <select value={formData.genre} onChange={e => setFormData({ ...formData, genre: e.target.value })}>
                    {genres.map(g => <option key={g}>{g}</option>)}
                </select>
                <div className="rating-input">
                    Rating: {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(r => (
                        <span key={r} onClick={() => setFormData({ ...formData, rating: r })} className={formData.rating >= r ? 'filled' : ''}>{r}</span>
                    ))}
                </div>
                <textarea placeholder="Your review..." value={formData.review} onChange={e => setFormData({ ...formData, review: e.target.value })} required />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Submit Review'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search movie/reviewer..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.genre} onChange={e => setFilters({ ...filters, genre: e.target.value })}>
                    <option value="">All Genres</option>
                    {genres.map(g => <option key={g}>{g}</option>)}
                </select>
                <select value={filters.minRating} onChange={e => setFilters({ ...filters, minRating: e.target.value })}>
                    <option value="">Any Rating</option>
                    {[7, 8, 9].map(r => <option key={r} value={r}>{r}+ Stars</option>)}
                </select>
            </div>

            <h2>📋 Reviews ({reviews.length})</h2>
            <div className="cards">
                {reviews.map(r => (
                    <div key={r.id} className="card">
                        <div className="card-header">
                            <h3>🎥 {r.movie_name}</h3>
                            <span className="rating">{r.rating}/10</span>
                        </div>
                        <span className="genre-badge">{r.genre || 'Other'}</span>
                        <p className="review-text">{r.review}</p>
                        <p className="reviewer">— {r.user_name}</p>
                        <div className="card-actions">
                            <button onClick={() => handleEdit(r)} className="edit-btn">✏️</button>
                            <button onClick={() => handleDelete(r.id)} className="delete-btn">🗑️</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
