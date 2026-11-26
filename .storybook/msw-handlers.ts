import { http, HttpResponse } from "msw";

const POKEMON_FIXTURES: Record<
  string,
  { id: number; name: string; types: string[]; height: number; weight: number; stats: number[] }
> = {
  umbreon: { id: 197, name: "umbreon", types: ["dark"], height: 10, weight: 270, stats: [95, 65, 110, 65] },
  lucario: { id: 448, name: "lucario", types: ["fighting", "steel"], height: 12, weight: 540, stats: [70, 110, 70, 90] },
  infernape: { id: 392, name: "infernape", types: ["fire", "fighting"], height: 12, weight: 550, stats: [76, 104, 71, 108] },
  gardevoir: { id: 282, name: "gardevoir", types: ["psychic", "fairy"], height: 16, weight: 484, stats: [68, 65, 65, 80] },
  metagross: { id: 376, name: "metagross", types: ["steel", "psychic"], height: 16, weight: 5500, stats: [80, 135, 130, 70] },
  greninja: { id: 658, name: "greninja", types: ["water", "dark"], height: 15, weight: 400, stats: [72, 95, 67, 122] },
};

export const mswHandlers = [
  http.get("https://pokeapi.co/api/v2/pokemon/:name", ({ params }) => {
    const rawName = String(params.name ?? "umbreon").toLowerCase();
    const entry = POKEMON_FIXTURES[rawName] ?? POKEMON_FIXTURES.umbreon;
    const statNames = ["hp", "attack", "defense", "speed"];

    return HttpResponse.json({
      id: entry.id,
      name: entry.name,
      height: entry.height,
      weight: entry.weight,
      sprites: {
        front_default: "/images/About.png",
        front_shiny: "/images/About.png",
      },
      types: entry.types.map((typeName) => ({
        type: { name: typeName },
      })),
      stats: entry.stats.map((base_stat, i) => ({
        base_stat,
        stat: { name: statNames[i] },
      })),
    });
  }),
];
