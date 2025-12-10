'use client'

interface MissedMealsAlertProps {
  missedMeals: string[]
  date: string
}

const mealNames = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
}

export default function MissedMealsAlert({ missedMeals, date }: MissedMealsAlertProps) {
  if (missedMeals.length === 0) return null

  const isToday = date === new Date().toISOString().split('T')[0]
  const mealList = missedMeals.map(m => mealNames[m as keyof typeof mealNames]).join(', ')

  return (
    <div className="missed-meals-alert">
      <div className="missed-meals-icon">⚠️</div>
      <div className="missed-meals-content">
        <div className="missed-meals-title">
          {isToday ? 'Missed Meals Today' : `Missed Meals on ${new Date(date).toLocaleDateString()}`}
        </div>
        <div className="missed-meals-list">{mealList}</div>
      </div>
    </div>
  )
}

