import { useState } from 'react'
import { useTimer, formatSeconds } from '../hooks/useTimer'
import api from '../utils/api'
import './TaskCard.css'

const STATUS_LABELS = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
}
const STATUS_CLASS = {
  pending: 'badge-pending',
  'in-progress': 'badge-inprogress',
  completed: 'badge-completed',
}

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [editData, setEditData] = useState({ title: task.title, description: task.description, status: task.status })
  const [loading, setLoading] = useState(false)
  const [timerLoading, setTimerLoading] = useState(false)
  const [error, setError] = useState('')

  const isActive = !!task.activeSession?.startedAt
  const elapsed = useTimer(isActive ? task.activeSession.startedAt : null)
  const totalDisplay = formatSeconds((task.totalTime || 0) + (isActive ? elapsed : 0))

  const handleTimerToggle = async () => {
    setTimerLoading(true)
    setError('')
    try {
      const endpoint = isActive ? `/tasks/${task._id}/stop` : `/tasks/${task._id}/start`
      const res = await api.post(endpoint)
      onUpdate(res.data.task)
    } catch (err) {
      setError(err.response?.data?.message || 'Timer error')
    } finally {
      setTimerLoading(false)
    }
  }

  const handleSave = async () => {
    if (!editData.title.trim()) return
    setLoading(true)
    try {
      const res = await api.patch(`/tasks/${task._id}`, editData)
      onUpdate(res.data.task)
      setEditing(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this task and all its time logs?')) return
    try {
      await api.delete(`/tasks/${task._id}`)
      onDelete(task._id)
    } catch {
      setError('Delete failed')
    }
  }

  return (
    <div className={`task-card card ${isActive ? 'task-active' : ''}`}>
      {editing ? (
        <div className="task-edit">
          <input value={editData.title} onChange={e => setEditData(p => ({ ...p, title: e.target.value }))} placeholder="Task title" />
          <textarea value={editData.description} onChange={e => setEditData(p => ({ ...p, description: e.target.value }))} placeholder="Description (optional)" rows={2} style={{ marginTop: 8, resize: 'vertical' }} />
          <select value={editData.status} onChange={e => setEditData(p => ({ ...p, status: e.target.value }))} style={{ marginTop: 8 }}>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <div className="task-edit-actions">
            <button className="btn-primary" onClick={handleSave} disabled={loading}>
              {loading ? <span className="spinner" /> : 'Save'}
            </button>
            <button className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <div className="task-header">
            <div>
              <span className={`badge ${STATUS_CLASS[task.status]}`}>{STATUS_LABELS[task.status]}</span>
              <h3 className="task-title">{task.title}</h3>
              {task.description && <p className="task-desc">{task.description}</p>}
            </div>
            <div className="task-actions">
              <button className="btn-ghost icon-btn" onClick={() => setEditing(true)} title="Edit">✏️</button>
              <button className="btn-danger icon-btn" onClick={handleDelete} title="Delete">🗑</button>
            </div>
          </div>

          <div className="task-footer">
            <div className="task-time">
              <span className="time-label">Total time</span>
              <span className="time-value">{totalDisplay}</span>
              {isActive && <span className="live-badge">● LIVE</span>}
            </div>
            {task.status !== 'completed' && (
              <button
                className={isActive ? 'btn-danger' : 'btn-success'}
                onClick={handleTimerToggle}
                disabled={timerLoading}
                style={{ minWidth: 90 }}
              >
                {timerLoading ? <span className="spinner" /> : isActive ? '⏹ Stop' : '▶ Start'}
              </button>
            )}
          </div>
          {error && <p className="error-msg">{error}</p>}
        </>
      )}
    </div>
  )
}
