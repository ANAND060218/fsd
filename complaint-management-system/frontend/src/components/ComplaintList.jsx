function ComplaintList({ complaints }) {
    return (
        <div className="complaints-list">
            {complaints.map((c) => (
                <div key={c.id} className="complaint-card">
                    <div className="header">
                        <span className="category">{c.category}</span>
                        <span className="status">{c.status}</span>
                    </div>
                    <div className="user">By {c.userName || c.user_name} on {c.date}</div>
                    <div className="description">{c.description}</div>
                </div>
            ))}
        </div>
    )
}

export default ComplaintList
