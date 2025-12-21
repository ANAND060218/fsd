import { useState, useEffect } from 'react'
import ContactForm from './components/ContactForm'
import ContactList from './components/ContactList'

function App() {
    const [contacts, setContacts] = useState([])

    useEffect(() => {
        fetchContacts()
    }, [])

    const fetchContacts = async () => {
        try {
            const response = await fetch('/api/contacts')
            const data = await response.json()
            setContacts(data)
        } catch (error) {
            console.error('Error fetching contacts:', error)
        }
    }

    const addContact = async (contact) => {
        try {
            const response = await fetch('/api/contacts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contact)
            })
            const saved = await response.json()
            setContacts([saved, ...contacts])
        } catch (error) {
            console.error('Error adding contact:', error)
        }
    }

    return (
        <div className="container">
            <h1>📇 Contact List</h1>
            <ContactForm onAddContact={addContact} />
            <h2>📋 Saved Contacts</h2>
            <ContactList contacts={contacts} />
        </div>
    )
}

export default App
