function ParticipantsTable({ participants }) {
    return (
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Event</th>
                    <th>Email</th>
                    <th>Phone</th>
                </tr>
            </thead>
            <tbody>
                {participants.map((p) => (
                    <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.name}</td>
                        <td><span className="event-badge">{p.eventName || p.event_name}</span></td>
                        <td>{p.email}</td>
                        <td>{p.phone}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

export default ParticipantsTable
