import { muted, pageTitle } from "./styles";
import { Button } from "./Controls";
export function PageHeading({
  title,
  description,
  onCreate,
}: {
  title: string;
  description: string;
  onCreate?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 break-words">
        <h1 className={pageTitle}>{title}</h1>
        <p className={`mt-2 ${muted}`}>{description}</p>
      </div>
      {onCreate && <Button onClick={onCreate}>+ Crear evento</Button>}
    </div>
  );
}
