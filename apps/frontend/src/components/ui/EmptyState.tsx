import { surface, muted } from './styles'
export function EmptyState({message}:{message:string}) {
  return <div className={`${surface} p-10 text-center`}><p className="mb-3 text-3xl">🗓️</p><p className={muted}>{message}</p></div>
}
