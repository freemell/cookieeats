'use client'

import { useEffect } from 'react'

interface NotificationProps {
  message: string
  onClose: () => void
}

export default function Notification({ message, onClose }: NotificationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 5000)

    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="notification-badge" onClick={onClose} role="button" tabIndex={0}>
      {message}
    </div>
  )
}

