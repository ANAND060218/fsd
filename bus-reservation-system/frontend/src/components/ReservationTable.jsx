function ReservationTable({ reservations }) {
    return (
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Passenger</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Date</th>
                    <th>Seats</th>
                </tr>
            </thead>
            <tbody>
                {reservations.map((r) => (
                    <tr key={r.id}>
                        <td>{r.id}</td>
                        <td>{r.passengerName || r.passenger_name}</td>
                        <td>{r.source}</td>
                        <td>{r.destination}</td>
                        <td>{r.travelDate || r.travel_date}</td>
                        <td>{r.seats}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

export default ReservationTable
