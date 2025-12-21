import { useState, useEffect } from 'react'

function App() {
    const [tasks, setTasks] = useState([])
    const [formData, setFormData] = useState({ title: '', taskNumber: '', taskDate: '', category: '' })

    useEffect(() => { fetchTasks() }, [])

    const fetchTasks = async () => {
        try {
            const res = await fetch('/tasks')
            setTasks(await res.json())
        } catch (err) { console.error('Error fetching tasks:', err) }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!formData.title || !formData.taskNumber || !formData.taskDate || !formData.category) {
            alert('Please fill all fields')
            return
        }
        try {
            const res = await fetch('/add-task', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
            const saved = await res.json()
            setTasks([...tasks, saved])
            setFormData({ title: '', taskNumber: '', taskDate: '', category: '' })
        } catch (err) { console.error('Error adding task:', err) }
    }

    const categories = ['Work', 'Personal', 'Shopping', 'Health', 'Other']

    return (
        <div className="container">
            <h1>📝 Todo List</h1>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Task Title"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    required
                />
                <input
                    type="number"
                    placeholder="Task Number"
                    value={formData.taskNumber}
                    onChange={e => setFormData({ ...formData, taskNumber: e.target.value })}
                    required
                />
                <input
                    type="date"
                    value={formData.taskDate}
                    onChange={e => setFormData({ ...formData, taskDate: e.target.value })}
                    required
                />
                <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    required
                >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button type="submit">Add Task</button>
            </form>
            <h2>📋 Task Details</h2>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Task No</th>
                        <th>Date</th>
                        <th>Category</th>
                    </tr>
                </thead>
                <tbody>
                    {tasks.map(t => (
                        <tr key={t.id}>
                            <td>{t.id}</td>
                            <td>{t.title}</td>
                            <td>{t.taskNumber || t.task_number}</td>
                            <td>{t.taskDate || t.task_date}</td>
                            <td><span className="category-badge">{t.category}</span></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default App
