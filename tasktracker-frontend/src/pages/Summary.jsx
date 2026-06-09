import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import api from '../utils/api'
import { formatSeconds } from '../hooks/useTimer'
import './Summary.css'

const STATUS_CLASS = { pending: 'badge-pending', 'in-progress': 'badge-inprogress', completed: 'badge-completed' }

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-label">{label}</p>
        <p className="tooltip-val">{formatSeconds(payload[0].value)}</p>
      </div>
    )
  }
  return null
}

export default function Summary() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    setLoading(true)
    api.get(`/summary/daily?date=${date}`)
      .then(res => setData(res.data))
      .finally(() => setLoading(false))
  }, [date])

  const weekChartData = data?.weeklyData.map(d => ({
    day: new Date(d.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' }),
    seconds: d.seconds,
    mins: Math.round(d.seconds / 60),
  })) || []

  return (
    <div className="summary-page">
      <div className="summary-top">
        <div>
          <h2>Daily Summary</h2>
          <p className="page-sub">Your productivity overview</p>
        </div>
        <input
          type="date"
          value={date}
          max={new Date().toISOString().split('T')[0]}
          onChange={e => setDate(e.target.value)}
          style={{ width: 'auto' }}
        />
      </div>

      {loading ? (
        <div className="center-loader"><span className="spinner" /></div>
      ) : !data ? null : (
        <>
          {/* Stat cards */}
          <div className="stat-grid">
            <div className="stat-card card">
              <span className="stat-label">Total Time Tracked</span>
              <span className="stat-value">{formatSeconds(data.totalSeconds)}</span>
            </div>
            <div className="stat-card card">
              <span className="stat-label">Tasks Worked On</span>
              <span className="stat-value">{data.workedTasks.length}</span>
            </div>
            <div className="stat-card card">
              <span className="stat-label">Completed</span>
              <span className="stat-value completed">{data.statusBreakdown.completed}</span>
            </div>
            <div className="stat-card card">
              <span className="stat-label">In Progress</span>
              <span className="stat-value inprogress">{data.statusBreakdown['in-progress']}</span>
            </div>
            <div className="stat-card card">
              <span className="stat-label">Pending</span>
              <span className="stat-value pending">{data.statusBreakdown.pending}</span>
            </div>
          </div>

          <div className="summary-body">
            {/* Tasks worked on today */}
            <div className="card summary-section">
              <h3>Tasks Worked On</h3>
              {data.workedTasks.length === 0 ? (
                <p className="no-data">No time tracked on this day.</p>
              ) : (
                <div className="worked-list">
                  {data.workedTasks.map(({ task, seconds }) => (
                    <div key={task._id} className="worked-item">
                      <div className="worked-info">
                        <span className={`badge ${STATUS_CLASS[task.status]}`}>{task.status}</span>
                        <span className="worked-title">{task.title}</span>
                      </div>
                      <span className="worked-time">{formatSeconds(seconds)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Weekly chart */}
            <div className="card summary-section">
              <h3>This Week (minutes tracked/day)</h3>
              <div style={{ height: 220, marginTop: 16 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekChartData} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-hover)' }} />
                    <Bar dataKey="mins" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
