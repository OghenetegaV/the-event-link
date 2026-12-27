"use client";
import { useState } from "react";
import { land, park, roads } from "./map-data";

const at = (lat: number, lon: number) => ({ x: ((lon - 18.285) / (18.66 - 18.285)) * 1000, y: ((-33.875 - lat) / (-33.875 + 34.21)) * 1078 });

const places = [
  { id: "constantia", name: "Constantia", kind: "The wedding", ...at(-34.027, 18.424), left: false, text: "The ceremony on Saturday, and Arum House, the closest place to stay. The exact address is on your invitation." },
  { id: "airport", name: "Cape Town International", kind: "The airport", ...at(-33.9696, 18.5972), left: true, text: "About 25 minutes by car from Constantia or the city when traffic is light. Allow an hour on a weekday afternoon." },
  { id: "seapoint", name: "Sea Point", kind: "Stay by the sea", ...at(-33.913, 18.386), left: false, text: "The Promenade Rooms. Flat, busy and walkable, about 35 minutes from the wedding." },
  { id: "gardens", name: "Gardens", kind: "Stay in the city", ...at(-33.932, 18.409), left: false, text: "Kloof Street Lodge. Cafes and galleries below the mountain, about 25 minutes from the wedding." },
  { id: "campsbay", name: "Camps Bay", kind: "Beach", ...at(-33.951, 18.378), left: true, text: "White sand, cold water and the view in the painting on our front page." },
  { id: "lionshead", name: "Lion's Head", kind: "Where he asked", ...at(-33.935, 18.389), left: true, text: "A steep walk with ladders near the top. Go for sunrise, take a torch and check the weather first." },
  { id: "tablemountain", name: "Table Mountain", kind: "Where we met", ...at(-33.957, 18.403), left: false, text: "Check the cable car is running before you set off. We know how that goes." },
];

export function AreaMap() {
  const [chosen, choose] = useState("constantia");
  const place = places.find((p) => p.id === chosen)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
      <div>
        <svg viewBox="120 20 800 620" className="w-full bg-[#c4d8d8]" role="img" aria-label="Map of Cape Town from Sea Point to Constantia and the airport. Every place on it is in the list beside it.">
          <path d={land} fill="#f7efe2" stroke="#8fa9a8" strokeWidth="1.5" />
          <path d={park} fill="#d3dcc4" fillRule="evenodd" />
          <path d={roads} fill="none" stroke="#d9b7a6" strokeWidth="3" strokeLinejoin="round" />
          <g fill="#5b7d7e" fontSize="19" className="hand"><text x="150" y="330">Atlantic Ocean</text><text x="690" y="610">False Bay</text></g>
          {places.map((p) => {
            const on = p.id === chosen;
            return (
              <g key={p.id} onClick={() => choose(p.id)} className="cursor-pointer">
                <circle cx={p.x} cy={p.y} r="24" fill="transparent" />
                <circle cx={p.x} cy={p.y} r={on ? 11 : 7} fill={on ? "#a92b4a" : "#1f3d36"} stroke="#fff" strokeWidth="3" />
                {on && (
                  <text x={p.x + (p.left ? -20 : 20)} y={p.y + 8} textAnchor={p.left ? "end" : "start"} fontSize="25" fontWeight="600" fill="#1f3d36" stroke="#fffdf8" strokeWidth="6" paintOrder="stroke" strokeLinejoin="round">{p.name}</text>
                )}
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-sm text-moss">Map data © <a className="link" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. A guide to where things are, not for navigation.</p>
      </div>
      <div>
        <fieldset>
          <legend className="sr-only">Choose a place on the map</legend>
          <div className="grid border-t border-rule sm:max-lg:grid-cols-2 sm:max-lg:gap-x-8">
            {places.map((p) => (
              <label key={p.id} className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-rule py-1 has-checked:font-semibold">
                <input type="radio" name="place" value={p.id} checked={p.id === chosen} onChange={() => choose(p.id)} className="size-4 accent-bloom" />
                <span className="flex-1">{p.name}</span><span className="text-sm font-normal text-moss">{p.kind}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-5 min-h-24" aria-live="polite">{place.text}</p>
      </div>
    </div>
  );
}
