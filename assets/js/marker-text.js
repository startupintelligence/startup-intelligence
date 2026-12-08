/* Kokonut UI Marker Text — framework-free adaptation. MIT-licensed reference. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const defaults = { highlight: '#facc15', underline: '#f97316', circle: '#2563eb', box: '#16a34a', strike: '#dc2626' };
  const speed = .9, highlightSpeed = 1.15, minMs = 260, maxMs = 820, lineGap = 60, markGap = 140;
  const ease = 'cubic-bezier(.45,.05,.25,1)', maskSpan = 20000;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const randFor = seed => { let n = seed; return () => { n++; const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }; };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) % 1000003; return h; };
  const r1 = n => Math.round(n * 10) / 10;
  const poly = pts => pts.map(([x,y],i) => `${i ? 'L':'M'}${r1(x)} ${r1(y)}`).join('');
  const length = pts => pts.slice(1).reduce((n,p,i) => n + Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);
  const sample = (n, fn) => Array.from({length:n+1},(_,i)=>fn(i/n));
  const wobble = (rand, amp) => { const p1=rand()*Math.PI*2,p2=rand()*Math.PI*2,f1=1+rand()*1.5,f2=3+rand()*3; return t=>amp*(.7*Math.sin(t*f1*Math.PI+p1)+.3*Math.sin(t*f2*Math.PI+p2)); };
  const pressure = (t,base) => base*(.45+.55*Math.sin((Math.min(1,t/.1)*Math.PI)/2))*(.55+.45*Math.min(1,(1-t)/.18));
  function outline(pts,widths){
    const left=[],right=[],last=pts.length-1;
    for(let i=0;i<=last;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(last,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,half=widths[i]/2,nx=-dy/len*half,ny=dx/len*half;left.push([pts[i][0]+nx,pts[i][1]+ny]);right.push([pts[i][0]-nx,pts[i][1]-ny]);}
    const end=r1(widths[last]/2),start=r1(widths[0]/2),back=right.reverse();
    return `${poly(left)}A${end} ${end} 0 0 0 ${r1(back[0][0])} ${r1(back[0][1])}${poly(back).replace('M','L')}A${start} ${start} 0 0 0 ${r1(left[0][0])} ${r1(left[0][1])}Z`;
  }
  function penStroke(pts,width,key,color){const widths=pts.map((_,i)=>pressure(i/(pts.length-1),width));return {key,shape:outline(pts,widths),pen:poly(pts),penWidth:width*4,length:length(pts),color,under:false,alpha:1};}
  function circleStroke(box,rand,width,key,color){
    const cx=(box.left+box.right)/2,cy=(box.top+box.bottom)/2,rx=(box.right-box.left)/2+8,ry=(box.bottom-box.top)/2+4,tilt=(rand()-.5)*6*Math.PI/180,start=-Math.PI*(.62+rand()*.12),sweep=Math.PI*2+.45+rand()*.2,drift=.05+rand()*.04,wave=wobble(rand,.025),steps=Math.max(48,Math.round((rx+ry)/3));
    const pts=sample(steps,t=>{const a=start+sweep*t,grow=1-drift/2+drift*t+wave(t),x=Math.cos(a)*rx*grow,y=Math.sin(a)*ry*grow;return [cx+x*Math.cos(tilt)-y*Math.sin(tilt),cy+x*Math.sin(tilt)+y*Math.cos(tilt)];});
    return penStroke(pts,width,key,color);
  }
  function boxStroke(box,rand,width,key,color){
    const px=5,py=3,c=[ [box.left-px-rand()*2,box.top-py+(rand()-.5)*2],[box.right+px+rand()*2,box.top-py+(rand()-.5)*2],[box.right+px+(rand()-.5)*2,box.bottom+py+rand()*2],[box.left-px+(rand()-.5)*2,box.bottom+py+rand()*2] ],pts=[];
    for(let side=0;side<4;side++){const a=c[side],b=c[(side+1)%4],bow=(rand()-.5)*3,len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len,steps=Math.max(6,Math.round(len/8));for(let s=side===0?0:1;s<=steps;s++){const t=s/steps,lift=Math.sin(t*Math.PI)*bow;pts.push([a[0]+(b[0]-a[0])*t+nx*lift,a[1]+(b[1]-a[1])*t+ny*lift]);}}
    const a=c[0],b=c[1],over=14/Math.hypot(b[0]-a[0],b[1]-a[1]);pts.push([a[0]+(b[0]-a[0])*over,a[1]+(b[1]-a[1])*over+1.5]);return penStroke(pts,width,key,color);
  }
  function strokesFor(el,rects,index){
    const type=el.dataset.mark||'highlight',color=el.dataset.markColor||defaults[type]||defaults.highlight,rand=randFor(hash((el.textContent||'')+index)),h=rects[0].bottom-rects[0].top,width=Number(el.dataset.strokeWidth)||Math.min(4.5,Math.max(1.6,h*.085));
    return rects.map((line,i)=>{
      const lh=line.bottom-line.top;
      if(type==='highlight'){
        const top=wobble(rand,.9),bottom=wobble(rand,.9),chisel=lh*.2,tilt=(rand()-.5)*Math.min(3,lh*.08),x0=line.left-3-rand()*2,x1=line.right+3+rand()*3,y0=line.top+lh*.08,y1=line.bottom-lh*.02,steps=Math.max(6,Math.round((x1-x0)/14));
        const edge=(y,wave,dx)=>sample(steps,t=>[x0+dx+(x1-x0)*t,y+wave(t)+tilt*(t-.5)]),upper=edge(y0,top,chisel*.5),lower=edge(y1,bottom,-chisel*.5).reverse(),mid=(y0+y1)/2,pen=[[x0-chisel,mid],[x1+chisel,mid+tilt*.5]];
        return {key:`${index}-${i}`,shape:`${poly(upper)}${poly(lower).replace('M','L')}Z`,pen:poly(pen),penWidth:lh*1.8,length:length(pen),color,under:true,alpha:.42};
      }
      if(type==='underline'||type==='strike'){
        const bow=(rand()-.5)*3,slope=(rand()-.5)*(type==='strike'?4:2.4),wave=wobble(rand,.5),x0=line.left-2-rand()*3,x1=line.right+2+rand()*4,y=type==='strike'?line.top+lh*.56:line.bottom+Math.max(1,lh*.04),steps=Math.max(8,Math.round((x1-x0)/6));
        return penStroke(sample(steps,t=>[x0+(x1-x0)*t,y+Math.sin(t*Math.PI)*bow+slope*(t-.5)+wave(t)]),width,`${index}-${i}`,color);
      }
      return type==='circle'?circleStroke(line,rand,width,`${index}-${i}`,color):boxStroke(line,rand,width,`${index}-${i}`,color);
    });
  }
  function svgEl(name,attrs={}){const e=document.createElementNS(NS,name);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));return e;}
  document.querySelectorAll('[data-marker-text]').forEach((root,rootIndex)=>{
    if(root.dataset.markerReady==='true')return;root.dataset.markerReady='true';root.classList.add('marker-text-root');
    const marks=[...root.querySelectorAll('[data-mark]')];if(!marks.length)return;
    const under=svgEl('svg',{class:'marker-layer marker-layer-under',width:1,height:1,'aria-hidden':'true'}),over=svgEl('svg',{class:'marker-layer marker-layer-over',width:1,height:1,'aria-hidden':'true'});root.prepend(under);root.append(over);
    let strokes=[],drawn=false,armed=false,doneTimer=0;const replay=root.querySelector('[data-marker-replay]');
    function measure(){
      const origin=root.getBoundingClientRect(),next=[];let clock=0;
      marks.forEach((el,index)=>{const rects=[...el.getClientRects()].filter(r=>r.width>1).map(r=>({left:r.left-origin.left,top:r.top-origin.top,right:r.right-origin.left,bottom:r.bottom-origin.top}));if(!rects.length)return;
        const made=strokesFor(el,rects,index),v=el.dataset.mark==='highlight'?1.15:.9;
        made.forEach((s,i)=>{s.delay=clock;s.duration=Math.min(820,Math.max(260,s.length/v));next.push(s);clock+=s.duration+(i<made.length-1?60:0);});clock+=markGap;
      });strokes=next;render();
    }
    function render(){under.replaceChildren();over.replaceChildren();strokes.forEach((s,i)=>{
      const layer=s.under?under:over,id=`marker-${rootIndex}-${i}`,mask=svgEl('mask',{id,maskUnits:'userSpaceOnUse',x:-maskSpan/2,y:-maskSpan/2,width:maskSpan,height:maskSpan});
      const pen=svgEl('path',{d:s.pen,fill:'none',stroke:'white','stroke-width':s.penWidth,'stroke-linecap':s.under?'butt':'round','stroke-linejoin':'round','stroke-dasharray':s.length+1,'stroke-dashoffset':s.length+1,'class':'marker-pen','data-stroke-index':i});
      mask.append(pen);
      const ink=svgEl('path',{d:s.shape,fill:s.color,'fill-opacity':s.alpha,mask:`url(#${id})`});layer.append(mask,ink);
    });}
    function animate(){armed=true;const pens=[...root.querySelectorAll('.marker-pen')].sort((a,b)=>Number(a.dataset.strokeIndex)-Number(b.dataset.strokeIndex));pens.forEach((pen)=>{const s=strokes[Number(pen.dataset.strokeIndex)];if(reduced){pen.setAttribute('stroke-dashoffset','0');return;}pen.style.transition=`stroke-dashoffset ${s.duration}ms ${ease} ${s.delay}ms`;requestAnimationFrame(()=>pen.setAttribute('stroke-dashoffset','0'));});clearTimeout(doneTimer);doneTimer=setTimeout(()=>{root.classList.add('marker-text-drawn');if(replay)replay.hidden=false;root.dispatchEvent(new CustomEvent('markertext:drawn'));},reduced?0:strokes.reduce((n,s)=>Math.max(n,s.delay+s.duration),0));}
    function reveal(){if(drawn)return;drawn=true;armed=false;render();requestAnimationFrame(()=>requestAnimationFrame(animate));}
    function reset(){clearTimeout(doneTimer);drawn=false;armed=false;root.classList.remove('marker-text-drawn');if(replay)replay.hidden=true;render();requestAnimationFrame(()=>requestAnimationFrame(()=>{drawn=true;animate();}));}
    if(replay)replay.addEventListener('click',reset);
    measure();const remeasure=()=>{measure();if(drawn){armed=false;requestAnimationFrame(()=>requestAnimationFrame(animate));}};if('ResizeObserver'in window)new ResizeObserver(remeasure).observe(root);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(remeasure);
    if(reduced||!('IntersectionObserver'in window))reveal();else{const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){reveal();io.disconnect();}},{threshold:.6});io.observe(root);}
  });
})();
