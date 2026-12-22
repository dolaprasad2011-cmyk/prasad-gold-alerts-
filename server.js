const express = require("express");
const webpush = require("web-push");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json({limit:"32kb"}));
app.use(express.static(path.join(__dirname,"public")));

const PORT = process.env.PORT || 3000;
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@example.com";
const WEBHOOK_TOKEN = process.env.WEBHOOK_TOKEN;
const SUB_FILE = path.join(__dirname,"subscriptions.json");

function loadSubs(){ try{return JSON.parse(fs.readFileSync(SUB_FILE,"utf8"));}catch{return [];} }
function saveSubs(s){ fs.writeFileSync(SUB_FILE,JSON.stringify(s,null,2)); }

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT,VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY);
}
app.get("/api/vapid-public-key",(req,res)=>{
  if(!VAPID_PUBLIC_KEY) return res.status(503).json({error:"Push keys not configured"});
  res.json({publicKey:VAPID_PUBLIC_KEY});
});
app.post("/api/subscribe",(req,res)=>{
  const sub=req.body;
  if(!sub || !sub.endpoint || !sub.keys) return res.status(400).json({error:"Invalid subscription"});
  const all=loadSubs().filter(x=>x.endpoint!==sub.endpoint); all.push(sub); saveSubs(all);
  res.json({ok:true});
});
app.post("/webhook",async(req,res)=>{
  if(!WEBHOOK_TOKEN || req.body.token!==WEBHOOK_TOKEN) return res.status(401).json({error:"Unauthorized"});
  const signal=String(req.body.signal||"").toUpperCase();
  if(!["BUY","SELL"].includes(signal)) return res.status(400).json({error:"Signal must be BUY or SELL"});
  const symbol=String(req.body.symbol||"GOLD");
  const price=String(req.body.price||"");
  const body={title:`${signal} · ${symbol}`,body:`Price: ${price} · Timeframe: ${req.body.timeframe||"5m"}`,tag:`${symbol}-${signal}-${Date.now()}`};
  const subs=loadSubs();
  const results=await Promise.allSettled(subs.map(s=>webpush.sendNotification(s,JSON.stringify(body))));
  const valid=subs.filter((s,i)=>!(results[i].status==="rejected" && results[i].reason.statusCode===410));
  saveSubs(valid);
  res.json({ok:true,signal,devices:results.filter(x=>x.status==="fulfilled").length});
});
app.get("/health",(req,res)=>res.json({ok:true}));
app.listen(PORT,()=>console.log(`Prasad Gold Alerts running on ${PORT}`));