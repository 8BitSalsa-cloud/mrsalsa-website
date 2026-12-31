/* ===== Bilder-Karussell =====
   Fotos und Videos in den Ordner "galerie/" legen und hier eintragen.
   type: "image" oder "video" – Videos laufen stumm in Schleife, sobald sie sichtbar sind. */
var GALERIE = [
  { type:"image", src:"galerie/03.jpg", caption:"Konzentration",            alt:"Jens Salsa mit Kopfhörern und Mikrofon im Home-Studio bei der Aufnahme" },
  { type:"image", src:"galerie/01.jpg", caption:"Austrian Audio Mikrofon",  alt:"Austrian Audio Kondensatormikrofon auf Stativ im Sprecherstudio" },
  { type:"image", src:"galerie/04.jpg", caption:"Projekt · K54 Stadtvampir", alt:"K54 Stadtvampir – Urbane Hörgeschichten, ein Kunstprojekt. Jens Salsa als Sprecher", link:"https://www.stadtvampir.de" },
  { type:"image", src:"galerie/02.jpg", caption:"Allen & Heath",            alt:"Schwarzweiß-Nahaufnahme eines Allen & Heath Analogmischpults mit Fadern und EQ-Reglern" }
];

(function(){
  var track=document.getElementById('carTrack'), dots=document.getElementById('carDots');
  var prev=document.getElementById('carPrev'), next=document.getElementById('carNext');
  if(!track || !GALERIE.length) return;

  function placeholder(media, item, i){
    media.innerHTML='<div class="car-ph"><div><b>'+(item.type==='video'?'▶':'◐')+'</b>'+(item.type==='video'?'Video':'Foto')+' folgt<br>'+item.src+'</div></div>';
  }
  GALERIE.forEach(function(item,i){
    var fig=document.createElement('figure'); fig.className='car-slide';
    fig.setAttribute('aria-label',(i+1)+' von '+GALERIE.length);
    var media=document.createElement('div'); media.className='car-media';
    var el;
    if(item.type==='video'){
      el=document.createElement('video'); el.muted=true; el.loop=true; el.playsInline=true; el.preload='metadata';
      el.setAttribute('aria-label',item.caption);
    } else {
      el=document.createElement('img'); el.loading='lazy'; el.alt=item.alt||item.caption||'';
    }
    el.addEventListener('error',function(){ placeholder(media,item,i); });
    el.src=item.src; media.appendChild(el);
    if(item.type==='video'){ var b=document.createElement('span'); b.className='car-badge'; b.textContent='Video'; media.appendChild(b); }
    fig.appendChild(media);
    var cap=document.createElement('figcaption');
    var capText=item.link?'<a href="'+item.link+'" target="_blank" rel="noopener">'+item.caption+'</a>':(item.caption||'');
    cap.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+capText;
    fig.appendChild(cap); track.appendChild(fig);
    var d=document.createElement('button'); d.setAttribute('aria-label','Bild '+(i+1));
    d.onclick=function(){ go(i); }; dots.appendChild(d);
  });
  var slides=track.children, current=0;
  function go(i){ i=Math.max(0,Math.min(slides.length-1,i)); var s=slides[i];
    track.scrollTo({left:s.offsetLeft-(track.clientWidth-s.clientWidth)/2, behavior:'smooth'}); }
  function update(){
    var mid=track.scrollLeft+track.clientWidth/2, best=0, bd=1e9;
    for(var i=0;i<slides.length;i++){ var c=slides[i].offsetLeft+slides[i].clientWidth/2, dd=Math.abs(c-mid); if(dd<bd){bd=dd;best=i;} }
    current=best;
    [].forEach.call(dots.children,function(d,i){ d.setAttribute('aria-current', i===best?'true':'false'); });
    prev.disabled=best===0; next.disabled=best===slides.length-1;
    // nur das sichtbare Video läuft
    [].forEach.call(slides,function(s,i){ var v=s.querySelector('video'); if(!v) return;
      if(i===best){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); } else v.pause(); });
  }
  var t; track.addEventListener('scroll',function(){ clearTimeout(t); t=setTimeout(update,80); });
  prev.onclick=function(){ go(current-1); }; next.onclick=function(){ go(current+1); };
  track.addEventListener('keydown',function(e){ if(e.key==='ArrowRight'){e.preventDefault();go(current+1);} if(e.key==='ArrowLeft'){e.preventDefault();go(current-1);} });
  window.addEventListener('resize',function(){ go(current); });
  update();
})();
