'use client'

interface StatsProps {
  todayCount: number
  totalCount: number
}

export default function Stats({ todayCount, totalCount }: StatsProps) {
  return (
    <div className="stats-container">
      <div className="stat-card">
        <div className="stat-value">{todayCount}</div>
        <div className="stat-label">Today</div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{totalCount}</div>
        <div className="stat-label">Total</div>
      </div>
    </div>
  )
}

