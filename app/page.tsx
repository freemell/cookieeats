'use client'

import { useState, useEffect, useCallback } from 'react'
import Clock from '@/components/Clock'
import MealReminder from '@/components/MealReminder'
import Stats from '@/components/Stats'
import Notification from '@/components/Notification'
import Settings from '@/components/Settings'
import MissedMealsAlert from '@/components/MissedMealsAlert'
import MealHistory from '@/components/MealHistory'

interface MealStatus {
  type: 'breakfast' | 'lunch' | 'dinner'
  isActive: boolean
  hasPassed: boolean
  isCompleted: boolean
  timeUntil: string
}

export default function Home() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [mealStatuses, setMealStatuses] = useState<MealStatus[]>([])
  const [completedMeals, setCompletedMeals] = useState<Set<string>>(new Set())
  const [notification, setNotification] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [missedMeals, setMissedMeals] = useState<string[]>([])
  const [mealTimes, setMealTimes] = useState({
    breakfast: { start: 7, end: 10 },
    lunch: { start: 12, end: 14 },
    dinner: { start: 18, end: 21 },
  })

  // Load preferences from localStorage and meals from database
  useEffect(() => {
    const savedSound = localStorage.getItem('soundEnabled')
    const savedNotifications = localStorage.getItem('notificationsEnabled')
    const savedMealTimes = localStorage.getItem('mealTimes')

    if (savedSound !== null) setSoundEnabled(savedSound === 'true')
    if (savedNotifications !== null) setNotificationsEnabled(savedNotifications === 'true')
    if (savedMealTimes) setMealTimes(JSON.parse(savedMealTimes))

    // Load today's meals from database
    loadTodayMeals()
  }, [])

  // Load today's meals from database
  const loadTodayMeals = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const response = await fetch(`/api/meals?date=${today}`)
      const data = await response.json()
      
      if (data.meals) {
        const completed = new Set<string>()
        data.meals.forEach((meal: any) => {
          if (meal.completed) {
            completed.add(`${new Date(meal.date).toDateString()}-${meal.meal_type}`)
          }
        })
        setCompletedMeals(completed)
      }
    } catch (error) {
      console.error('Error loading meals:', error)
    }
  }

  // Check for missed meals - only check when hour changes or meal times change
  useEffect(() => {
    const checkMissedMeals = async () => {
      try {
        const today = new Date().toISOString().split('T')[0]
        const response = await fetch(
          `/api/meals?type=missed&mealTimes=${encodeURIComponent(JSON.stringify(mealTimes))}`
        )
        const data = await response.json()
        setMissedMeals(data.missed || [])
      } catch (error) {
        console.error('Error checking missed meals:', error)
      }
    }

    // Check immediately
    checkMissedMeals()
    
    // Only check every 5 minutes (more reasonable than every second)
    const interval = setInterval(checkMissedMeals, 300000) // Every 5 minutes
    
    return () => clearInterval(interval)
  }, [mealTimes, currentTime.getHours()]) // Only re-run when hour or meal times change

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem('soundEnabled', soundEnabled.toString())
    localStorage.setItem('notificationsEnabled', notificationsEnabled.toString())
    localStorage.setItem('mealTimes', JSON.stringify(mealTimes))
    localStorage.setItem('completedMeals', JSON.stringify(Array.from(completedMeals)))
  }, [soundEnabled, notificationsEnabled, mealTimes, completedMeals])

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Calculate meal statuses
  const calculateMealStatuses = useCallback((now: Date) => {
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()
    const currentTimeMinutes = currentHour * 60 + currentMinute

    const meals: MealStatus[] = [
      {
        type: 'breakfast',
        isActive: currentTimeMinutes >= mealTimes.breakfast.start * 60 && 
                 currentTimeMinutes <= mealTimes.breakfast.end * 60,
        hasPassed: currentTimeMinutes > mealTimes.breakfast.end * 60,
        isCompleted: completedMeals.has(`${now.toDateString()}-breakfast`),
        timeUntil: '',
      },
      {
        type: 'lunch',
        isActive: currentTimeMinutes >= mealTimes.lunch.start * 60 && 
                 currentTimeMinutes <= mealTimes.lunch.end * 60,
        hasPassed: currentTimeMinutes > mealTimes.lunch.end * 60,
        isCompleted: completedMeals.has(`${now.toDateString()}-lunch`),
        timeUntil: '',
      },
      {
        type: 'dinner',
        isActive: currentTimeMinutes >= mealTimes.dinner.start * 60 && 
                 currentTimeMinutes <= mealTimes.dinner.end * 60,
        hasPassed: currentTimeMinutes > mealTimes.dinner.end * 60,
        isCompleted: completedMeals.has(`${now.toDateString()}-dinner`),
        timeUntil: '',
      },
    ]

    // Calculate time until for upcoming meals
    meals.forEach((meal) => {
      if (!meal.isActive && !meal.hasPassed) {
        const startTime = mealTimes[meal.type].start * 60
        const minutesUntil = startTime - currentTimeMinutes
        const hoursUntil = Math.floor(minutesUntil / 60)
        const minsUntil = minutesUntil % 60

        if (hoursUntil > 0) {
          meal.timeUntil = `In ${hoursUntil}h ${minsUntil}m`
        } else {
          meal.timeUntil = `In ${minsUntil}m`
        }
      } else if (meal.isActive) {
        meal.timeUntil = 'Time to eat!'
      } else {
        meal.timeUntil = 'Done'
      }
    })

    return meals
  }, [mealTimes, completedMeals])

  // Update meal statuses
  useEffect(() => {
    const statuses = calculateMealStatuses(currentTime)
    setMealStatuses(statuses)

    // Check for active meals and show notifications
    const activeMeal = statuses.find(s => s.isActive && !s.isCompleted)
    if (activeMeal && notificationsEnabled) {
      const mealNames = {
        breakfast: 'Breakfast',
        lunch: 'Lunch',
        dinner: 'Dinner',
      }
      setNotification(`🍽️ Time for ${mealNames[activeMeal.type]}!`)
      
      // Play sound notification
      if (soundEnabled) {
        playNotificationSound()
      }

      // Request browser notification permission
      if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
        new window.Notification(`Time for ${mealNames[activeMeal.type]}!`, {
          body: 'Don\'t forget to eat, Steph!',
          icon: '/favicon.ico',
        })
      }
    }
  }, [currentTime, calculateMealStatuses, notificationsEnabled, soundEnabled])

  // Request notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission()
    }
  }, [])

  const playNotificationSound = () => {
    if (typeof window === 'undefined') return
    // Create a simple notification sound using Web Audio API
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext
      const audioContext = new AudioContext()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (error) {
      console.log('Audio notification not available')
    }
  }

  const handleMealComplete = async (mealType: 'breakfast' | 'lunch' | 'dinner') => {
    const today = new Date().toISOString().split('T')[0]
    const mealKey = `${new Date(today).toDateString()}-${mealType}`
    
    const isCurrentlyCompleted = completedMeals.has(mealKey)
    const newCompleted = !isCurrentlyCompleted
    
    // Update local state immediately
    setCompletedMeals((prev) => {
      const newSet = new Set(prev)
      if (newCompleted) {
        newSet.add(mealKey)
      } else {
        newSet.delete(mealKey)
      }
      return newSet
    })

    // Save to database
    try {
      await fetch('/api/meals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: today,
          mealType,
          completed: newCompleted,
        }),
      })
      
      // Reload missed meals after saving
      const response = await fetch(
        `/api/meals?type=missed&mealTimes=${encodeURIComponent(JSON.stringify(mealTimes))}`
      )
      const data = await response.json()
      setMissedMeals(data.missed || [])
    } catch (error) {
      console.error('Error saving meal:', error)
    }
  }

  const getTodayMealCount = () => {
    const today = currentTime.toDateString()
    return Array.from(completedMeals).filter(key => key.startsWith(today)).length
  }

  const getTotalMealCount = () => {
    return completedMeals.size
  }

  return (
    <main>
      <div className="background-container">
        <div className="bg-image bg-image-1"></div>
        <div className="bg-image bg-image-2"></div>
      </div>

      <div className="content">
        <div className="top-buttons">
          <button 
            className="settings-button"
            onClick={() => setShowSettings(!showSettings)}
            aria-label="Settings"
          >
            ⚙️
          </button>
          <button 
            className="history-button"
            onClick={() => setShowHistory(!showHistory)}
            aria-label="Meal History"
          >
            📅
          </button>
        </div>

        {showHistory && (
          <MealHistory onClose={() => setShowHistory(false)} />
        )}

        {showSettings && (
          <Settings
            mealTimes={mealTimes}
            setMealTimes={setMealTimes}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            notificationsEnabled={notificationsEnabled}
            setNotificationsEnabled={setNotificationsEnabled}
            onClose={() => setShowSettings(false)}
          />
        )}

        {notification && (
          <Notification 
            message={notification} 
            onClose={() => setNotification(null)}
          />
        )}

        <Clock currentTime={currentTime} />

        <MissedMealsAlert 
          missedMeals={missedMeals} 
          date={new Date().toISOString().split('T')[0]}
        />

        <h1 className="greeting">Hey Cookie</h1>

        <div className="meal-reminders">
          {mealStatuses.map((status) => (
            <MealReminder
              key={status.type}
              mealType={status.type}
              status={status}
              onComplete={() => handleMealComplete(status.type)}
            />
          ))}
        </div>

        <Stats
          todayCount={getTodayMealCount()}
          totalCount={getTotalMealCount()}
        />
      </div>
    </main>
  )
}

