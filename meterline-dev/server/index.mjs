import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedData, validateEvent, overview, invoiceFor } from './domain.mjs';
const db = new DatabaseSync(process.env.METERLINE_DB || ':memory:');
db.exec(`CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,name TEXT,initials TEXT,plan TEXT);
CREATE TABLE IF NOT EXISTS events(key TEXT PRIMARY KEY,account TEXT,units INTEGER,date TEXT);
CREATE TABLE IF NOT EXISTS invoices(id TEXT PRIMARY KEY,account TEXT,month TEXT,total INTEGER,units INTEGER,status TEXT,createdAt TEXT, UNIQUE(account,month));
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY AUTOINCREMENT,action TEXT,detail TEXT,createdAt TEXT);`);
const seed=seedData();
if (!db.prepare('SELECT id FROM accounts LIMIT 1').get()) {
  const a=db.prepare('INSERT INTO accounts VALUES(?,?,?,?)'), e=db.prepare('INSERT INTO events VALUES(?,?,?,?)');
  db.exec('BEGIN');
  for(const x of seed.accounts) a.run(x.id,x.name,x.initials,x.plan);
  for(const x of seed.events) e.run(x.key,x.account,x.units,x.date);
  db.exec('COMMIT');
}
const all = table => db.prepare('SELECT * FROM '+table).all();
const audit = (action,detail) => db.prepare('INSERT INTO audit(action,detail,createdAt) VALUES(?,?,?)').run(action,detail,new Date().toISOString());
const json=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data));};
async function readBody(req) {
  let size=0;const parts=[];
  for await(const chunk of req){size+=chunk.length;if(size>16384)throw new Error('Request too large');parts.push(chunk);}
  try{return JSON.parse(Buffer.concat(parts).toString());}catch{throw new Error('Invalid JSON');}
}
const root=resolve(fileURLToPath(new URL('../dist/',import.meta.url)));
const server=http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost'), p=url.pathname, month=url.searchParams.get('month')||'2026-12';
    if(p==='/api/health'&&req.method==='GET')return json(res,200,{status:'ok'});
    if(p==='/api/overview'&&req.method==='GET')return json(res,200,overview(all('accounts'),all('events'),all('invoices'),month));
    if(p==='/api/invoices'&&req.method==='GET')return json(res,200,all('invoices'));
    if(p==='/api/audit'&&req.method==='GET')return json(res,200,all('audit').reverse().slice(0,100));
    if(p==='/api/usage'&&req.method==='POST'){
      const e=validateEvent(await readBody(req));
      if(!db.prepare('SELECT id FROM accounts WHERE id=?').get(e.account))return json(res,404,{error:'Account not found'});
      const existing=db.prepare('SELECT * FROM events WHERE key=?').get(e.key);
      if(existing){
        if(existing.account!==e.account||existing.units!==e.units||existing.date!==e.date)return json(res,409,{error:'Event key conflicts with existing usage'});
        return json(res,200,{...e,replayed:true});
      }
      db.prepare('INSERT INTO events VALUES(?,?,?,?)').run(e.key,e.account,e.units,e.date);
      audit('Usage recorded',e.account+' · '+e.units+' units');return json(res,201,e);
    }
    if(p==='/api/invoices'&&req.method==='POST'){
      const input=await readBody(req), view=overview(all('accounts'),all('events'),all('invoices'),input.month);
      const row=view.accounts.find(a=>a.id===input.account);
      if(!row)return json(res,404,{error:'Account not found'});
      if(row.invoiced)return json(res,409,{error:'Invoice already exists for this period'});
      const inv=invoiceFor(row,input.month);
      db.prepare('INSERT INTO invoices VALUES(?,?,?,?,?,?,?)').run(inv.id,inv.account,inv.month,inv.total,inv.units,inv.status,inv.createdAt);
      audit('Draft invoice created',row.name+' · '+input.month);return json(res,201,inv);
    }
    if(process.env.NODE_ENV==='production'&&req.method==='GET'&&!p.startsWith('/api/')){
      const file=resolve(root,'.'+(p==='/'?'/index.html':p));
      if(!file.startsWith(root+'/'))return json(res,404,{error:'Not found'});
      try{const data=await readFile(file);res.writeHead(200,{'content-type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream'});return res.end(data);}catch{}
    }
    return json(res,404,{error:'Route not found'});
  }catch(e){return json(res,400,{error:e.message});}
});
server.listen(Number(process.env.PORT||4100),process.env.HOST||'127.0.0.1',()=>console.log('Meterline API ready'));
