import {io} from 'socket.io-client'
import type {ApiMessage} from './conversations'
export type ChatAck={ok:boolean;message?:ApiMessage;error?:string}
// No localhost: the browser uses the URL of whichever PC hosts the site.
export function createChatSocket(token:string){return io('/chat',{path:'/socket.io',auth:{token},autoConnect:false,transports:['websocket','polling']})}
