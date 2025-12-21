function FeedbackList({ feedbacks }) {
    return (
        <div className="feedback-list">
            {feedbacks.map((f) => (
                <div key={f.id} className="feedback-card">
                    <div className="header">
                        <span className="dept">{f.department}</span>
                        <span className="stars">{'⭐'.repeat(f.rating)}</span>
                    </div>
                    <div className="user">By {f.userName || f.user_name}</div>
                    <div className="comments">{f.comments}</div>
                </div>
            ))}
        </div>
    )
}

export default FeedbackList
