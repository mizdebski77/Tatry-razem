import type { WeatherData } from "@/types"

// IMGW free public API - no key required
// Station IDs for Tatra region:
// 250190080 = Kasprowy Wierch (1991m) - primary Tatra station
// 250180040 = Zakopane (857m) - valley station

const KASPROWY_STATION_ID = "250190080"
const ZAKOPANE_STATION_ID = "250180040"

interface IMGWResponse {
  id_stacji: string
  stacja: string
  data_pomiaru: string
  godzina_pomiaru: string
  temperatura: number | null
  predkosc_wiatru: number | null
  kierunek_wiatru: number | null
  wilgotnosc_wzgledna: number | null
  suma_opadu: number | null
  cisnienie: number | null
}

// TOPR avalanche bulletin is manual - we simulate it here.
// In production integrate with: https://lawiny.topr.pl
function getAvalancheLevel(windSpeed: number, tempC: number, snowDepth: number): 1 | 2 | 3 | 4 | 5 {
  if (windSpeed > 80 || snowDepth > 80) return 4
  if (windSpeed > 60 || (tempC > -2 && tempC < 2 && snowDepth > 40)) return 3
  if (windSpeed > 40 || snowDepth > 30) return 2
  return 1
}

function getAvalancheDescription(level: number): string {
  const descriptions: Record<number, string> = {
    1: "Zagrożenie lawinowe jest ogólnie niskie. Niebezpieczne miejsca występują tylko w bardzo stromym terenie.",
    2: "Zagrożenie lawinowe jest umiarkowane. Na stromych stokach możliwe samoistne wywoływanie lawin.",
    3: "Zagrożenie lawinowe jest znaczne. Na wielu stromych stokach możliwe wywoływanie lawin.",
    4: "Zagrożenie lawinowe jest wysokie. Możliwe samoistne zejście licznych lawin.",
    5: "Zagrożenie lawinowe jest bardzo wysokie. Należy unikać wyjść w góry.",
  }
  return descriptions[level] ?? descriptions[1]
}

function getTrailConditions(windSpeed: number, tempC: number): string {
  if (windSpeed > 80) return "Silny wiatr — zalecamy pozostanie w dolinie"
  if (windSpeed > 50) return "Duże porywy wiatru na graniach, zachować ostrożność"
  if (tempC < -15) return "Bardzo niska temperatura — odpowiedni ekwipunek obowiązkowy"
  if (tempC < -5) return "Mróz — możliwe oblodzenie szlaków"
  if (tempC > 0 && tempC < 5) return "Możliwe błoto i mokry śnieg na szlakach"
  return "Warunki na szlakach akceptowalne"
}

export async function getWeatherData(): Promise<WeatherData> {
  try {
    const [kasprowyRes, zakopaneRes] = await Promise.all([
      fetch(`${process.env.IMGW_API_URL ?? "https://danepubliczne.imgw.pl/api/data/synop"}/id/${KASPROWY_STATION_ID}`, {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        next: { revalidate: 1800 },
      } as any),
      fetch(`${process.env.IMGW_API_URL ?? "https://danepubliczne.imgw.pl/api/data/synop"}/id/${ZAKOPANE_STATION_ID}`, {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        next: { revalidate: 1800 },
      } as any),
    ])

    const kasprowy: IMGWResponse = await kasprowyRes.json()
    const zakopane: IMGWResponse = await zakopaneRes.json()

    const temp = kasprowy.temperatura ?? -5
    const wind = kasprowy.predkosc_wiatru ? kasprowy.predkosc_wiatru * 3.6 : 0 // m/s to km/h
    const pressure = kasprowy.cisnienie ?? 860
    const humidity = kasprowy.wilgotnosc_wzgledna ?? 70

    // Rough feels-like (wind chill) calculation
    const feelsLike = temp <= 10 && wind > 4.8
      ? Math.round(13.12 + 0.6215 * temp - 11.37 * Math.pow(wind, 0.16) + 0.3965 * temp * Math.pow(wind, 0.16))
      : temp

    // Estimate snow depth from recent precipitation + temperature
    const precipitation = kasprowy.suma_opadu ?? 0
    const estimatedSnowDepth = temp < 0 ? Math.round(precipitation * 10) : 0

    const avalancheLevel = getAvalancheLevel(wind, temp, estimatedSnowDepth)

    const warnings: string[] = []
    if (wind > 60) warnings.push("Silny wiatr — ryzyko zerwania się z grani")
    if (temp < -15) warnings.push("Ekstremalnie niska temperatura — obowiązkowy ekspedycyjny ekwipunek")
    if (avalancheLevel >= 3) warnings.push("Podwyższone zagrożenie lawinowe — unikaj stromych stoków")
    if (precipitation > 20) warnings.push("Intensywne opady — możliwe utrudnienia na szlakach")

    return {
      stationName: "Kasprowy Wierch (1991 m n.p.m.)",
      temperature: Math.round(temp),
      feelsLike: Math.round(feelsLike),
      windSpeed: Math.round(wind),
      windGust: Math.round(wind * 1.35),
      pressure: Math.round(pressure),
      humidity: Math.round(humidity),
      conditions: temp < 0 ? "Zimno i słonecznie" : "Zmienne",
      avalancheLevel,
      avalancheDescription: getAvalancheDescription(avalancheLevel),
      snowDepthCm: estimatedSnowDepth,
      trailConditions: getTrailConditions(wind, temp),
      updatedAt: `${kasprowy.data_pomiaru} ${kasprowy.godzina_pomiaru}:00`,
      warnings,
    }
  } catch {
    // Fallback mock data if API is unavailable
    return {
      stationName: "Kasprowy Wierch (1991 m n.p.m.)",
      temperature: -3,
      feelsLike: -9,
      windSpeed: 35,
      windGust: 52,
      pressure: 868,
      humidity: 72,
      conditions: "Pochmurno",
      avalancheLevel: 2,
      avalancheDescription: getAvalancheDescription(2),
      snowDepthCm: 25,
      trailConditions: "Duże porywy wiatru na graniach, zachować ostrożność",
      updatedAt: new Date().toLocaleString("pl-PL"),
      warnings: ["Dane pogodowe niedostępne — sprawdź TOPR.pl przed wyjściem"],
    }
  }
}
