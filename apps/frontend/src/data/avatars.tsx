import astro from "../assets/avatars/astro.png";
import fox from "../assets/avatars/fox.png";
import husky from "../assets/avatars/husky.png";
import frog from "../assets/avatars/frog.png";
import robot from "../assets/avatars/robot.png";
import penguin from "../assets/avatars/penguin.png";
import cat from "../assets/avatars/cat.png";
import dino from "../assets/avatars/dino.png";
import ghost from "../assets/avatars/ghost.png";
import plant from "../assets/avatars/plant.png";
import mountain from "../assets/avatars/mountain.png";
import gamepad from "../assets/avatars/gamepad.png";
import planet from "../assets/avatars/planet.png";
import sushi from "../assets/avatars/sushi.png";
import cup from "../assets/avatars/cup.png";
import bulb from "../assets/avatars/bulb.png";
import alien from "../assets/avatars/alien.png";
import star from "../assets/avatars/star.png";

export const avatarBases = [
  { id: "astro", label: "Gato astronauta", group: "Espacio", src: astro },
  { id: "fox", label: "Zorro", group: "Animales", src: fox },
  { id: "husky", label: "Husky", group: "Animales", src: husky },
  { id: "frog", label: "Rana", group: "Animales", src: frog },
  { id: "robot", label: "Robot", group: "Gaming", src: robot },
  { id: "penguin", label: "Pingüino", group: "Animales", src: penguin },
  { id: "cat", label: "Gato", group: "Animales", src: cat },
  { id: "dino", label: "Dinosaurio", group: "Animales", src: dino },
  { id: "ghost", label: "Fantasma", group: "Otros", src: ghost },
  { id: "plant", label: "Planta", group: "Naturaleza", src: plant },
  { id: "mountain", label: "Montaña", group: "Naturaleza", src: mountain },
  { id: "gamepad", label: "Mando", group: "Gaming", src: gamepad },
  { id: "planet", label: "Planeta", group: "Espacio", src: planet },
  { id: "sushi", label: "Sushi", group: "Otros", src: sushi },
  { id: "cup", label: "Café", group: "Otros", src: cup },
  { id: "bulb", label: "Bombilla", group: "Otros", src: bulb },
  { id: "alien", label: "Alien pixel", group: "Gaming", src: alien },
  { id: "star", label: "Estrella", group: "Espacio", src: star },
] as const;

export const avatarFrames = [
  "none",
  "#8B5CF6",
  "#38BDF8",
  "#34D399",
  "#FB923C",
  "#EC4899",
  "#2DD4BF",
  "#FACC15",
  "#FB7185",
  "#23314c",
] as const;

export const avatarBadges = [
  "Sin insignia",
  "Estrella",
  "Rayo",
  "Música",
  "Gaming",
  "Luna",
  "Corazón",
] as const;

export type AvatarConfig = { base: number; frame: string; badge: number };

export function preset(base: number): AvatarConfig {
  return { base, frame: "none", badge: 0 };
}

const badgePaths = [
  "",
  "M0 -13 4 -4 14 -4 6 3 9 13 0 7 -9 13 -6 3 -14 -4 -4 -4Z",
  "M3 -14 -10 2 -1 2 -4 14 11 -4 2 -4Z",
  "M-4 7V-10L10 -13V4M-4 7a5 4 0 1 1-5-4h5M10 4a5 4 0 1 1-5-4h5",
  "M-8 -8H8q6 0 7 7l-2 7q-2 5-7 0l-3-3h-6l-3 3q-5 5-7 0l-2-7q1-7 7-7Z M-9 -4v6m-3-3h6m12-2h.1m5 4h.1",
  "M5 -13A14 14 0 1 0 13 8 12 12 0 0 1 5 -13Z",
  "M0 12Q-20 0-11-8Q-5-14 0-5Q5-14 11-8Q20 0 0 12Z",
];

export function avatarMarkup(
  a: AvatarConfig,
  src = avatarBases[a.base]?.src ?? avatarBases[0].src,
) {
  const framed = a.frame !== "none";
  const inset = framed ? 11 : 0;
  const size = 184 - 2 * inset;
  return `${
    framed ? `<circle cx="92" cy="92" r="92" fill="${a.frame}"/>` : ""
  }<image href="${src}" x="${inset}" y="${inset}" width="${size}" height="${size}"/>${
    a.badge
      ? `<g transform="translate(144 144)"><circle r="25" fill="#fff9ef" stroke="#272047" stroke-width="3"/><path d="${
          badgePaths[a.badge] ?? ""
        }" fill="#facc15" stroke="#272047" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></g>`
      : ""
  }`;
}

export async function avatarPng(config: AvatarConfig) {
  const image = new Image();
  image.src = avatarBases[config.base].src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 400;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo preparar el avatar");
  context.scale(400 / 184, 400 / 184);
  const framed = config.frame !== "none",
    inset = framed ? 11 : 0,
    size = 184 - 2 * inset;
  if (framed) {
    context.beginPath();
    context.arc(92, 92, 92, 0, Math.PI * 2);
    context.fillStyle = config.frame;
    context.fill();
  }
  context.drawImage(image, inset, inset, size, size);
  if (config.badge) {
    context.save();
    context.translate(144, 144);
    context.beginPath();
    context.arc(0, 0, 25, 0, Math.PI * 2);
    context.fillStyle = "#fff9ef";
    context.fill();
    context.strokeStyle = "#272047";
    context.lineWidth = 3;
    context.stroke();
    const badge = new Path2D(badgePaths[config.badge] ?? "");
    context.fillStyle = "#facc15";
    context.lineWidth = 2.5;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.fill(badge);
    context.stroke(badge);
    context.restore();
  }
  return canvas.toDataURL("image/png");
}
