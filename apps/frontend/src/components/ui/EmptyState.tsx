import { muted } from "./styles";
import { Card } from "./Controls";
export function EmptyState({ message }: { message: string }) {
  return (
    <Card className="p-10 text-center">
      <p className="mb-3 text-3xl">🗓️</p>
      <p className={muted}>{message}</p>
    </Card>
  );
}
