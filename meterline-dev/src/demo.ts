import type { Overview, Invoice, Audit } from './types';
type Event = {key:string;account:string;units:number;date:string};
type Store = {events:Event[];invoices:Invoice[];audit:Audit[]};
const accounts = [
 ['northstar','Northstar Labs','NL','Scale'],['aperture','Aperture Cloud','AC','Scale'],
 ['meridian','Meridian Systems','MS','Growth'],['orbit','Orbit Analytics','OA','Growth'],
 ['vertex','Vertex Studio','VS','Starter'],['lumen','Lumen Works','LW','Growth']
].map(([id,name,initials,plan])=>({id,name,initials,plan}));
const plans:Record<string,{included:number;rate:number;base:number}> = {
 Scale:{included:10000,rate:3,base:49000},Growth:{included:5000,rate:5,base:19900},Starter:{included:1000,rate:8,base:4900}
};
function dailyVolumes(total:number):number[] {
 const weights=Array.from({length:24},(_,i)=>1+0.28*Math.sin((i+1)*0.65)+0.12*Math.cos((i+1)*1.7));
 const sum=weights.reduce((a,b)=>a+b,0);let cumulative=0,previous=0;
 return weights.map(w=>{cumulative+=w;const next=Math.round(total*cumulative/sum);const value=next-previous;previous=next;return value;});
}
function seed():Store {
 const events:Event[]=[];
 for(const month of ['2026-10','2026-11','2026-12']) accounts.forEach((a,i)=>{
  const total=Math.floor([18420,14280,7460,5380,920,4210][i]*(month==='2026-10'?.74:month==='2026-11'?.89:1));
  const distribution=dailyVolumes(total);
  for(let d=1;d<=24;d++)events.push({key:month+'_'+a.id+'_'+d,account:a.id,units:distribution[d-1],date:month+'-'+String(d).padStart(2,'0')});
 });
 return {events,invoices:[],audit:[]};
}
const storageKey='meterline-demo-v2';
function read():Store {try {const raw=localStorage.getItem(storageKey);return raw?JSON.parse(raw):seed();}catch{return seed();}}
function write(s:Store){localStorage.setItem(storageKey,JSON.stringify(s));}
function overview(s:Store,month:string):Overview {
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('Invalid month');
 const events=s.events.filter(e=>e.date.startsWith(month+'-'));
 const rows=accounts.map(a=>{
  const units=events.filter(e=>e.account===a.id).reduce((n,e)=>n+e.units,0),p=plans[a.plan],overage=Math.max(0,units-p.included);
  return {...a,...p,units,overage,total:p.base+overage*p.rate,invoiced:s.invoices.some(i=>i.account===a.id&&i.month===month)};
 });
 return {month,accounts:rows,daily:Array.from({length:31},(_,i)=>({day:i+1,units:events.filter(e=>Number(e.date.slice(-2))===i+1).reduce((n,e)=>n+e.units,0)})),
 units:rows.reduce((n,a)=>n+a.units,0),revenue:rows.reduce((n,a)=>n+a.total,0),overages:rows.reduce((n,a)=>n+a.overage,0),active:rows.filter(a=>a.units>0).length};
}
export async function demoApi(path:string,body?:any):Promise<any>{
 const s=read(),url=new URL(path,'http://demo'),month=url.searchParams.get('month')||'2026-12';
 if(!body){
  if(url.pathname==='/api/overview')return overview(s,month);
  if(url.pathname==='/api/invoices')return s.invoices;
  if(url.pathname==='/api/audit')return s.audit.slice().reverse();
 }
 if(url.pathname==='/api/usage'){
  if(!accounts.some(a=>a.id===body.account)||!Number.isSafeInteger(body.units)||body.units<1||body.units>1000000||!/^\d{4}-\d{2}-\d{2}$/.test(body.date))throw Error('Invalid usage');
  const existing=s.events.find(e=>e.key===body.key);
  if(existing){if(existing.account!==body.account||existing.units!==body.units||existing.date!==body.date)throw Error('Event key conflict');return {...existing,replayed:true};}
  s.events.push(body);s.audit.push({id:s.audit.length+1,action:'Usage recorded',detail:body.account+' · '+body.units+' units',createdAt:new Date().toISOString()});write(s);return body;
 }
 if(url.pathname==='/api/invoices'){
  const row=overview(s,body.month).accounts.find(a=>a.id===body.account);
  if(!row)throw Error('Account not found');if(row.invoiced)throw Error('Invoice already exists for this period');
  const inv:Invoice={id:crypto.randomUUID(),account:row.id,month:body.month,total:row.total,units:row.units,status:'Draft',createdAt:new Date().toISOString()};
  s.invoices.push(inv);s.audit.push({id:s.audit.length+1,action:'Draft invoice created',detail:row.name+' · '+body.month,createdAt:new Date().toISOString()});write(s);return inv;
 }
 throw Error('Route not found');
}
