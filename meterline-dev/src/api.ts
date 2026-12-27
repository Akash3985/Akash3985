import { demoApi } from './demo';
export async function api<T>(path:string,body?:unknown):Promise<T>{
 if(import.meta.env.VITE_DEMO==='1')return demoApi(path,body);
 const r=await fetch(path,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:undefined);
 const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');return data;
}
