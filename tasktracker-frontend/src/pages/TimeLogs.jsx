import { useState, useEffect } from 'react'
import api from '../utils/api'
import { formatSeconds } from '../hooks/useTimer'
import './TimeLogs.css'

export default function TimeLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/timelogs')
      .then(res => setLogs(res.data.logs))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this time log?')) return
    await api.delete(`/timelogs/${id}`)
    setLogs(prev => prev.filter(l => l._id !== id))
  }

  const fmtDate = (d) => new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

  const totalSeconds = logs.reduce((acc, l) => acc + (l.duration || 0), 0)

  return (
    <div className="logs-page">
      <div className="logs-top">
        <div>
          <h2>Time Logs</h2>
          <p className="page-sub">{logs.length} sessions · Total: {formatSeconds(totalSeconds)}</p>
        </div>
      </div>

      {loading ? (
        <div className="center-loader"><span className="spinner" /></div>
      ) : logs.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">⏱</span>
          <p>No time logs yet. Start tracking a task!</p>
        </div>
      ) : (
        <div className="card logs-table-wrap">
          <table className="logs-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Status</th>
                <th>Started</th>
                <th>Ended</th>
                <th>Duration</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log._id}>
                  <td className="task-name">{log.task?.title || '(deleted task)'}</td>
                  <td>
                    {log.task?.status && (
                      <span className={`badge badge-${log.task.status === 'in-progress' ? 'inprogress' : log.task.status}`}>
                        {log.task.status}
                      </span>
                    )}
                  </td>
                  <td className="time-cell">{fmtDate(log.startedAt)}</td>
                  <td className="time-cell">{log.endedAt ? fmtDate(log.endedAt) : <span className="live-text">Active</span>}</td>
                  <td className="dur-cell">{log.duration ? formatSeconds(log.duration) : '—'}</td>
                  <td>
                    <button className="btn-danger icon-btn" onClick={() => handleDelete(log._id)}>🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
