import type {EventFormValues} from '../types'
import {localToday} from '../utils/dates'
export const categories=['Todos','Comida','Deporte','Música','Bienestar','Cultura','Viajes','Otros'] as const
export const eventColors=[
 {label:'Lila',value:'#7c3aed'},{label:'Azul',value:'#2563eb'},{label:'Verde',value:'#059669'},
 {label:'Naranja',value:'#ea580c'},{label:'Rosa',value:'#db2777'},{label:'Turquesa',value:'#0891b2'},
 {label:'Amarillo',value:'#ca8a04'},{label:'Gris',value:'#475569'},
] as const
export const defaultEventForm=(date=localToday()):EventFormValues=>({title:'',description:'',location:'',date,time:'18:00',endTime:'19:00',category:'Otros',color:'#7c3aed',imageUrl:undefined,visibility:'PUBLIC',inviteeIds:[]})
