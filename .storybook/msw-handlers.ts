import { http, HttpResponse } from "msw";

const POKEMON_FIXTURES: Record<
  string,
  { id: number; name: string; types: string[] }
> = {
  umbreon: { id: 197, name: "umbreon", types: ["dark"] },
  lucario: { id: 448, name: "lucario", types: ["fighting", "steel"] },
  infernape: { id: 392, name: "infernape", types: ["fire", "fighting"] },
  gardevoir: { id: 282, name: "gardevoir", types: ["psychic", "fairy"] },
  metagross: { id: 376, name: "metagross", types: ["steel", "psychic"] },
  greninja: { id: 658, name: "greninja", types: ["water", "dark"] },
};

export const mswHandlers = [
  http.get("https://pokeapi.co/api/v2/pokemon/:name", ({ params }) => {
    const rawName = String(params.name ?? "umbreon").toLowerCase();
    const entry = POKEMON_FIXTURES[rawName] ?? POKEMON_FIXTURES.umbreon;

    return HttpResponse.json({
      id: entry.id,
      name: entry.name,
      sprites: {
        front_default: "/images/About.png",
      },
      types: entry.types.map((typeName) => ({
        type: { name: typeName },
      })),
    });
  }),
];
