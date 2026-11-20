// Static imports let Vite fingerprint the bundled images.
import food0 from "../assets/event-illustrations/food-0.webp";
import food1 from "../assets/event-illustrations/food-1.webp";
import food2 from "../assets/event-illustrations/food-2.webp";
import sport0 from "../assets/event-illustrations/sport-0.webp";
import sport1 from "../assets/event-illustrations/sport-1.webp";
import sport2 from "../assets/event-illustrations/sport-2.webp";
import music0 from "../assets/event-illustrations/music-0.webp";
import music1 from "../assets/event-illustrations/music-1.webp";
import music2 from "../assets/event-illustrations/music-2.webp";
import wellness0 from "../assets/event-illustrations/wellness-0.webp";
import wellness1 from "../assets/event-illustrations/wellness-1.webp";
import wellness2 from "../assets/event-illustrations/wellness-2.webp";
import culture0 from "../assets/event-illustrations/culture-0.webp";
import culture1 from "../assets/event-illustrations/culture-1.webp";
import culture2 from "../assets/event-illustrations/culture-2.webp";
import travel0 from "../assets/event-illustrations/travel-0.webp";
import travel1 from "../assets/event-illustrations/travel-1.webp";
import travel2 from "../assets/event-illustrations/travel-2.webp";
import other0 from "../assets/event-illustrations/other-0.webp";
import other1 from "../assets/event-illustrations/other-1.webp";
import other2 from "../assets/event-illustrations/other-2.webp";

type Illustration = { src: string; label: string };
const catalog: Record<string, readonly Illustration[]> = {
  Comida: [
    { src: food0, label: "Pasta" },
    { src: food1, label: "Café y croissant" },
    { src: food2, label: "Hamburguesa y patatas" },
  ],
  Deporte: [
    { src: sport0, label: "Running" },
    { src: sport1, label: "Tenis" },
    { src: sport2, label: "Pádel y zapatilla" },
  ],
  Música: [
    { src: music0, label: "Altavoz y auriculares" },
    { src: music1, label: "Guitarra" },
    { src: music2, label: "Auriculares y notas" },
  ],
  Bienestar: [
    { src: wellness0, label: "Yoga" },
    { src: wellness1, label: "Spa y esterilla" },
    { src: wellness2, label: "Loto y vela" },
  ],
  Cultura: [
    { src: culture0, label: "Museo" },
    { src: culture1, label: "Cine, lectura y arte" },
    { src: culture2, label: "Libro y entrada cultural" },
  ],
  Viajes: [
    { src: travel0, label: "Maleta, avión y mapa" },
    { src: travel1, label: "Montaña" },
    { src: travel2, label: "Avión y maleta" },
  ],
  Otros: [
    { src: other0, label: "Tarta" },
    { src: other1, label: "Globos y celebración" },
    { src: other2, label: "Regalo y confeti" },
  ],
};
export function illustrationsFor(category: string) {
  return Object.prototype.hasOwnProperty.call(catalog, category)
    ? catalog[category]
    : catalog.Otros;
}
// Legacy events and new events without an explicit choice use a suitable default.
export function defaultIllustration(category: string, title = ""): number {
  const text = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (category === "Deporte" && /padel/.test(text)) return 2;
  if (category === "Deporte" && /tenis/.test(text)) return 1;
  if (category === "Comida" && /brunch|tapas|cafe|croissant/.test(text))
    return 1;
  if (category === "Comida" && /hamburguesa|burger/.test(text)) return 2;
  if (category === "Cultura" && /cine|teatro/.test(text)) return 1;
  if (category === "Cultura" && /libro|lectura/.test(text)) return 2;
  if (category === "Música" && /guitarra/.test(text)) return 1;
  if (category === "Música" && /auricular/.test(text)) return 2;
  if (category === "Viajes" && /montana|senderismo/.test(text)) return 1;
  if (category === "Viajes" && /avion|vuelo|playa/.test(text)) return 2;
  if (category === "Bienestar" && /spa/.test(text)) return 1;
  if (category === "Bienestar" && /meditacion/.test(text)) return 2;
  if (category === "Otros" && /globo/.test(text)) return 1;
  if (category === "Otros" && /regalo/.test(text)) return 2;
  return 0;
}
export function eventIllustration(
  category: string,
  title: string,
  index?: number | null,
) {
  if (index === -1) return undefined;
  const options = illustrationsFor(category);
  return options[index ?? defaultIllustration(category, title)] ?? options[0];
}
