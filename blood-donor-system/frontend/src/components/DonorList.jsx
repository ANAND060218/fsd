function DonorList({ donors }) {
    return (
        <div className="donors-grid">
            {donors.map((donor) => (
                <div key={donor.id} className="donor-card">
                    <div className="blood-group">{donor.bloodGroup || donor.blood_group}</div>
                    <div className="name">{donor.donorName || donor.donor_name}</div>
                    <div className="info">📞 {donor.phone}</div>
                    <div className="info">📍 {donor.city}</div>
                </div>
            ))}
        </div>
    )
}

export default DonorList
