import { primary, muted, pageTitle } from './styles'
export function PageHeading({title,description,onCreate}:{title:string;description:string;onCreate?:()=>void}) {
  return <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className={pageTitle}>{title}</h1><p className={`mt-2 ${muted}`}>{description}</p></div>{onCreate && <button type="button" className={primary} onClick={onCreate}>+ Crear evento</button>}</div>
}
