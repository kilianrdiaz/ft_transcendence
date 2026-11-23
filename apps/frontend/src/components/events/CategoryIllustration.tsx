import { eventIllustration } from "../../data/eventIllustrations";

export function CategoryIllustration({
  category,
  title,
  index,
}: {
  category: string;
  title: string;
  index?: number | null;
}) {
  const illustration = eventIllustration(category, title, index);
  if (!illustration) return null;
  return (
    <img
      src={illustration.src}
      alt=""
      className="absolute inset-0 block h-full w-full max-h-full max-w-full object-contain object-center p-3"
      loading="lazy"
      decoding="async"
    />
  );
}
