import type { SVGProps } from "react";
const paths = {
  home: "M3 10L12 3l9 7v10H3z M9 20v-7h6v7",
  calendar: "M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4",
  compass: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M16 8l-2 6-6 2 2-6z",
  events: "M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",
  users:
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M2 21v-3c0-5 14-5 14 0v3 M17 3a4 4 0 0 1 0 8 M18 14c3 1 4 2 4 5v2",
  user: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10 M3 22v-3c0-7 18-7 18 0v3",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  bell: "M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z M10 20h4",
  moon: "M20 15A9 9 0 1 1 9 4a8 8 0 0 0 11 11z",
  sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 1v3 M12 20v3 M1 12h3 M20 12h3 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2",
  menu: "M3 6h18 M3 12h18 M3 18h18",
  close: "M5 5l14 14 M19 5L5 19",
  search: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M15 15l6 6",
  check: "M4 12l5 5L20 6",
  arrow: "M4 12h16 M14 6l6 6-6 6",
  back: "M20 12H4 M10 6l-6 6 6 6",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0 M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  food: "M4 3v6c0 4 6 4 6 0V3 M7 3v18 M19 3c-4 2-5 5-5 9h5 M19 3v18",
  sport: "M3 10h4l2-5 4 14 2-9h6 M3 10v4 M21 10v4",
  music: "M9 18V5l12-3v13 M9 18a3 3 0 1 1-3-3h3 M21 15a3 3 0 1 1-3-3h3",
  wellness: "M12 21C2 16 2 7 7 5c3 0 5 4 5 4s2-4 5-4c5 2 5 11-5 16z",
  culture: "M3 9l9-6 9 6z M5 11v8 M10 11v8 M14 11v8 M19 11v8 M2 21h20",
  travel: "M3 12l18-9-7 18-3-8z",
  sparkle: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z",
  clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6v6l4 2",
  plus: "M12 5v14 M5 12h14",
  logout: "M11 3H4v18h7 M9 12h12 M17 8l4 4-4 4",
  running:
    "M15 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M5 12l4-3 4 2 3 4h5 M12 11l-3 6-5 4 M13 15l5 6",
  racket:
    "M8 16L3 21 M8 16C2 10 10 2 16 3c6 1 6 8 1 12-3 3-6 4-9 1z M8 9l7 7 M11 6l7 7 M7 13l9-8",
} as const;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function eventIcon(category: string, title = ""): IconName {
  if (category === "Deporte") {
    if (/running|correr|carrera/i.test(title)) return "running";
    if (/p[aá]del|tenis/i.test(title)) return "racket";
    return "sport";
  }
  return (
    (
      {
        Comida: "food",
        Música: "music",
        Bienestar: "wellness",
        Cultura: "culture",
        Viajes: "travel",
      } as Record<string, IconName>
    )[category] ?? "sparkle"
  );
}
