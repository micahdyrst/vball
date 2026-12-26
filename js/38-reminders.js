/* ---------- Daily reminders ----------
   Two ways, and the player chooses. A calendar reminder works on any phone with no setup. A notification needs accounts plus the
   setup in accounts/REMINDERS.md, and only goes out on days the workout isn't done. */
const RM=(()=>{
  const C=window.COURTSIDE_CLOUD||{},KEY='courtside-remind',read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return{};}},write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));}catch(e){}};
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const can=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,ready=()=>!!C.push&&AC.on&&!!AC.me;
  const hour=h=>`${h%12||12} ${h<12?'AM':'PM'}`,HOURS=[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21];let open=false,msg='';
  const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  function card(){const r=read(),h=r.hour||17;return`<details class="panel" id="rmCard" ${open?'open':''}><summary><b>Daily reminder</b> <span>${r.on?`On, at ${hour(h)}`:'Off'}</span></summary>
    <label class="lwho">What time?<select id="rmHour">${HOURS.map(x=>`<option value="${x}" ${x===h?'selected':''}>${hour(x)}</option>`).join('')}</select></label>
    ${!C.push?'':r.on?'<p>You\u2019ll get a notification at that time if your workout isn\u2019t done yet.</p><button type="button" class="btn alt" data-rm="off">Turn off notifications</button>':can()?`<button type="button" class="btn" data-rm="on" ${ready()?'':'disabled'}>Turn on notifications</button><p class="empty">Only sent on days you haven\u2019t finished the workout.</p>`:ios&&!installed()?'<p><b>To get notifications on an iPhone or iPad:</b> tap Share, then Add to Home Screen. Open Courtside from the new icon, and come back here.</p>':'<p class="empty">This browser can\u2019t show notifications. Use the calendar instead.</p>'}
    <button type="button" class="btn alt" data-rm="cal">Add it to my calendar</button><p class="empty">Saves a daily calendar event with an alert. It repeats every day, even if you\u2019ve finished.</p><p class="empty" id="rmMsg" role="status">${msg}</p></details>`;}
  const redraw=t=>{msg=t||'';const c=$('#rmCard');if(c){open=true;c.outerHTML=card();}};
  /* one all-purpose calendar file: every day at that time, wherever the phone is */
  function ics(h,now=new Date()){const p=n=>String(n).padStart(2,'0'),d=`${now.getFullYear()}${p(now.getMonth()+1)}${p(now.getDate())}`,u=now.toISOString().replace(/[-:]|\.\d+/g,'');
    return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Courtside//Daily workout//EN','BEGIN:VEVENT','UID:courtside-daily-workout','DTSTAMP:'+u,`DTSTART:${d}T${p(h)}0000`,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Volleyball workout','DESCRIPTION:Open Courtside and finish today\u2019s workout.','URL:'+location.origin+location.pathname,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Volleyball workout','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');}
  function calendar(){const h=+$('#rmHour').value,a=document.createElement('a'),u=URL.createObjectURL(new Blob([ics(h)],{type:'text/calendar'}));a.href=u;a.download='courtside-workout.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);write({...read(),hour:h});redraw('Open the file that just saved, then add the event.');}
  async function saveSub(sub,h){const j=sub.toJSON();return AC.rpc('cs_push_save',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_hour:h,p_tz:Intl.DateTimeFormat().resolvedOptions().timeZone});}
  async function turnOn(){const h=+$('#rmHour').value;
    try{if(await Notification.requestPermission()!=='granted')return redraw('Notifications are blocked for Courtside. You can allow them in your device settings.');
      const reg=await navigator.serviceWorker.ready,key=bytes(C.push);let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
      const r=await saveSub(sub,h);if(r.error){await sub.unsubscribe();return redraw(r.error==='offline'?'You\u2019re offline. Try again when you\u2019re connected.':'That didn\u2019t work. Ask your coach to check the reminder setup.');}
      write({hour:h,on:1});redraw('You\u2019re set.');}catch(e){redraw('That didn\u2019t work on this device. Use the calendar instead.');}}
  /* also runs on sign-out, so a shared iPad doesn't keep reminding the last player */
  async function off(quiet){try{const reg=can()&&await navigator.serviceWorker.getRegistration(),sub=reg&&await reg.pushManager.getSubscription();if(sub){if(AC.on&&AC.me)await AC.rpc('cs_push_off',{p_endpoint:sub.endpoint});await sub.unsubscribe();}}catch(e){}write({hour:read().hour});if(!quiet)redraw('Notifications are off.');}
  const forget=async()=>{await off(true);try{localStorage.removeItem(KEY);}catch(e){}};
  /* once a day, tell the server this device is still here */
  async function check(){const r=read(),d=new Date().toDateString();if(!r.on||r.seen===d||!ready()||!can())return;try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(!sub){write({hour:r.hour});return;}const x=await saveSub(sub,r.hour);if(!x.error)write({...r,seen:d});}catch(e){}}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b||b.disabled)return;({on:turnOn,off:()=>off(),cal:calendar})[b.dataset.rm]();});
  document.addEventListener('change',async e=>{if(e.target.id!=='rmHour')return;const h=+e.target.value,r=read();write({...r,hour:h});if(r.on&&ready()){try{const sub=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(sub)await saveSub(sub,h);}catch(x){}}redraw(r.on?'Time changed.':'');});
  document.addEventListener('toggle',e=>{if(e.target.id==='rmCard')open=e.target.open;},true);
  return{card,ics,forget,check};
})();
