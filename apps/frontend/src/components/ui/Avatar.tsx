export function Avatar({name,imageUrl,size='normal'}:{name:string;imageUrl?:string|null;size?:'normal'|'large'}) {
  return <span aria-label={`Avatar de ${name}`} role="img" className={`${size==='large'?'size-20 text-2xl':'size-10 text-sm'} grid shrink-0 place-items-center overflow-hidden rounded-full bg-violet-100 font-bold text-violet-700 dark:bg-violet-900 dark:text-violet-200`}>{imageUrl?<img className="h-full w-full object-cover" src={imageUrl} alt=""/>:name.charAt(0).toUpperCase()}</span>
}
