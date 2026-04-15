import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const achievements = [
  { name: "Rysy", slug: "rysy", elevationM: 2503, difficulty: "hard", region: "Tatry Wysokie", description: "Najwyższy szczyt Polski", iconEmoji: "🏔️" },
  { name: "Świnica", slug: "swinica", elevationM: 2301, difficulty: "hard", region: "Tatry Wysokie", description: "Piękna panorama na Dolinę Gąsienicową", iconEmoji: "⛰️" },
  { name: "Kasprowy Wierch", slug: "kasprowy-wierch", elevationM: 1987, difficulty: "easy", region: "Tatry Wysokie", description: "Klasyk z kolejką lub piechotą", iconEmoji: "🚡" },
  { name: "Giewont", slug: "giewont", elevationM: 1894, difficulty: "moderate", region: "Tatry Zachodnie", description: "Śpiący Rycerz z krzyżem na szczycie", iconEmoji: "✝️" },
  { name: "Kościelec", slug: "koscielec", elevationM: 2155, difficulty: "hard", region: "Tatry Wysokie", description: "Stromy szczyt nad Czarnym Stawem", iconEmoji: "🗻" },
  { name: "Szpiglasowy Wierch", slug: "szpiglasowy-wierch", elevationM: 2172, difficulty: "hard", region: "Tatry Wysokie", description: "Widok na Morskie Oko", iconEmoji: "👁️" },
  { name: "Zawrat", slug: "zawrat", elevationM: 2159, difficulty: "hard", region: "Tatry Wysokie", description: "Przełęcz z łańcuchami", iconEmoji: "⛓️" },
  { name: "Orla Perć", slug: "orla-perc", elevationM: 2250, difficulty: "expert", region: "Tatry Wysokie", description: "Najtrudniejszy znakowany szlak w Polsce", iconEmoji: "🦅" },
  { name: "Morskie Oko", slug: "morskie-oko", elevationM: 1395, difficulty: "easy", region: "Tatry Wysokie", description: "Największe jezioro w Tatrach", iconEmoji: "🏞️" },
  { name: "Dolina Pięciu Stawów", slug: "dolina-pieciu-stawow", elevationM: 1670, difficulty: "moderate", region: "Tatry Wysokie", description: "Bajkowa dolina z pięcioma stawami", iconEmoji: "🌊" },
  { name: "Czerwone Wierchy", slug: "czerwone-wierchy", elevationM: 2122, difficulty: "moderate", region: "Tatry Zachodnie", description: "Grań ze spektakularnymi widokami", iconEmoji: "🔴" },
  { name: "Kopa Kondracka", slug: "kopa-kondracka", elevationM: 2005, difficulty: "moderate", region: "Tatry Zachodnie", description: "Pierwszy dwutysięcznik wielu turystów", iconEmoji: "🎯" },
  { name: "Mięguszowieckie Szczyty", slug: "mieguszowieckie", elevationM: 2438, difficulty: "expert", region: "Tatry Wysokie", description: "Wymagające szczyty nad Morskim Okiem", iconEmoji: "💎" },
  { name: "Wołowiec", slug: "wolowiec", elevationM: 2064, difficulty: "moderate", region: "Tatry Zachodnie", description: "Graniczny szczyt z widokiem na Słowację", iconEmoji: "🌍" },
  { name: "Starorobociański Wierch", slug: "starorobocianski", elevationM: 2176, difficulty: "hard", region: "Tatry Zachodnie", description: "Najwyższy szczyt Tatr Zachodnich", iconEmoji: "👑" },
]

async function main() {
  console.log("Seeding achievements...")
  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { slug: achievement.slug },
      update: {},
      create: achievement,
    })
  }
  console.log(`Seeded ${achievements.length} achievements.`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
