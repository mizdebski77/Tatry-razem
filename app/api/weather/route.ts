import { NextResponse } from "next/server"
import { getWeatherData } from "@/lib/weather"

export const revalidate = 1800 // 30 minutes

export async function GET() {
  const data = await getWeatherData()
  return NextResponse.json(data)
}
