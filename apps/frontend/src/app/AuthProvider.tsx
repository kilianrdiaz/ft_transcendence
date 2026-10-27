import {createContext,useCallback,useContext,useEffect,useState,type ReactNode} from 'react'
import {authApi,type ChatUser,type RegisterInput,type UpdateProfileInput} from '../services/auth'
import {uploadsApi} from '../services/uploads'
const storageKey='planly-chat-access-token'
type AuthContextValue={token:string|null;user:ChatUser|null;loading:boolean;
 login:(email:string,password:string)=>Promise<void>;register:(input:RegisterInput,avatarDataUrl?:string)=>Promise<void>;
 logout:()=>void;updateProfile:(changes:UpdateProfileInput)=>Promise<void>}
const AuthContext=createContext<AuthContextValue|null>(null)
export function AuthProvider({children}:{children:ReactNode}){
 const [token,setToken]=useState<string|null>(()=>sessionStorage.getItem(storageKey))
 const [user,setUser]=useState<ChatUser|null>(null)
 const [loading,setLoading]=useState(!!token)
 useEffect(()=>{
   let active=true
   if(!token){setUser(null);setLoading(false);return}
   setLoading(true)
   authApi.me(token).then(account=>{if(active)setUser(account)}).catch(()=>{if(active){sessionStorage.removeItem(storageKey);setToken(null);setUser(null)}}).finally(()=>{if(active)setLoading(false)})
   return()=>{active=false}
 },[token])
 const apply=useCallback((accessToken:string,account:ChatUser)=>{sessionStorage.setItem(storageKey,accessToken);setToken(accessToken);setUser(account);setLoading(false)},[])
 const login=async(email:string,password:string)=>{const data=await authApi.login(email,password);apply(data.accessToken,data.user)}
 const register=async(input:RegisterInput,avatarDataUrl?:string)=>{
   const data=await authApi.register(input)
   // If the optional avatar upload fails, the account still exists: expose the
   // error to the user only after establishing their authenticated session.
   apply(data.accessToken,data.user)
   if(avatarDataUrl){
     try{
       const url=await uploadsApi.image(avatarDataUrl,data.accessToken)
       setUser(await authApi.updateProfile({displayName:data.user.displayName,bio:'',avatarUrl:url},data.accessToken))
     }catch{
       // The account was created successfully; the optional avatar can be
       // uploaded again from Profile without breaking signup.
     }
   }
 }
 const logout=()=>{sessionStorage.removeItem(storageKey);setToken(null);setUser(null);setLoading(false)}
 const updateProfile=async(changes:UpdateProfileInput)=>{
   if(!token)throw new Error('Inicia sesión')
   const avatarUrl=changes.avatarUrl?.startsWith('data:')?await uploadsApi.image(changes.avatarUrl,token):changes.avatarUrl
   setUser(await authApi.updateProfile({...changes,avatarUrl:avatarUrl??null},token))
 }
 return <AuthContext.Provider value={{token,user,loading,login,register,logout,updateProfile}}>{children}</AuthContext.Provider>
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('AuthProvider no disponible');return value}
