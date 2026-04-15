# Tatry Razem 🏔️

Platforma społecznościowa dla miłośników Tatr. Znajdź towarzyszy na górskie wycieczki, dziel się transportem i komunikuj się bezpiecznie w grupach.

## Stack technologiczny

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Lucide React
- **Auth**: NextAuth.js (Google OAuth)
- **Backend**: Next.js API Routes
- **ORM**: Prisma
- **Baza danych**: PostgreSQL (Docker)
- **State**: TanStack Query v5

---

## Szybki start

### 1. Sklonuj i zainstaluj zależności

```bash
git clone <repo>
cd tatry-razem
npm install
```

### 2. Skonfiguruj zmienne środowiskowe

```bash
cp .env.example .env.local
```

Uzupełnij `.env.local`:

```env
DATABASE_URL="postgresql://tatry:tatry_secret@localhost:5432/tatry_razem"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"  # openssl rand -base64 32
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

#### Konfiguracja Google OAuth
1. Wejdź na [console.cloud.google.com](https://console.cloud.google.com)
2. Utwórz nowy projekt
3. Włącz Google+ API
4. Utwórz OAuth 2.0 credentials
5. Dodaj Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

### 3. Uruchom bazę danych

```bash
docker-compose up -d postgres
```

### 4. Zainicjalizuj bazę danych

```bash
npm run db:generate    # generuje Prisma client
npm run db:migrate     # uruchamia migracje
npm run db:seed        # dodaje szczyty tatrzańskie
```

### 5. Uruchom aplikację

```bash
npm run dev
```

Otwórz [http://localhost:3000](http://localhost:3000)

---

## Struktura projektu

```
tatry-razem/
├── app/
│   ├── (auth)/login/          # Strona logowania
│   ├── (dashboard)/
│   │   ├── dashboard/         # Panel użytkownika
│   │   └── profile/           # Profil + osiągnięcia
│   ├── trips/
│   │   ├── [id]/              # Szczegóły wycieczki
│   │   │   └── chat/          # Czat grupowy (tylko zaakceptowani)
│   │   ├── new/               # Dodaj trasę
│   │   └── search/            # Szukaj + filtry
│   ├── pogoda/                # Warunki TOPR/IMGW
│   └── api/                   # Route handlers
├── components/
│   ├── chat/GroupChat.tsx     # Czat z polling
│   ├── layout/                # Navbar, Providers
│   ├── profile/               # AchievementChecklist
│   ├── trips/                 # TripCard, TripForm, TripFilters, TripDetailView
│   └── weather/               # WeatherWidget, AvalancheAlert
├── hooks/useTrips.ts          # TanStack Query hooks
├── lib/
│   ├── auth.ts                # NextAuth config
│   ├── prisma.ts              # Prisma singleton
│   ├── utils.ts               # Helpers
│   └── weather.ts             # IMGW API integration
├── prisma/
│   ├── schema.prisma          # Schema bazy danych
│   └── seed.ts                # 15 szczytów tatrzańskich
└── types/index.ts             # Typy TypeScript
```

---

## Kluczowe funkcjonalności

### System akceptacji do czatu
Dostęp do czatu grupowego jest trójwarstwowy:
1. **Middleware** — blokuje niezalogowanych przed załadowaniem strony
2. **Server Component** — sprawdza status uczestnictwa przed renderowaniem
3. **API Route** — re-weryfikuje każde żądanie wiadomości

```
User klika "Dołącz" → status: PENDING
Organizator klika "Akceptuj" → status: ACCEPTED → dostęp do czatu
```

### Filtrowanie wycieczek
URL-based filtering w `/trips/search` — pełne SEO, działa bez JS:
- Trudność (1-4)
- Tempo (1-4)
- Transport (auto)
- Zakres dat

### Warunki pogodowe
Dane z publicznego API IMGW (stacja Kasprowy Wierch 1991 m).
Rewalidacja co 30 minut przez Next.js ISR.

---

## Skala trudności

| Poziom | Nazwa | Opis |
|--------|-------|------|
| 1 | Łatwy | Oznakowane szlaki, niskie przewyższenia |
| 2 | Średni | Wymagające podejścia, możliwe strome odcinki |
| 3 | Trudny | Łańcuchy, klamry, ekspozycja |
| 4 | Ekspert | Orla Perć i podobne |

## Skala tempa

| Poziom | Nazwa | Opis |
|--------|-------|------|
| 1 | Spacerowy 🌸 | Dużo przerw, zdjęcia |
| 2 | Standardowy 🗺️ | Czasy z mapy |
| 3 | Szybki ⚡ | Mało przerw |
| 4 | Sportowy 🏃 | Trail running style |

---

## Deploy (produkcja)

```bash
# Pełny stack z Dockerem
docker-compose up -d

# Ręczna migracja w produkcji
docker exec <app-container> npx prisma migrate deploy
```

Pamiętaj o ustawieniu `NEXTAUTH_URL` na produkcyjną domenę i zaktualizowaniu Authorized redirect URI w Google Console.

---

## Przyszłe funkcjonalności

- [ ] WebSocket / Pusher dla real-time czatu
- [ ] Powiadomienia email (Resend/Nodemailer)
- [ ] Integracja GPX — upload i wizualizacja trasy
- [ ] Mapa wycieczek (Leaflet + OpenStreetMap)
- [ ] System ocen i opinii o organizatorach
- [ ] PWA z offline support
