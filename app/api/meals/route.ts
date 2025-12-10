import { NextRequest, NextResponse } from 'next/server'
import { saveMeal, getMealsByDate, getMealsByDateRange, getMissedMeals, getAllDatesWithMissedMeals } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { date, mealType, completed } = body

    if (!date || !mealType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    saveMeal(date, mealType, completed)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error saving meal:', error)
    return NextResponse.json({ error: 'Failed to save meal' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const date = searchParams.get('date')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const type = searchParams.get('type')

    if (date) {
      const meals = getMealsByDate(date)
      return NextResponse.json({ meals })
    }

    if (startDate && endDate) {
      const meals = getMealsByDateRange(startDate, endDate)
      return NextResponse.json({ meals })
    }

    if (type === 'missed') {
      const mealTimesParam = searchParams.get('mealTimes')
      if (!mealTimesParam) {
        return NextResponse.json({ error: 'mealTimes required' }, { status: 400 })
      }
      const mealTimes = JSON.parse(mealTimesParam)
      const currentDate = new Date().toISOString().split('T')[0]
      const missed = getMissedMeals(currentDate, mealTimes)
      return NextResponse.json({ missed })
    }

    if (type === 'all-missed') {
      const mealTimesParam = searchParams.get('mealTimes')
      if (!mealTimesParam) {
        return NextResponse.json({ error: 'mealTimes required' }, { status: 400 })
      }
      const mealTimes = JSON.parse(mealTimesParam)
      const missedDates = getAllDatesWithMissedMeals(mealTimes)
      return NextResponse.json({ missedDates })
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  } catch (error) {
    console.error('Error fetching meals:', error)
    return NextResponse.json({ error: 'Failed to fetch meals' }, { status: 500 })
  }
}

