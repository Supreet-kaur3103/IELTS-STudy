(()=>{
 const ns='http://www.w3.org/2000/svg',cache=new Map()
 let tool='answer',last=null,ownerKey=null
 const bar=document.createElement('div')
 bar.id='inkTools';bar.hidden=true
 bar.innerHTML='<div id="jot" hidden><b>Scratchpad · temporary</b><div id="padPaper"></div></div><div id="inkRow"><button data-mode="answer">Answer</button><button data-mode="pen">Pen</button><button data-mode="high">Highlight</button><button id="backInk">Undo</button><button id="noteInk">Notes</button><button id="clearInk">Clear</button><button id="hideInk" aria-label="Close tools">×</button></div><small>Draw on question text. Use Scribble in answer boxes. Marks disappear on reload.</small>'
 document.body.append(bar)
 function choose(mode){
  tool=mode;document.body.classList.toggle('inking',mode!=='answer'&&!bar.hidden)
  bar.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('on',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode))})
 }
 function open(){bar.hidden=false;document.body.classList.add('withTools');choose('high')}
 function hide(){bar.hidden=true;document.body.classList.remove('withTools');choose('answer')}
 function sheet(el,key){
  if(el.querySelector('svg'))return
  el.classList.add('inkZone')
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 1000 1000');svg.setAttribute('preserveAspectRatio','none')
  el.append(svg)
  const strokes=cache.get(key)||[];cache.set(key,strokes)
  const draw=s=>{
   const p=document.createElementNS(ns,'path')
   for(const [k,v] of Object.entries({d:s.d,fill:'none',stroke:s.h?'#ffca00':'#253be3','stroke-opacity':s.h?0.42:1,'stroke-width':s.h?16:2.6,'stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'}))p.setAttribute(k,v)
   svg.append(p);return p
  }
  strokes.forEach(draw)
  let pen=null,path,stroke,box
  const point=e=>Math.round(1000*(e.clientX-box.left)/box.width)+' '+Math.round(1000*(e.clientY-box.top)/box.height)
  svg.onpointerdown=e=>{
   if(pen!==null||e.pointerType==='touch'||e.button!==0)return
   e.preventDefault();e.stopPropagation();box=svg.getBoundingClientRect()
   pen=e.pointerId;svg.setPointerCapture(pen)
   stroke={d:'M'+point(e)+'l0.1 0',h:tool==='high'&&el.id!=='padPaper'}
   path=draw(stroke);strokes.push(stroke);last={svg,strokes}
  }
  svg.onpointermove=e=>{if(e.pointerId===pen){stroke.d+='L'+point(e);path.setAttribute('d',stroke.d)}}
  svg.onlostpointercapture=()=>pen=null
  svg.onclick=e=>{e.preventDefault();e.stopPropagation()}
 }
 sheet($('#padPaper'),'pad')
 bar.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode))
 $('#hideInk').onclick=hide
 $('#noteInk').onclick=()=>{$('#jot').hidden=!$('#jot').hidden}
 $('#backInk').onclick=()=>{if(last?.svg.isConnected){last.strokes.pop();last.svg.lastChild?.remove()}}
 $('#clearInk').onclick=()=>{if(!confirm('Clear all temporary marks and scratchpad notes in this tab?'))return;for(let v of cache.values())v.length=0;document.querySelectorAll('.inkZone svg').forEach(e=>e.replaceChildren());last=null}
 function mount(){
  const zones=main.querySelectorAll('[data-ink]')
  if(!zones.length){hide();return}
  const group=$('#mtime')?'mock'+activeMock?.start+'-'+stage:$('#remaining')?'daily'+d:'lesson'+d+'-'+s
  if(ownerKey!==group){hide();ownerKey=group}
  const toggle=document.createElement('button');toggle.type='button';toggle.textContent='✎ Pencil';toggle.onclick=()=>bar.hidden?open():hide()
  if($('.timerbar'))$('.timerbar').prepend(toggle);else main.prepend(toggle)
  zones.forEach((el,i)=>sheet(el,group+'-'+i+'-'+el.textContent))
 }
 new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&n.tagName!=='BUTTON')))mount()}).observe(main,{childList:true})
})()
