import { randomUUID } from 'node:crypto';
export const plans = {
  Scale: { included: 10000, rate: 3, base: 49000 },
  Growth: { included: 5000, rate: 5, base: 19900 },
  Starter: { included: 1000, rate: 8, base: 4900 }
};
export function rateUsage(plan, units) {
  if (!Object.hasOwn(plans, plan) || !Number.isSafeInteger(units) || units < 0 || units > 1000000000) throw new Error('Invalid plan or usage');
  const p = plans[plan], overage = Math.max(0, units - p.included);
  return { units, included: p.included, overage, base: p.base, rate: p.rate, total: p.base + overage * p.rate };
}
export function validateEvent(e) {
  if (!e || typeof e.key !== 'string' || !/^[a-zA-Z0-9_-]{3,80}$/.test(e.key)) throw new Error('A valid event key is required');
  if (typeof e.account !== 'string' || !/^[a-z0-9-]{2,40}$/.test(e.account)) throw new Error('Invalid account');
  if (!Number.isSafeInteger(e.units) || e.units < 1 || e.units > 1000000) throw new Error('Units must be an integer between 1 and 1000000');
  if (typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date) || Number.isNaN(Date.parse(e.date)) || new Date(e.date).toISOString().slice(0,10) !== e.date) throw new Error('Invalid date');
  return {key:e.key,account:e.account,units:e.units,date:e.date};
}
function dailyVolumes(total) {
  const weights=Array.from({length:24},(_,i)=>1+0.28*Math.sin((i+1)*0.65)+0.12*Math.cos((i+1)*1.7));
  const sum=weights.reduce((a,b)=>a+b,0);let cumulative=0,previous=0;
  return weights.map(w=>{cumulative+=w;const next=Math.round(total*cumulative/sum);const value=next-previous;previous=next;return value;});
}
export function seedData() {
  const accounts = [
    ['northstar','Northstar Labs','NL','Scale'],['aperture','Aperture Cloud','AC','Scale'],
    ['meridian','Meridian Systems','MS','Growth'],['orbit','Orbit Analytics','OA','Growth'],
    ['vertex','Vertex Studio','VS','Starter'],['lumen','Lumen Works','LW','Growth']
  ].map(([id,name,initials,plan])=>({id,name,initials,plan}));
  const volumes = [18420,14280,7460,5380,920,4210];
  const events = [];
  for (const month of ['2026-10','2026-11','2026-12']) {
    accounts.forEach((a,i)=>{
      const total = Math.floor(volumes[i] * (month==='2026-10'?0.74:month==='2026-11'?0.89:1));
      for(let day=1;day<=24;day++){
        const units=Math.floor(total/24)+(day<=total%24?1:0);
        events.push({key:month+'_'+a.id+'_'+day,account:a.id,units,date:month+'-'+String(day).padStart(2,'0')});
      }
    });
  }
  return {accounts,events};
}
export function overview(accounts,events,invoices,month) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Invalid month');
  const selected=events.filter(e=>e.date.startsWith(month+'-'));
  const rows=accounts.map(a=>({...a,...rateUsage(a.plan,selected.filter(e=>e.account===a.id).reduce((n,e)=>n+e.units,0)),invoiced:invoices.some(i=>i.account===a.id&&i.month===month)}));
  const daily=Array.from({length:31},(_,i)=>({day:i+1,units:selected.filter(e=>Number(e.date.slice(-2))===i+1).reduce((n,e)=>n+e.units,0)}));
  return {month,accounts:rows,daily,units:rows.reduce((n,a)=>n+a.units,0),revenue:rows.reduce((n,a)=>n+a.total,0),overages:rows.reduce((n,a)=>n+a.overage,0),active:rows.filter(a=>a.units>0).length};
}
export function invoiceFor(row,month) {
  return {id:randomUUID(),account:row.id,month,total:row.total,units:row.units,status:'Draft',createdAt:new Date().toISOString()};
}
