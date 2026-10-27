import {http} from './http'
/** ImagePicker already compresses JPEG to < 900 KB, so the JSON upload can be kept simple. */
export const uploadsApi={
  image:async (dataUrl:string,token:string)=>{
    const result=await http<{url:string}>('/uploads/image',{method:'POST',body:JSON.stringify({dataUrl})},token)
    return result.url
  }
}
