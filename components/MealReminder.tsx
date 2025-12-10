'use client'

interface MealReminderProps {
  mealType: 'breakfast' | 'lunch' | 'dinner'
  status: {
    isActive: boolean
    hasPassed: boolean
    isCompleted: boolean
    timeUntil: string
  }
  onComplete: () => void
}

const mealConfig = {
  breakfast: {
    icon: '🍳',
    name: 'Breakfast',
    time: '7:00 AM - 10:00 AM',
  },
  lunch: {
    icon: '🍽️',
    name: 'Lunch',
    time: '12:00 PM - 2:00 PM',
  },
  dinner: {
    icon: '🍴',
    name: 'Dinner',
    time: '6:00 PM - 9:00 PM',
  },
}

export default function MealReminder({ mealType, status, onComplete }: MealReminderProps) {
  const config = mealConfig[mealType]
  
  const getCardClasses = () => {
    let classes = 'meal-card'
    if (status.isCompleted) {
      classes += ' completed'
    } else if (status.isActive) {
      classes += ' active'
    } else if (status.hasPassed) {
      classes += ' passed'
    }
    return classes
  }

  const getStatusText = () => {
    if (status.isCompleted) {
      return '✓ Completed'
    }
    return status.timeUntil
  }

  return (
    <div 
      className={getCardClasses()}
      onClick={onComplete}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onComplete()
        }
      }}
      aria-label={`${config.name} reminder`}
    >
      <div className="meal-icon">{config.icon}</div>
      <div className="meal-info">
        <h2>{config.name}</h2>
        <p className="meal-time">{config.time}</p>
        <p className="meal-status">{getStatusText()}</p>
      </div>
    </div>
  )
}

