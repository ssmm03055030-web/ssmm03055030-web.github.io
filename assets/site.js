(function(){
  // 도표 값 풍선
  var tip;
  function show(e){
    var t=e.target.closest('[data-tip]'); if(!t) return;
    if(!tip){tip=document.createElement('div');tip.className='tip';document.body.appendChild(tip);}
    tip.textContent=t.getAttribute('data-tip');
    var r=t.getBoundingClientRect(), w=tip.offsetWidth, h=tip.offsetHeight;
    var x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8), y=r.top-h-8; if(y<8) y=r.bottom+8;
    tip.style.left=x+'px'; tip.style.top=y+'px'; tip.style.opacity=1;
  }
  function hide(){ if(tip) tip.style.opacity=0; }
  document.addEventListener('pointerover',show); document.addEventListener('pointerout',hide);
  document.addEventListener('focusin',show); document.addEventListener('focusout',hide);
  addEventListener('scroll',hide,{passive:true});

  // 오른쪽 차례에 현재 위치 표시
  var links=[].slice.call(document.querySelectorAll('.side a'));
  if(links.length && 'IntersectionObserver' in window){
    var map={}; links.forEach(function(a){map[decodeURIComponent(a.hash.slice(1))]=a;});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){
      links.forEach(function(a){a.classList.remove('on')}); var a=map[e.target.id]; if(a) a.classList.add('on'); }});},{rootMargin:'-10% 0px -75% 0px'});
    document.querySelectorAll('.body h2[id]').forEach(function(h){io.observe(h)});
  }

  // 전체 글: 묶는 기준과 검색
  var list=document.getElementById('archive');
  if(list){
    var items=[].slice.call(list.querySelectorAll('li')), mode='year', q='';
    var draw=function(){
      var groups=[], idx={};
      items.forEach(function(li){
        if(q && li.dataset.find.indexOf(q)<0) return;
        (li.dataset[mode]||'').split('|').forEach(function(k){
          if(!(k in idx)){idx[k]=groups.length;groups.push([k,[]]);} groups[idx[k]][1].push(li);
        });
      });
      if(mode!=='year') groups.sort(function(a,b){return (a[0]==='따로 있는 기록')-(b[0]==='따로 있는 기록') || b[1].length-a[1].length;});
      list.innerHTML='';
      groups.forEach(function(g){
        var s=document.createElement('section'); s.className='group';
        var h=document.createElement('h2'); h.textContent=g[0]; s.appendChild(h);
        var u=document.createElement('ul'); u.className='rows'; g[1].forEach(function(li){u.appendChild(li.cloneNode(true));}); s.appendChild(u); list.appendChild(s);
      });
      if(!groups.length){var p=document.createElement('p');p.className='muted';p.textContent='맞는 기록이 없습니다.';list.appendChild(p);}
    };
    document.querySelectorAll('[data-mode]').forEach(function(b){b.addEventListener('click',function(){
      mode=b.dataset.mode; document.querySelectorAll('[data-mode]').forEach(function(x){x.setAttribute('aria-pressed',x===b)}); draw(); });});
    var inp=document.getElementById('find'); inp.addEventListener('input',function(){q=inp.value.trim().toLowerCase();draw();});
  }

  // 프로젝트: 분류 고르기
  var fs=document.querySelectorAll('[data-cat]');
  fs.forEach(function(b){b.addEventListener('click',function(){
    var c=b.dataset.cat; fs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    document.querySelectorAll('.group').forEach(function(g){var n=0; g.querySelectorAll('li').forEach(function(li){
      var ok=c==='전체'||li.dataset.cats.split('|').indexOf(c)>=0; li.hidden=!ok; if(ok) n++;}); g.hidden=!n;});
  });});

  // 목차 펼치기
  var all=document.getElementById('openall');
  if(all){all.addEventListener('click',function(){var ds=document.querySelectorAll('details.ch'), open=[].some.call(ds,function(d){return !d.open});
    ds.forEach(function(d){d.open=open}); all.textContent=open?'모두 접기':'모두 펼치기';});}
  function openHash(){var el=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1))); if(el&&el.tagName==='DETAILS') el.open=true;}
  openHash(); addEventListener('hashchange',openHash);
})();
