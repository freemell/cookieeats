'use client'

interface MealTimes {
  breakfast: { start: number; end: number }
  lunch: { start: number; end: number }
  dinner: { start: number; end: number }
}

interface SettingsProps {
  mealTimes: MealTimes
  setMealTimes: (times: MealTimes) => void
  soundEnabled: boolean
  setSoundEnabled: (enabled: boolean) => void
  notificationsEnabled: boolean
  setNotificationsEnabled: (enabled: boolean) => void
  onClose: () => void
}

export default function Settings({
  mealTimes,
  setMealTimes,
  soundEnabled,
  setSoundEnabled,
  notificationsEnabled,
  setNotificationsEnabled,
  onClose,
}: SettingsProps) {
  const updateMealTime = (
    meal: 'breakfast' | 'lunch' | 'dinner',
    field: 'start' | 'end',
    value: number
  ) => {
    setMealTimes({
      ...mealTimes,
      [meal]: {
        ...mealTimes[meal],
        [field]: value,
      },
    })
  }

  const formatTime = (hour: number) => {
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
    return `${displayHour}:00 ${period}`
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
          maxWidth: '500px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.8rem', color: '#333' }}>Settings</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#666',
            }}
            aria-label="Close settings"
          >
            ✕
          </button>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '15px', color: '#333' }}>Meal Times</h3>
          
          {(['breakfast', 'lunch', 'dinner'] as const).map((meal) => (
            <div key={meal} style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#555', textTransform: 'capitalize' }}>
                {meal}
              </label>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.9rem', color: '#666', display: 'block', marginBottom: '5px' }}>Start</label>
                  <input
                    type="range"
                    min="0"
                    max="23"
                    value={mealTimes[meal].start}
                    onChange={(e) => updateMealTime(meal, 'start', parseInt(e.target.value))}
                    style={{ width: '100%' }}
                  />
                  <div style={{ textAlign: 'center', marginTop: '5px', fontSize: '0.9rem', color: '#333' }}>
                    {formatTime(mealTimes[meal].start)}
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.9rem', color: '#666', display: 'block', marginBottom: '5px' }}>End</label>
                  <input
                    type="range"
                    min="0"
                    max="23"
                    value={mealTimes[meal].end}
                    onChange={(e) => updateMealTime(meal, 'end', parseInt(e.target.value))}
                    style={{ width: '100%' }}
                  />
                  <div style={{ textAlign: 'center', marginTop: '5px', fontSize: '0.9rem', color: '#333' }}>
                    {formatTime(mealTimes[meal].end)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '15px', color: '#333' }}>Notifications</h3>
          
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px', cursor: 'pointer' }}>
            <span style={{ color: '#555' }}>Sound Alerts</span>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
            <span style={{ color: '#555' }}>Browser Notifications</span>
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
          </label>
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '12px',
            background: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: 'pointer',
            marginTop: '20px',
          }}
        >
          Save & Close
        </button>
      </div>
    </div>
  )
}

