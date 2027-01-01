/* ===== Responsiver Kalenderstandort =====
   Ein Kalender, zwei Positionen: auf schmalen Displays vor Kontakt.
   Der bestehende DOM-Knoten wird verschoben, damit Auswahl und Events erhalten bleiben. */
(function(){
  const calendar = document.getElementById('verfuegbarkeit');
  const desktopHome = document.querySelector('.hero-tools');
  const contact = document.getElementById('kontakt');
  const mobile = window.matchMedia('(max-width: 899px)');

  function positionCalendar(){
    const focus = calendar.contains(document.activeElement) ? document.activeElement : null;
    if(mobile.matches){
      if(calendar.nextElementSibling !== contact) contact.before(calendar);
    }else if(calendar.parentElement !== desktopHome){
      desktopHome.append(calendar);
    }
    if(focus && document.activeElement !== focus) focus.focus({preventScroll:true});
  }

  positionCalendar();
  if(mobile.addEventListener) mobile.addEventListener('change',positionCalendar);
  else mobile.addListener(positionCalendar);
})();

/* ===== Kalender pflegen =====
   Demo-Modus ausschalten, sobald die echten Sperrtage eingetragen sind.
   Tage und inklusive Zeiträume im Format JJJJ-MM-TT.
   Alle zukünftigen Tage ohne Sperre werden bei demo:false als verfügbar angezeigt.
*/
const BOOKING = {
  demo: false,
  blocked: [
    ["2027-01-16", "2027-01-31"],
    ["2027-02-01", "2027-02-01"],
    ["2027-02-03", "2027-02-07"],
    ["2027-02-09", "2027-02-22"],
    ["2027-02-28", "2027-02-28"],
    ["2027-03-01", "2027-03-08"],
    ["2027-03-29", "2027-03-31"],
  ],
  updated: "2027-01-01"
};

(function(){
  const months = document.getElementById('booking-months');
  const status = document.getElementById('booking-status');
  const reset = document.getElementById('booking-reset');
  const email = document.getElementById('email-booking');
  const directEmail = document.getElementById('booking-email-direct');
  const summary = document.getElementById('booking-contact-summary');
  const note = document.getElementById('booking-note');
  const recipient = 'mailto:' + atob('c2Fsc2EuamVuc0BnbWFpbC5jb20=');
  const defaultBody = 'Hallo Jens,\r\n\r\nIch interessiere mich f\u00fcr deine Voice-Over Dienste.\r\n\r\nProjektdetails:\r\n- Art des Projekts: \r\n- Aufnahmeumfang: \r\n- Budget: \r\n- Deadline: \r\n\r\nViele Gr\u00fc\u00dfe';
  const originalHref = recipient + '?subject=' + encodeURIComponent('Anfrage Voice-Over') + '&body=' + encodeURIComponent(defaultBody);
  const originalText = email.textContent;
  email.setAttribute('href', originalHref);
  const tz = 'Europe/Berlin';
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const part = type => parts.find(p=>p.type===type).value;
  const today = part('year')+'-'+part('month')+'-'+part('day');
  const asDate = key => new Date(key+'T12:00:00Z');
  const keyOf = date => date.toISOString().slice(0,10);
  const dateFormat = new Intl.DateTimeFormat('de-DE',{timeZone:'UTC',day:'2-digit',month:'2-digit',year:'numeric'});
  const fullFormat = new Intl.DateTimeFormat('de-DE',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const monthFormat = new Intl.DateTimeFormat('de-DE',{timeZone:'UTC',month:'long',year:'numeric'});
  const days = new Map();
  const weekday = ['Mo','Di','Mi','Do','Fr','Sa','So'];

  function blocked(key){
    return BOOKING.blocked.some(item => Array.isArray(item) ? key>=item[0] && key<=item[1] : key===item)
      || (BOOKING.demo && [5,6,17,18,24].includes(asDate(key).getUTCDate()));
  }
  const now = asDate(today);
  for(let i=0;i<3;i++){
    const first = new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+i,1,12));
    const count = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0,12)).getUTCDate();
    const month = document.createElement('div'); month.className='booking-month';
    const heading = document.createElement('h3'); heading.textContent=monthFormat.format(first);
    const grid = document.createElement('div'); grid.className='booking-grid';
    month.append(heading,grid); months.append(month);
    weekday.forEach(w=>{const el=document.createElement('span');el.className='booking-weekday';el.textContent=w;grid.append(el);});
    for(let j=0;j<(first.getUTCDay()+6)%7;j++){const empty=document.createElement('span');empty.setAttribute('aria-hidden','true');grid.append(empty);}
    for(let d=1;d<=count;d++){
      const key=keyOf(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),d,12)));
      const state=key<today?'past':blocked(key)?'busy':'free';
      const label=fullFormat.format(asDate(key))+' – '+({past:'Vergangen',busy:'Nicht verfügbar',free:'Verfügbar'}[state]);
      const button=document.createElement('button');button.type='button';button.className='booking-day';
      button.dataset.date=key;button.dataset.state=state;
      button.setAttribute('aria-label',label);button.title=label;
      if(state==='free'){button.setAttribute('aria-pressed','false');button.tabIndex=-1;}else{button.setAttribute('aria-disabled','true');button.tabIndex=-1;}
      const number=document.createElement('span');number.textContent=d;
      const symbol=document.createElement('span');symbol.className='day-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=state==='free'?'✓':state==='busy'?'×':'–';
      button.append(number,symbol);grid.append(button);days.set(key,button);
    }
  }

  if(BOOKING.demo) note.textContent='Beispieldaten · Anfrage unverbindlich';
  else if(BOOKING.updated) note.textContent+=' Stand: '+dateFormat.format(asDate(BOOKING.updated))+'.';

  let anchor=null, start=null, end=null, awaitingEnd=false, error='', drag=null, suppressClick=false;
  const free=key=>days.get(key)?.dataset.state==='free';
  function chooseRange(a,b){
    const lo=a<b?a:b, hi=a<b?b:a;
    for(const [key,button] of days){
      if(key>=lo && key<=hi && button.dataset.state!=='free'){
        start=end=null; error='Zeitraum enthält nicht verfügbare Tage. Neu wählen.'; return false;
      }
    }
    start=lo;end=hi;error='';return true;
  }
  function render(){
    for(const [key,button] of days){
      if(free(key)) button.setAttribute('aria-pressed',String(!!start&&key>=start&&key<=end));
    }
    status.classList.toggle('is-error',!!error);
    reset.hidden=!start&&!anchor&&!error;
    directEmail.hidden=!start;
    if(!start) directEmail.removeAttribute('href');
    if(!start){
      status.textContent=error||'Zeitraum auswählen';
      status.removeAttribute('aria-label');
      email.setAttribute('href',originalHref);email.textContent=originalText;email.classList.remove('has-booking');
      summary.hidden=true;summary.textContent='';return;
    }
    const range=dateFormat.format(asDate(start))+(start===end?'':' – '+dateFormat.format(asDate(end)));
    const count=Math.round((asDate(end)-asDate(start))/86400000)+1;
    status.textContent=range;
    status.setAttribute('aria-label','Ausgewählt: '+range+' · '+count+(count===1?' Tag':' Tage')+(awaitingEnd?' · Optional letzten Tag wählen.':''));
    summary.textContent='Gewünschter Zeitraum: '+range;
    summary.hidden=false;
    email.textContent='E-Mail & Buchungsanfrage';email.classList.add('has-booking');
    const subject='Buchungsanfrage – '+range;
    const body=['Hallo Jens,','','ich möchte folgenden Zeitraum unverbindlich anfragen:','Gewünschter Zeitraum: '+range,'','Projektdetails:','- Art des Projekts: ','- Aufnahmeumfang: ','- Budget: ','- Deadline: ','','Viele Grüße'].join('\r\n');
    const mailto=recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    email.setAttribute('href',mailto);
    directEmail.setAttribute('href',mailto);
  }
  function clear(){
    anchor=start=end=null;awaitingEnd=false;error='';render();
  }
  reset.addEventListener('click',clear);
  months.addEventListener('click',event=>{
    const button=event.target.closest('.booking-day');
    if(!button)return;
    if(suppressClick){suppressClick=false;return;}
    const key=button.dataset.date;
    if(!free(key))return;
    if(awaitingEnd){
      chooseRange(anchor,key);anchor=null;awaitingEnd=false;
    }else{
      anchor=key;awaitingEnd=true;chooseRange(key,key);
    }
    render();
  });
  // Roving focus avoids forcing keyboard users through every calendar day.
  const freeButtons=[...days.values()].filter(button=>free(button.dataset.date));
  function setTabStop(button){
    if(!button||!free(button.dataset.date))return;
    freeButtons.forEach(item=>{item.tabIndex=item===button?0:-1;});
  }
  setTabStop(freeButtons[0]);
  months.addEventListener('focusin',event=>{
    const button=event.target.closest('.booking-day');if(button)setTabStop(button);
  });
  months.addEventListener('keydown',event=>{
    const button=event.target.closest('.booking-day');
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];
    if(!button||!free(button.dataset.date)||!delta)return;
    event.preventDefault();
    const date=asDate(button.dataset.date);
    date.setUTCDate(date.getUTCDate()+delta);
    let key=keyOf(date);
    while(days.has(key)&&!free(key)){
      date.setUTCDate(date.getUTCDate()+Math.sign(delta));key=keyOf(date);
    }
    if(free(key)){setTabStop(days.get(key));days.get(key).focus();}
  });
  // Desktop drag; normal clicks, taps and keyboard activation use the click handler.
  months.addEventListener('pointerdown',event=>{
    const button=event.target.closest('.booking-day');
    if(event.pointerType!=='mouse'||event.button!==0||!button||!free(button.dataset.date))return;
    drag={id:event.pointerId,first:button.dataset.date,last:button.dataset.date,moved:false};
    suppressClick=false;
  });
  window.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const button=document.elementFromPoint(event.clientX,event.clientY)?.closest('.booking-day');
    if(!button||!months.contains(button)||button.dataset.date===drag.last)return;
    drag.last=button.dataset.date;drag.moved=true;
    anchor=null;awaitingEnd=false;
    chooseRange(drag.first,drag.last);render();
  });
  window.addEventListener('pointerup',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(drag.moved){suppressClick=true;setTimeout(()=>{suppressClick=false;},0);}
    drag=null;
  });
  window.addEventListener('pointercancel',()=>{drag=null;suppressClick=false;});
  render();
})();
