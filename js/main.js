document.documentElement.classList.add('js');
(function(){
  var hd=document.getElementById('hd');
  var burger=document.getElementById('burger');
  var nav=document.getElementById('nav');

  // mobile menu
  burger.addEventListener('click',function(){document.body.classList.toggle('menu-open')});
  nav.addEventListener('click',function(e){if(e.target.tagName==='A')document.body.classList.remove('menu-open')});

  // header: solid on scroll, dark over dark sections, hide on scroll down
  var darks=[].slice.call(document.querySelectorAll('.dark,.ft'));
  var lastY=0;
  function onScroll(){
    var y=window.scrollY;
    hd.classList.toggle('is-solid',y>40);
    var overDark=darks.some(function(s){var r=s.getBoundingClientRect();return r.top<=36&&r.bottom>=36});
    hd.classList.toggle('is-dark',overDark);
    lastY=y;
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  // reveal (rect-based: robust inside iframes)
  var rvs=[].slice.call(document.querySelectorAll('.rv'));
  function reveal(){
    var h=window.innerHeight;
    rvs=rvs.filter(function(el){var r=el.getBoundingClientRect();if(r.top<h*0.94&&r.bottom>0){el.classList.add('is-in');return false}return true});
  }
  window.addEventListener('scroll',reveal,{passive:true});
  window.addEventListener('resize',reveal);
  reveal();
  setTimeout(reveal,300);

  // active nav
  var links=[].slice.call(nav.querySelectorAll('a[href^="#"]'));
  var secs=['about','principles','approach','service','works','contact'].map(function(id){return document.getElementById(id)}).filter(Boolean);
  function activeNav(){
    var mid=window.innerHeight*0.5,cur=null;
    secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)cur=s.id});
    links.forEach(function(l){l.classList.toggle('is-on',cur&&l.getAttribute('href')==='#'+cur)});
  }
  window.addEventListener('scroll',activeNav,{passive:true});activeNav();
})();

/* 메인 아카이브 masonry: 카드 높이만큼 grid-row를 차지하게 한다.
   표지 가장자리가 한 색(로고 시트 등)이면 잘라 내지 않고 그 색으로 카드를 채운다. */
(function(){
  var g=document.querySelector('.grid--home');if(!g)return;
  function edge(img){
    try{
      var w=48,h=Math.max(8,Math.round(48*img.naturalHeight/img.naturalWidth)),c=document.createElement('canvas');
      c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(img,0,0,w,h);
      var d=x.getImageData(0,0,w,h).data,px=[];
      for(var i=0;i<w;i++){px.push(i*4,((h-1)*w+i)*4)}
      for(var j=0;j<h;j++){px.push(j*w*4,(j*w+w-1)*4)}
      var s=[0,0,0];px.forEach(function(p){s[0]+=d[p];s[1]+=d[p+1];s[2]+=d[p+2]});
      var m=s.map(function(v){return v/px.length}),off=0;
      px.forEach(function(p){if(Math.abs(d[p]-m[0])+Math.abs(d[p+1]-m[1])+Math.abs(d[p+2]-m[2])>24)off++});
      return off/px.length<.04?'rgb('+m.map(Math.round).join(',')+')':null;
    }catch(e){return null}
  }
  function fit(a){
    var img=a.querySelector('.card__img img');if(!img||a.dataset.fit)return;
    var go=function(){var bg=edge(img);a.dataset.fit=bg?'pad':'crop';if(bg){a.classList.add('is-pad');a.style.setProperty('--bg',bg)}};
    img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true});
  }
  function lay(){
    var row=parseFloat(getComputedStyle(g).gridAutoRows)||4;
    g.querySelectorAll('.card').forEach(function(a){
      fit(a);a.style.gridRowEnd='auto';
      a.style.gridRowEnd='span '+Math.ceil(a.getBoundingClientRect().height/row);
    });
  }
  var t;function later(){clearTimeout(t);t=setTimeout(lay,60)}
  lay();addEventListener('resize',later);addEventListener('load',lay);
  if(document.fonts)document.fonts.ready.then(lay);
  new MutationObserver(later).observe(g,{childList:true});
})();
