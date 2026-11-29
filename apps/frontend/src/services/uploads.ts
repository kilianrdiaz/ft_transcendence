import { http } from "./http";

export const uploadsApi = {
  image: async (dataUrl: string) =>
    (
      await http<{ url: string }>("/uploads/image", {
        method: "POST",
        body: JSON.stringify({ dataUrl }),
      })
    ).url,
};
