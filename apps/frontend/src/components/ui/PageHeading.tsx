import { muted, pageTitle } from "./styles";
import { Button } from "./Controls";
import type { ReactNode } from "react";

export function PageHeading({
  title,
  description,
  onCreate,
  actions,
}: {
  title: string;
  description: string;
  onCreate?: () => void;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 break-words">
        <h1 className={pageTitle}>{title}</h1>
        <p className={`mt-2 ${muted}`}>{description}</p>
      </div>
      {(actions || onCreate) && (
        <div className="flex flex-wrap gap-2">
          {actions}
          {onCreate && <Button onClick={onCreate}>+ Crear evento</Button>}
        </div>
      )}
    </div>
  );
}
