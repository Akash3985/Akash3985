import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {api} from './api';
import type {Overview,Invoice,Audit,Account} from './types';
import './style.css';
const money=(c:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:0}).format(c/100);
const number=(n:number)=>n.toLocaleString('en-US');
const monthLabel=(m:string)=>new Date(m+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
const icons:Record<string,string>={
 Overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 Accounts:'M3 21v-3a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
 Invoices:'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h8',
 Activity:'M2 12h5l3-8 4 16 3-8h5',plus:'M12 4v16 M4 12h16',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M15 15l6 6',chevron:'M9 6l6 6-6 6',layers:'M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5'
};
function Icon({name,size=20}:{name:string;size?:number}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]||icons.layers}/></svg>}
function App(){
 const [page,setPage]=useState('Overview'),[month,setMonth]=useState('2026-12'),[data,setData]=useState<Overview|null>(null),[invoices,setInvoices]=useState<Invoice[]>([]),[audit,setAudit]=useState<Audit[]>([]),[selected,setSelected]=useState<string|null>(null),[query,setQuery]=useState(''),[modal,setModal]=useState(false),[notice,setNotice]=useState(''),[units,setUnits]=useState('100'),[busy,setBusy]=useState(false);
 async function refresh(){
  try{const [o,i,a]=await Promise.all([api<Overview>('/api/overview?month='+month),api<Invoice[]>('/api/invoices'),api<Audit[]>('/api/audit')]);setData(o);setInvoices(i);setAudit(a);}catch(e){setNotice(String(e));}
 }
 useEffect(()=>{void refresh()},[month]);
 const account=data?.accounts.find(a=>a.id===selected);
 const rows=data?.accounts.filter(a=>a.name.toLowerCase().includes(query.toLowerCase()))||[];
 const max=Math.max(...(data?.daily.map(d=>d.units)||[1]),1);
 async function record(){
  if(!account)return;setBusy(true);
  try{await api('/api/usage',{key:crypto.randomUUID(),account:account.id,units:Number(units),date:month+'-24'});setModal(false);setNotice('Usage recorded');await refresh();}catch(e){setNotice(String(e));}finally{setBusy(false);}
 }
 async function invoice(){
  if(!account)return;setBusy(true);
  try{await api('/api/invoices',{account:account.id,month});setNotice('Draft invoice created');await refresh();}catch(e){setNotice(String(e));}finally{setBusy(false);}
 }
 return <div className="app"><aside><div className="brand"><div className="brandIcon"><Icon name="layers" size={25}/></div><div>Meterline<span>Revenue console</span></div></div>
 <div className="navLabel">WORKSPACE</div><nav>{['Overview','Accounts','Invoices','Activity'].map(p=><button key={p} className={page===p?'nav active':'nav'} onClick={()=>{setPage(p);setSelected(null);setNotice('')}}><Icon name={p}/>{p}</button>)}</nav>
 <div className="sideBottom"><div className="avatar">MA</div><div>Meterline Admin<small>Demo workspace</small></div></div></aside>
 <main><div className="top"><div className="crumb">Workspace <Icon name="chevron" size={14}/> <b>{page}</b></div><span className="live"><i/> Demo environment</span></div>
 <div className="content"><div className="hero"><div><div className="eyebrow">REVENUE OPERATIONS</div><h1>{page==='Overview'?'Revenue overview':page}</h1><p>{page==='Overview'?'Monitor usage, billing and account health in one place.':page==='Accounts'?'Inspect plans and usage for each customer.':page==='Invoices'?'Review generated draft invoices.':'Review recorded changes to the workspace.'}</p></div>
 <label className="period">Billing period<select value={month} onChange={e=>setMonth(e.target.value)}>{['2026-12','2026-11','2026-10'].map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select></label></div>
 {notice&&<div role="status" className="notice" onClick={()=>setNotice('')}>{notice} <button aria-label="Dismiss message">×</button></div>}
 {!data?<p>Loading workspace…</p>:<>
 {page==='Overview'&&<><div className="metrics">{[
 ['Rated revenue',money(data.revenue),'Base + usage charges','violet'],['Metered usage',number(data.units),'Units this period','blue'],
 ['Overage units',number(data.overages),'Above plan allowances','amber'],['Active accounts',String(data.active),'With recorded usage','green']
 ].map(([label,value,sub,color])=><div className={'metric '+color} key={label}><div className="metricTop"><span>{label}</span><span className="dot"/></div><strong>{value}</strong><small>{sub}</small></div>)}</div>
 <section className="chart panel"><div className="panelHead"><div><div className="eyebrow">USAGE ANALYTICS</div><h2>Daily consumption</h2></div><span className="legend"><i/> Metered units</span></div>
 <div className="chartArea"><div className="axis">{[1,.75,.5,.25,0].map(v=><span key={v}>{number(Math.round(max*v))}</span>)}</div><div className="bars">{data.daily.map(d=><div key={d.day} className="barTrack" title={'Day '+d.day+': '+number(d.units)+' units'}><div className={'bar '+(d.day===24?'highlight':'')} style={{height:(d.units/max*100)+'%'}}/></div>)}</div></div>
 <div className="days">{[1,5,10,15,20,25,31].map(d=><span key={d}>{String(d).padStart(2,'0')}</span>)}</div></section></>}
 {(page==='Overview'||page==='Accounts')&&<section className="panel tablePanel"><div className="panelHead"><div><div className="eyebrow">CUSTOMERS</div><h2>Account usage</h2></div><label className="search"><Icon name="search" size={16}/><input placeholder="Search accounts" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
 <div className="tableScroll"><table><thead><tr><th>Account</th><th>Plan</th><th>Usage</th><th>Rated total</th><th>Status</th><th/></tr></thead><tbody>{rows.map((a,i)=><tr key={a.id} onClick={()=>setSelected(a.id)}><td><div className="accountName"><span className={'company c'+i%4}>{a.initials}</span>{a.name}</div></td><td>{a.plan}</td><td>{number(a.units)}</td><td>{money(a.total)}</td><td><span className={'status '+(a.invoiced?'done':'')}>{a.invoiced?'Draft ready':'Unbilled'}</span></td><td><button aria-label={'View '+a.name} className="arrow" onClick={()=>setSelected(a.id)}><Icon name="chevron" size={16}/></button></td></tr>)}</tbody></table>{!rows.length&&<p className="empty">No matching accounts.</p>}</div></section>}
 {page==='Invoices'&&<section className="panel tablePanel"><div className="panelHead"><h2>Draft invoices</h2></div>{invoices.length?<div className="tableScroll"><table><thead><tr><th>Account</th><th>Period</th><th>Amount</th><th>Status</th></tr></thead><tbody>{invoices.map(i=><tr key={i.id}><td>{data.accounts.find(a=>a.id===i.account)?.name}</td><td>{monthLabel(i.month)}</td><td>{money(i.total)}</td><td><span className="status done">{i.status}</span></td></tr>)}</tbody></table></div>:<p className="empty">No drafts yet. Open an account to create a draft invoice.</p>}</section>}
 {page==='Activity'&&<section className="panel tablePanel"><div className="panelHead"><h2>Audit history</h2></div>{audit.length?audit.map(a=><div className="audit" key={a.id}><b>{a.action}</b><span>{a.detail}</span><small>{new Date(a.createdAt).toLocaleString()}</small></div>):<p className="empty">Usage and invoice changes will appear here.</p>}</section>}
 </>}
 <footer>Meterline · Portfolio workspace · Sample data</footer></div></main>
 {account&&<div className="overlay" onClick={()=>setSelected(null)}><section className="drawer" role="dialog" aria-modal="true" aria-label="Account details" onClick={e=>e.stopPropagation()}>
 <button className="close" onClick={()=>setSelected(null)} aria-label="Close details">×</button><div className="eyebrow">ACCOUNT DETAILS</div><h2>{account.name}</h2><p>{account.plan} plan · {monthLabel(month)}</p>
 <div className="detailGrid"><div><small>Usage</small><b>{number(account.units)}</b></div><div><small>Allowance</small><b>{number(account.included)}</b></div><div><small>Overage</small><b>{number(account.overage)}</b></div><div><small>Rated total</small><b>{money(account.total)}</b></div></div>
 <div className="breakdown"><h3>Charge breakdown</h3><p>Base plan <b>{money(account.base)}</b></p><p>Usage overage <b>{money(account.overage*account.rate)}</b></p></div>
 {modal?<form onSubmit={e=>{e.preventDefault();void record()}}><label>Additional units<input type="number" min="1" max="1000000" required value={units} onChange={e=>setUnits(e.target.value)}/></label><button className="primary" disabled={busy}>Record usage</button><button type="button" onClick={()=>setModal(false)}>Cancel</button></form>:<div className="actions"><button className="primary" disabled={busy||account.invoiced} onClick={()=>void invoice()}>{account.invoiced?'Draft exists':'Create draft invoice'}</button><button onClick={()=>setModal(true)}>Record usage</button></div>}
 {notice&&<p role="status">{notice}</p>}</section></div>}
 </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
