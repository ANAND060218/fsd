function ContactList({ contacts }) {
    const getInitials = (name) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }

    return (
        <div className="contacts-grid">
            {contacts.map((contact) => (
                <div key={contact.id} className="contact-card">
                    <div className="avatar">{getInitials(contact.name)}</div>
                    <div className="name">{contact.name}</div>
                    <div className="info">📞 {contact.phone}</div>
                    <div className="info">✉️ {contact.email}</div>
                </div>
            ))}
        </div>
    )
}

export default ContactList
