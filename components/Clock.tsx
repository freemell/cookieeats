'use client'

import { useState, useEffect } from 'react'

interface ClockProps {
  currentTime: Date
}

export default function Clock({ currentTime }: ClockProps) {
  const [mounted, setMounted] = useState(false)
  const [displayTime, setDisplayTime] = useState(currentTime)

  useEffect(() => {
    setMounted(true)
    setDisplayTime(currentTime)
  }, [currentTime])

  // Prevent hydration mismatch by only rendering after mount
  if (!mounted) {
    return (
      <div className="clock-container">
        <div className="current-time">--:--:--</div>
        <div className="current-date">Loading...</div>
      </div>
    )
  }

  const hours = displayTime.getHours().toString().padStart(2, '0')
  const minutes = displayTime.getMinutes().toString().padStart(2, '0')
  const seconds = displayTime.getSeconds().toString().padStart(2, '0')

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }
  const dateString = displayTime.toLocaleDateString('en-US', options)

  return (
    <div className="clock-container">
      <div className="current-time">{hours}:{minutes}:{seconds}</div>
      <div className="current-date">{dateString}</div>
    </div>
  )
}

