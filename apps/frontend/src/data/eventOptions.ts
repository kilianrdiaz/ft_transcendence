import type { EventFormValues } from "../types";
import { localToday } from "../utils/dates";

export const categories = [
  "Todos",
  "Comida",
  "Deporte",
  "Música",
  "Bienestar",
  "Cultura",
  "Viajes",
  "Otros",
] as const;

export const eventColors = [
  { label: "Violeta", value: "#8B5CF6" },
  { label: "Azul cielo", value: "#38BDF8" },
  { label: "Esmeralda", value: "#34D399" },
  { label: "Mandarina", value: "#FB923C" },
  { label: "Rosa", value: "#EC4899" },
  { label: "Turquesa", value: "#2DD4BF" },
  { label: "Amarillo sol", value: "#FACC15" },
  { label: "Coral", value: "#FB7185" },
] as const;

export const defaultEventForm = (date = localToday()): EventFormValues => ({
  title: "",
  description: "",
  location: "",
  date,
  endDate: date,
  time: "18:00",
  endTime: "19:00",
  category: "Otros",
  color: "#8B5CF6",
  imageUrl: undefined,
  illustrationIndex: null,
  visibility: "PUBLIC",
  inviteeIds: [],
});
