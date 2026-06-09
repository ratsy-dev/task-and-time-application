import { useState, useEffect } from 'react'
import api from '../utils/api'
import TaskCard from '../components/TaskCard'
import './Tasks.css'

const FILTERS = ['all', 'pending', 'in-progress', 'completed']

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', description: '' })
  const [createError, setCreateError] = useState('')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const res = await api.get('/tasks')
      setTasks(res.data.tasks)
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newTask.title.trim()) return
    setCreating(true)
    setCreateError('')
    try {
      const res = await api.post('/tasks', newTask)
      setTasks(prev => [res.data.task, ...prev])
      setNewTask({ title: '', description: '' })
      setShowForm(false)
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create task')
    } finally {
      setCreating(false)
    }
  }

  const handleUpdate = (updated) => {
    setTasks(prev => prev.map(t => t._id === updated._id ? updated : t))
  }

  const handleDelete = (id) => {
    setTasks(prev => prev.filter(t => t._id !== id))
  }

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter)

  const counts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  }

  return (
    <div className="tasks-page">
      <div className="tasks-top">
        <div>
          <h2>My Tasks</h2>
          <p className="page-sub">{tasks.length} task{tasks.length !== 1 ? 's' : ''} total</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(p => !p)}>
          {showForm ? '✕ Cancel' : '+ New Task'}
        </button>
      </div>

      {showForm && (
        <div className="card create-form">
          <h3>Create New Task</h3>
          <form onSubmit={handleCreate}>
            <input
              value={newTask.title}
              onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
              placeholder="Task title (e.g. follow up with designer)"
              autoFocus
              required
            />
            <textarea
              value={newTask.description}
              onChange={e => setNewTask(p => ({ ...p, description: e.target.value }))}
              placeholder="Description (optional)"
              rows={2}
              style={{ marginTop: 10, resize: 'vertical' }}
            />
            {createError && <p className="error-msg">{createError}</p>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button type="submit" className="btn-primary" disabled={creating}>
                {creating ? <span className="spinner" /> : 'Add Task'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="filter-tabs">
        {FILTERS.map(f => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : f === 'in-progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
            <span className="filter-count">{counts[f]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="center-loader"><span className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📋</span>
          <p>{filter === 'all' ? 'No tasks yet. Create your first task!' : `No ${filter} tasks.`}</p>
        </div>
      ) : (
        <div className="tasks-grid">
          {filtered.map(task => (
            <TaskCard key={task._id} task={task} onUpdate={handleUpdate} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  )
}
