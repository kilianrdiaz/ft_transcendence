/** Same-origin /api proxy through nginx (Docker) or Vite (development). */
const apiBaseUrl = import.meta.env.VITE_API_URL ?? '/api'
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}
export async function http<T>(path:string,options:RequestInit={},token?:string):Promise<T>{
  const response=await fetch(`${apiBaseUrl}${path}`,{
    ...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{ }),...options.headers},
  })
  if(!response.ok) {
    const body=await response.json().catch(()=>null) as {message?:string|string[]}|null
    throw new ApiError(response.status,Array.isArray(body?.message)?body.message.join(', '):body?.message ?? `Error HTTP ${response.status}`)
  }
  if(response.status===204) return undefined as T
  return response.json() as Promise<T>
}
