import fs from 'fs'
import path from 'path'

const dataDir = path.join(process.cwd(), 'data')
const mealsFile = path.join(dataDir, 'meals.json')

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// Initialize meals file if it doesn't exist
if (!fs.existsSync(mealsFile)) {
  fs.writeFileSync(mealsFile, JSON.stringify([]), 'utf-8')
}

export interface MealRecord {
  id: string
  date: string
  meal_type: 'breakfast' | 'lunch' | 'dinner'
  completed: boolean
  completed_at: string | null
  created_at: string
}

function readMeals(): MealRecord[] {
  try {
    const data = fs.readFileSync(mealsFile, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

function writeMeals(meals: MealRecord[]) {
  fs.writeFileSync(mealsFile, JSON.stringify(meals, null, 2), 'utf-8')
}

export function saveMeal(date: string, mealType: 'breakfast' | 'lunch' | 'dinner', completed: boolean) {
  const today = new Date().toISOString().split('T')[0]
  
  // Only allow saving meals from today onwards
  if (date < today) {
    throw new Error('Cannot save meals for past dates. Database starts from today.')
  }
  
  const meals = readMeals()
  const mealKey = `${date}-${mealType}`
  
  // Find existing meal
  const existingIndex = meals.findIndex(m => `${m.date}-${m.meal_type}` === mealKey)
  
  if (existingIndex >= 0) {
    // Update existing meal
    meals[existingIndex].completed = completed
    meals[existingIndex].completed_at = completed ? new Date().toISOString() : null
  } else {
    // Create new meal record
    const newMeal: MealRecord = {
      id: mealKey,
      date,
      meal_type: mealType,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
      created_at: new Date().toISOString(),
    }
    meals.push(newMeal)
  }
  
  writeMeals(meals)
}

export function getMealsByDate(date: string): MealRecord[] {
  const meals = readMeals()
  return meals.filter(m => m.date === date).sort((a, b) => {
    const order = ['breakfast', 'lunch', 'dinner']
    return order.indexOf(a.meal_type) - order.indexOf(b.meal_type)
  })
}

export function getMealsByDateRange(startDate: string, endDate: string): MealRecord[] {
  const meals = readMeals()
  return meals.filter(m => m.date >= startDate && m.date <= endDate)
    .sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date) // Newest first
      }
      const order = ['breakfast', 'lunch', 'dinner']
      return order.indexOf(a.meal_type) - order.indexOf(b.meal_type)
    })
}

export function getMissedMeals(date: string, mealTimes: {
  breakfast: { start: number; end: number }
  lunch: { start: number; end: number }
  dinner: { start: number; end: number }
}): string[] {
  const meals = getMealsByDate(date)
  const now = new Date()
  const currentHour = now.getHours()
  const missed: string[] = []

  // Check breakfast
  if (currentHour > mealTimes.breakfast.end) {
    const breakfast = meals.find(m => m.meal_type === 'breakfast')
    if (!breakfast || !breakfast.completed) {
      missed.push('breakfast')
    }
  }

  // Check lunch
  if (currentHour > mealTimes.lunch.end) {
    const lunch = meals.find(m => m.meal_type === 'lunch')
    if (!lunch || !lunch.completed) {
      missed.push('lunch')
    }
  }

  // Check dinner
  if (currentHour > mealTimes.dinner.end) {
    const dinner = meals.find(m => m.meal_type === 'dinner')
    if (!dinner || !dinner.completed) {
      missed.push('dinner')
    }
  }

  return missed
}

export function getAllDatesWithMissedMeals(mealTimes: {
  breakfast: { start: number; end: number }
  lunch: { start: number; end: number }
  dinner: { start: number; end: number }
}): { date: string; missed: string[] }[] {
  const today = new Date().toISOString().split('T')[0]
  
  // Only check from today onwards - get all dates from today forward (next 30 days)
  const dates: string[] = []
  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() + i)
    dates.push(date.toISOString().split('T')[0])
  }

  const result: { date: string; missed: string[] }[] = []

  for (const date of dates) {
    const meals = getMealsByDate(date)
    const isToday = date === today
    const currentHour = isToday ? new Date().getHours() : 0
    
    // Only check missed meals for today (future dates haven't happened yet)
    if (isToday) {
      const missed: string[] = []

      // Check breakfast
      if (currentHour > mealTimes.breakfast.end) {
        const breakfast = meals.find(m => m.meal_type === 'breakfast')
        if (!breakfast || !breakfast.completed) {
          missed.push('breakfast')
        }
      }

      // Check lunch
      if (currentHour > mealTimes.lunch.end) {
        const lunch = meals.find(m => m.meal_type === 'lunch')
        if (!lunch || !lunch.completed) {
          missed.push('lunch')
        }
      }

      // Check dinner
      if (currentHour > mealTimes.dinner.end) {
        const dinner = meals.find(m => m.meal_type === 'dinner')
        if (!dinner || !dinner.completed) {
          missed.push('dinner')
        }
      }

      if (missed.length > 0) {
        result.push({ date, missed })
      }
    }
    // Future dates are not checked for missed meals (they haven't happened yet)
  }

  return result
}
