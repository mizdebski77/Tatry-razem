import Link from "next/link";
import {
    Search,
    Plus,
    ArrowRight,
    Wind,
    Thermometer,
    AlertTriangle,
    Users,
    Mountain,
    MapPin,
    Shield,
    Car,
    ChevronRight,
    Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getWeatherData } from "@/lib/weather";
import { TripCard } from "@/components/trips/TripCard";
import { WeatherStationsWidget } from "@/components/weather/WeatherStationsWidget";

// Tatry-specific Unsplash photos
const HERO_IMG =
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1800&q=85";

const PEAKS = [
    {
        name: "Rysy",
        elevation: "2503 m",
        difficulty: "Ekspert",
        region: "Tatry Wysokie",
        img: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80",
        badge: "bg-red-500",
    },
    {
        name: "Giewont",
        elevation: "1894 m",
        difficulty: "Średni",
        region: "Tatry Zachodnie",
        img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
        badge: "bg-blue-500",
    },
    {
        name: "Kasprowy Wierch",
        elevation: "1987 m",
        difficulty: "Łatwy",
        region: "Tatry Wysokie",
        img: "https://images.unsplash.com/photo-1476611338391-6f395a0dd82e?w=600&q=80",
        badge: "bg-emerald-500",
    },
    {
        name: "Świnica",
        elevation: "2301 m",
        difficulty: "Trudny",
        region: "Tatry Wysokie",
        img: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=600&q=80",
        badge: "bg-orange-500",
    },
    {
        name: "Morskie Oko",
        elevation: "1395 m",
        difficulty: "Łatwy",
        region: "Tatry Wysokie",
        img: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80",
        badge: "bg-emerald-500",
    },
    {
        name: "Orla Perć",
        elevation: "2250 m",
        difficulty: "Ekspert",
        region: "Tatry Wysokie",
        img: "https://images.unsplash.com/photo-1522163182402-834f871fd851?w=600&q=80",
        badge: "bg-red-500",
    },
];

const HOW_IT_WORKS = [
    {
        step: "01",
        title: "Dodaj lub znajdź trasę",
        desc: "Przeglądaj nadchodzące wycieczki filtrując po trudności, tempie i dacie. Albo sam zaplanuj wyjście.",
        icon: Search,
        color: "bg-blue-50 text-blue-600",
    },
    {
        step: "02",
        title: "Dołącz i czekaj na akceptację",
        desc: "Wyślij prośbę dołączenia. Organizator przejrzy Twój profil i zaakceptuje lub odrzuci. Bezpieczeństwo przede wszystkim.",
        icon: Shield,
        color: "bg-forest-50 text-forest-600",
    },
    {
        step: "03",
        title: "Jedź razem, dziel koszty",
        desc: "Masz auto? Zabierz innych i podziel koszt paliwa. Szukasz podwózki? Filtruj wycieczki z dostępnym transportem.",
        icon: Car,
        color: "bg-orange-50 text-orange-600",
    },
];

export default async function HomePage() {
    const [upcomingTrips, weather, stats] = await Promise.all([
        prisma.trip.findMany({
            where: { tripDate: { gte: new Date() } },
            include: {
                organizer: { select: { id: true, name: true, image: true } },
                _count: {
                    select: {
                        participations: { where: { status: "ACCEPTED" } },
                    },
                },
            },
            orderBy: { tripDate: "asc" },
            take: 6,
        }),
        getWeatherData(),
        Promise.all([
            prisma.user.count(),
            prisma.trip.count(),
            prisma.participation.count({ where: { status: "ACCEPTED" } }),
        ]),
    ]);

    const [userCount, tripCount, participantCount] = stats;

    return (
        <div className="bg-[#f5f5f0]">
            {/* ── HERO ── full viewport height */}
            <section className="relative h-screen min-h-[700px] flex items-end bg-slate-800">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url('${HERO_IMG}'), url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80')`,
                    }}
                />
                {/* gradient: dark at bottom, transparent at top so navbar is clear */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                {/* Weather pill — top right */}
                <div className="absolute top-20 right-6 hidden md:flex items-center gap-3 bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-2.5 shadow-lg border border-white/60">
                    <Thermometer size={14} className="text-blue-500" />
                    <span className="font-bold text-gray-900 text-sm">
                        {weather.temperature}°C
                    </span>
                    <div className="w-px h-3.5 bg-gray-200" />
                    <Wind size={14} className="text-gray-400" />
                    <span className="text-gray-600 text-sm font-semibold">
                        {weather.windSpeed} km/h
                    </span>
                    <div className="w-px h-3.5 bg-gray-200" />
                    {weather.avalancheLevel >= 3 ? (
                        <>
                            <AlertTriangle
                                size={13}
                                className="text-orange-500"
                            />
                            <span className="text-orange-600 text-xs font-bold">
                                Uwaga lawiny
                            </span>
                        </>
                    ) : (
                        <span className="text-emerald-600 text-xs font-bold">
                            Bezpiecznie
                        </span>
                    )}
                </div>

                {/* Hero content */}
                <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-20 md:pb-80">
                    <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full px-4 py-1.5 mb-6">
                        <MapPin size={12} className="text-emerald-300" />
                        <span className="text-white/90 text-xs font-bold tracking-widest uppercase">
                            Tatry · Polska
                        </span>
                    </div>

                    <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.9] tracking-tight mb-6">
                        Idź wyżej.
                        <br />
                        <span className="text-emerald-400">Idź razem.</span>
                    </h1>

                    <p className="text-white/70 text-lg md:text-xl max-w-xl mb-10 font-medium leading-relaxed">
                        Platforma dla miłośników Tatr. Znajdź towarzyszy,
                        dobierz tempo, podziel koszty przejazdu.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 mb-12">
                        <Link
                            href="/trips/search"
                            className="group inline-flex items-center justify-center gap-2.5 bg-forest-600 hover:bg-forest-700 text-white font-bold px-8 py-4 rounded-2xl transition-all text-base shadow-lg hover:shadow-xl"
                        >
                            <Search size={18} /> Znajdź trasę
                            <ArrowRight
                                size={15}
                                className="group-hover:translate-x-1 transition-transform"
                            />
                        </Link>
                        <Link
                            href="/trips/new"
                            className="inline-flex items-center justify-center gap-2.5 bg-white/15 hover:bg-white/25 backdrop-blur border border-white/30 text-white font-bold px-8 py-4 rounded-2xl transition-all text-base"
                        >
                            <Plus size={18} /> Zaplanuj wyjście
                        </Link>
                    </div>

                    {/* Stats row */}
                    <div className="flex gap-8">
                        {[
                            { value: userCount, label: "wędrowców" },
                            { value: tripCount, label: "wycieczek" },
                            { value: participantCount, label: "połączeń" },
                        ].map(({ value, label }) => (
                            <div key={label}>
                                <div className="text-2xl font-black text-white">
                                    {value > 0
                                        ? value.toLocaleString("pl-PL")
                                        : "—"}
                                </div>
                                <div className="text-white/50 text-sm font-semibold">
                                    {label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-80 bg-gradient-to-t from-[#f5f5f0] to-transparent" />
            </section>

            {/* ── UPCOMING TRIPS ── */}
            <section className="max-w-6xl mx-auto px-6 py-24">
                <div className="flex items-baseline justify-between mb-6">
                    <div>
                        <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-1">
                            Szukasz towarzyszy?
                        </p>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                            Nadchodzące wycieczki
                        </h2>
                    </div>
                    <Link
                        href="/trips/search"
                        className="text-sm text-forest-600 font-bold hover:text-forest-700 flex items-center gap-1"
                    >
                        Wszystkie <ArrowRight size={13} />
                    </Link>
                </div>

                {upcomingTrips.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcomingTrips.map((trip) => (
                            <TripCard key={trip.id} trip={trip as any} />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white border border-gray-100 rounded-2xl text-center py-20 shadow-sm">
                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Mountain size={28} className="text-gray-300" />
                        </div>
                        <p className="text-gray-400 font-semibold mb-4">
                            Brak zaplanowanych wycieczek
                        </p>
                        <Link href="/trips/new" className="btn-primary">
                            <Plus size={16} /> Zaplanuj pierwszą
                        </Link>
                    </div>
                )}
            </section>

            {/* ── HOW IT WORKS ── */}
            <section className="bg-white border-y border-gray-100">
                <div className="max-w-6xl mx-auto px-6 py-16">
                    <div className="text-center mb-12">
                        <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-2">
                            Jak to działa?
                        </p>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tight">
                            Trzy kroki do wycieczki
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {HOW_IT_WORKS.map(
                            ({ step, title, desc, icon: Icon, color }) => (
                                <div key={step} className="relative">
                                    {/* connector line */}
                                    <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gray-100 -translate-x-8 z-0" />
                                    <div className="relative z-10">
                                        <div
                                            className={`w-16 h-16 rounded-2xl ${color} flex items-center justify-center mb-5 shadow-sm`}
                                        >
                                            <Icon size={28} />
                                        </div>
                                        <div className="text-xs font-black text-gray-300 tracking-widest mb-2">
                                            {step}
                                        </div>
                                        <h3 className="text-xl font-black text-gray-900 tracking-tight mb-3">
                                            {title}
                                        </h3>
                                        <p className="text-gray-500 font-medium leading-relaxed">
                                            {desc}
                                        </p>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </section>

            {/* ── WEATHER STATIONS ── */}
            <section className="max-w-6xl mx-auto px-6 py-24">
                <div className="flex items-baseline justify-between mb-6">
                    <div>
                        <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-1">
                            Warunki na szlakach
                        </p>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                            Pogoda w Tatrach
                        </h2>
                    </div>
                    <Link
                        href="/pogoda"
                        className="text-sm text-forest-600 font-bold hover:text-forest-700 flex items-center gap-1"
                    >
                        Szczegóły <ArrowRight size={13} />
                    </Link>
                </div>
                <WeatherStationsWidget mainWeather={weather} />
            </section>

            {/* ── PEAKS GRID ── */}
            <section className="max-w-6xl mx-auto px-6 py-4 pb-24">
                <div className="flex items-baseline justify-between mb-6">
                    <div>
                        <p className="text-xs font-bold text-forest-600 tracking-widest uppercase mb-1">
                            Popularne szczyty
                        </p>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                            Gdzie chcesz wejść?
                        </h2>
                    </div>
                    <Link
                        href="/trips/search"
                        className="text-sm text-forest-600 font-bold hover:text-forest-700 flex items-center gap-1"
                    >
                        Wszystkie <ArrowRight size={13} />
                    </Link>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    {PEAKS.map((peak) => (
                        <Link
                            key={peak.name}
                            href="/trips/search"
                            className="group relative overflow-hidden rounded-2xl aspect-[3/4] block shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                        >
                            <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                style={{
                                    backgroundImage: `url('${peak.img}')`,
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                            <span
                                className={`absolute top-3 right-3 text-white text-xs font-black px-2.5 py-1 rounded-full ${peak.badge}`}
                            >
                                {peak.difficulty}
                            </span>
                            <div className="absolute bottom-0 left-0 right-0 p-4">
                                <p className="text-white/60 text-xs font-bold uppercase tracking-wide mb-1">
                                    {peak.region}
                                </p>
                                <p className="text-white font-black text-lg tracking-tight">
                                    {peak.name}
                                </p>
                                <p className="text-emerald-400 text-sm font-bold">
                                    {peak.elevation}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}
