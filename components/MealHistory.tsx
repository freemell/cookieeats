'use client'

import { useState, useEffect } from 'react'

interface MealHistoryProps {
  onClose: () => void
}

interface MissedDate {
  date: string
  missed: string[]
}

const mealNames = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
}

export default function MealHistory({ onClose }: MealHistoryProps) {
  const [missedDates, setMissedDates] = useState<MissedDate[]>([])
  const [loading, setLoading] = useState(true)
  const [mealTimes, setMealTimes] = useState({
    breakfast: { start: 7, end: 10 },
    lunch: { start: 12, end: 14 },
    dinner: { start: 18, end: 21 },
  })

  useEffect(() => {
    // Load meal times from localStorage
    const savedMealTimes = localStorage.getItem('mealTimes')
    if (savedMealTimes) {
      setMealTimes(JSON.parse(savedMealTimes))
    }
  }, [])

  useEffect(() => {
    fetchMissedMeals()
  }, [mealTimes])

  const fetchMissedMeals = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `/api/meals?type=all-missed&mealTimes=${encodeURIComponent(JSON.stringify(mealTimes))}`
      )
      const data = await response.json()
      // Filter to only show dates from today onwards
      const today = new Date().toISOString().split('T')[0]
      const filtered = (data.missedDates || []).filter((item: { date: string }) => item.date >= today)
      setMissedDates(filtered)
    } catch (error) {
      console.error('Error fetching missed meals:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(5px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '20px',
          padding: '30px',
          maxWidth: '600px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.8rem', color: '#333' }}>Meal History</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#666',
            }}
            aria-label="Close history"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>Loading...</div>
        ) : missedDates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <div style={{ fontSize: '3rem', marginBottom: '10px' }}>✅</div>
            <div>No missed meals found! Great job, Steph!</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {missedDates.map(({ date, missed }) => (
              <div
                key={date}
                style={{
                  background: 'rgba(255, 87, 34, 0.1)',
                  border: '1px solid rgba(255, 87, 34, 0.3)',
                  borderRadius: '12px',
                  padding: '15px',
                }}
              >
                <div style={{ fontWeight: '600', color: '#333', marginBottom: '8px' }}>
                  {formatDate(date)}
                </div>
                <div style={{ color: '#666', fontSize: '0.9rem' }}>
                  Missed: {missed.map(m => mealNames[m as keyof typeof mealNames]).join(', ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

