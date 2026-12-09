/* gchgch — 포트폴리오 렌더러
   data/works.json 을 읽어 메인(#grid)을 그린다. 작업 상세는 tools/build.py 가 /work/<slug>/ 정적 페이지로 만든다.
   상세(#wd)는 정적 페이지가 아닐 때만 그린다. 마크업을 바꾸면 tools/build.py 도 같이 바꾼다. */
(function(){
  var CATS={brand:'Brand',graphic:'Graphic',digital:'Digital',space:'Space'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function pad(n){return(n<10?'0':'')+n}
  function img(src,alt,cls){
    return src?'<img src="/'+esc(String(src).replace(/^\//,''))+'" alt="'+esc(alt)+'" loading="lazy">':'<div class="ph '+(cls||'')+' mono">Image</div>';
  }

  var wd=document.getElementById('wd');
  if(!document.getElementById('grid')&&!(wd&&!wd.dataset.static))return;
  fetch('/data/works.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(data){
    var works=(Array.isArray(data)?data:(data.works||[])).filter(function(w){return w.published!==false});
    works.sort(function(a,b){return (b.date||'').localeCompare(a.date||'')});
    var gr=document.getElementById('grid');
    if(gr&&!gr.querySelector('.card')) renderGrid(works); // 빌드가 이미 그린 메인은 그대로 둔다
    if(wd&&!wd.dataset.static) renderDetail(works);
  }).catch(function(){
    var g=document.getElementById('grid');if(g)g.innerHTML='<p class="works__empty mono">작업을 불러오지 못했습니다</p>';
  });

  function renderGrid(all){
    var grid=document.getElementById('grid');
    var limit=parseInt(grid.dataset.limit||'0',10);
    var filters=document.getElementById('filters');
    var count=document.getElementById('count');
    var used=Object.keys(CATS).filter(function(k){return all.some(function(w){return w.category===k})});
    if(filters)filters.innerHTML='<button class="is-on" data-f="all">All</button>'+used.map(function(k){return'<button data-f="'+k+'">'+CATS[k]+'</button>'}).join('');

    // 줄마다 카드 2개(8+4, 4+8 번갈아) 또는 3개(4+4+4). 마지막 줄에 카드가 하나만 남지 않게 나눈다.
    function wideFlags(n){
      var rows=[],left=n,two=true;
      while(left>0){var k=Math.min(two?2:3,left);rows.push(k);left-=k;two=!two}
      if(rows.length>1&&rows[rows.length-1]===1){rows.pop();rows[rows.length-1]===3?(rows[rows.length-1]=2,rows.push(2)):(rows[rows.length-1]+=1)}
      var flags=[],side=0;
      rows.forEach(function(k){
        for(var j=0;j<k;j++) flags.push(k===2?j===side:k===1);
        if(k===2) side=1-side;
      });
      return flags;
    }

    function draw(f){
      var list=all.filter(function(w){return f==='all'||w.category===f});
      var total=list.length;
      if(limit) list=list.slice(0,limit);
      var wides=wideFlags(list.length);
      grid.innerHTML=list.length?list.map(function(w,i){
        var RH=['3/4','1/1','4/3','4/5','16/10','1/1','3/4','5/4','4/5'],wide=wides[i];
        return '<a href="/work/'+encodeURIComponent(w.slug)+'/" class="card'+(wide&&!grid.classList.contains('grid--home')?' card--w':'')+' is-in" style="--r:'+esc(w.card_ratio||RH[i%9])+'">'+
          '<div class="card__img">'+img(w.cover,w.title,i%3===0?'ph--o':'')+'</div>'+
          '<div class="card__meta"><h3 class="card__t">'+esc(w.title)+'</h3><span class="mono card__c">'+esc(w.type||CATS[w.category]||'')+'</span></div></a>';
      }).join(''):'<p class="works__empty mono">아직 등록된 작업이 없습니다</p>';
      if(count)count.textContent=pad(total)+' Projects';
    }
    if(filters)filters.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      filters.querySelectorAll('button').forEach(function(x){x.classList.toggle('is-on',x===b)});
      draw(b.dataset.f);
    });
    draw('all');
  }

  // 블록: 글과 이미지의 크기와 자리를 작업마다 다르게 짠다. 없으면 기존 갤러리 방식으로 그린다.
  function para(b){return b.li?'<ul>'+b.li.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>':'<p>'+esc(b.p)+'</p>'}
  function blocks(list,body){
    return '<div class="wb">'+(body?'<div class="wb__text"><h2>개요</h2>'+body+'</div>':'')+list.map(function(b){
      var alt=esc(b.alt||'');
      if(b.t==='img')return '<figure class="wb__img wb--'+esc(b.size||'wide')+(b.align?' wb--'+esc(b.align):'')+'"><img src="'+esc(b.src)+'" alt="'+alt+'" loading="lazy"></figure>';
      if(b.t==='text')return '<div class="wb__text">'+(b.h?'<h2>'+esc(b.h)+'</h2>':'')+para(b)+'</div>';
      if(b.t==='quote')return '<p class="wb__quote">'+esc(b.p)+'</p>';
      if(b.t==='pair')return '<div class="wb__pair" style="grid-template-columns:'+esc(b.ratio||'1fr 1fr')+'"><img src="'+esc(b.a)+'" alt="" loading="lazy"><img src="'+esc(b.b)+'" alt="" loading="lazy"></div>';
      if(b.t==='side')return '<div class="wb__side"><img src="'+esc(b.src)+'" alt="'+alt+'" loading="lazy"><div class="wb__text wb__text--in">'+(b.h?'<h2>'+esc(b.h)+'</h2>':'')+para(b)+'</div></div>';
      return '';
    }).join('')+'</div>';
  }

  function renderDetail(all){
    var id=new URLSearchParams(location.search).get('id');
    var i=all.findIndex(function(w){return w.slug===id});
    var w=all[i>-1?i:0];var el=document.getElementById('wd');
    if(!w){el.innerHTML='<p class="mono">작업을 찾을 수 없습니다</p>';return}
    var next=all[((i>-1?i:0)+1)%all.length];
    document.title=w.title+' — gchgch';
    var gal=(w.gallery||[]).filter(Boolean),wide=w.gallery_wide||[];
    el.innerHTML=
      '<a href="/" class="wd__back mono">← Works</a>'+
      '<h1 class="wd__title">'+esc(w.title)+'</h1>'+
      '<dl class="wd__meta">'+
        '<div><dt class="mono">Client</dt><dd>'+esc(w.client||'—')+'</dd></div>'+
        '<div><dt class="mono">Category</dt><dd>'+esc(CATS[w.category]||'—')+'</dd></div>'+
        '<div><dt class="mono">Scope</dt><dd>'+esc(w.type||'—')+'</dd></div>'+
      '</dl>'+
      (w.blocks?'<p class="wd__lead">'+esc(w.summary||'')+'</p>'+blocks(w.blocks,w.body)+(w.note?'<p class="wd__note mono">'+esc(w.note)+'</p>':''):
      '<div class="wd__cover">'+img(w.cover,w.title,'ph--o')+'</div>'+
      '<div class="wd__body"><span class="mono" style="color:var(--orange)">Process</span><div>'+
        (w.summary?'<p class="wd__summary">'+esc(w.summary)+'</p>':'')+
        '<div class="wd__text">'+(w.body||'')+'</div>'+
      '</div></div>'+
      (gal.length?'<div class="wd__gallery">'+gal.map(function(s){return'<img'+(wide.indexOf(s)>-1?' class="is-wide"':'')+' src="'+esc(s)+'" alt="" loading="lazy">'}).join('')+'</div>':''))+
      (next&&next!==w?'<div class="wd__next"><span class="mono">Next</span><a href="/work/'+encodeURIComponent(next.slug)+'/">'+esc(next.title)+' →</a></div>':'');
  }
})();
