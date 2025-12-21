function AttendanceTable({ records }) {
    const getStatusClass = (status) => {
        return `status-${status.toLowerCase()}`
    }

    return (
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td>{record.date}</td>
                        <td>{record.rollNumber || record.roll_number}</td>
                        <td>{record.studentName || record.student_name}</td>
                        <td className={getStatusClass(record.status)}>{record.status}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

export default AttendanceTable
