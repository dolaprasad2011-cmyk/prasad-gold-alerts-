const $ = id => document.getElementById(id);
let registration;
async function init(){
  if (!("serviceWorker" in navigator)) { $("status").textContent="This browser does not support app notifications."; return; }
  try {
    registration = await navigator.serviceWorker.register("/sw.js");
    $("connection").textContent = "App ready";
  } catch(e) { $("connection").textContent = "Setup needed"; $("status").textContent = e.message; }
}
async function enable(){
  if (!registration) await init();
  if (!("Notification" in window)) { $("status").textContent="Notifications are not supported in this browser."; return; }
  const permission = await Notification.requestPermission();
  if(permission !== "granted"){ $("status").textContent="Permission not granted. Allow notifications in browser settings."; return; }
  $("status").textContent="Notifications enabled on this device. Subscribe this device on your hosted server to receive TradingView push alerts.";
  try {
    const keyRes = await fetch("/api/vapid-public-key");
    if (!keyRes.ok) throw new Error("Server push keys are not configured yet.");
    const { publicKey } = await keyRes.json();
    const subscription = await registration.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:urlBase64ToUint8Array(publicKey)});
    const save = await fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(subscription)});
    if(!save.ok) throw new Error("Could not save this device subscription.");
    $("status").textContent="Success! This phone is subscribed for TradingView push alerts.";
  } catch(e) { $("status").textContent="Local permission is enabled, but server subscription is not ready: "+e.message; }
}
function urlBase64ToUint8Array(s){
  const padding="=".repeat((4-s.length%4)%4);
  const raw=atob((s+padding).replace(/-/g,"+").replace(/_/g,"/"));
  return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));
}
function addAlert(data){
  $("signal").textContent=data.signal || "Signal";
  $("signal").className=(data.signal||"").toLowerCase();
  $("price").textContent=data.price || "—";
  const row=document.createElement("div"); row.className="item";
  const left=document.createElement("strong"); left.textContent=data.signal||"ALERT"; left.className=(data.signal||"").toLowerCase();
  const right=document.createElement("span"); right.textContent=(data.price||"") + " · " + new Date().toLocaleTimeString();
  row.append(left,right); $("history").prepend(row);
}
$("enableBtn").addEventListener("click",enable);
$("testBtn").addEventListener("click",async()=>{
  if(!("Notification" in window) || Notification.permission!=="granted"){ $("status").textContent="Enable notifications first."; return; }
  if(registration) await registration.showNotification("Prasad Gold Alerts", {body:"Test notification is working on this device."});
  addAlert({signal:"TEST",price:"—"});
});
init();