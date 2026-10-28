import { useState } from 'react'

export function Avatar({
  name,
  imageUrl,
  size = 'normal',
}: {
  name: string
  imageUrl?: string | null
  size?: 'normal' | 'large'
}) {
  // If the image fails to load, fall back to the initial instead of a broken image.
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = imageUrl && imageUrl !== failedUrl

  return (
    <span
      aria-label={`Avatar de ${name}`}
      role="img"
      className={`${size === 'large' ? 'size-20 text-2xl' : 'size-10 text-sm'} grid shrink-0 place-items-center overflow-hidden rounded-full bg-violet-100 font-bold text-violet-700 dark:bg-violet-900 dark:text-violet-200`}
    >
      {showImage ? (
        <img
          className="h-full w-full object-cover"
          src={imageUrl}
          alt=""
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  )
}