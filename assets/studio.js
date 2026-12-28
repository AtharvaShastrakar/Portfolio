(function studio(){
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const map={home:'index',about:'about',projects:'projects',experience:'experience',skills:'skills',certs:'certifications',certifications:'certifications',contact:'contact',lab:'lab'}
let hash=location.hash.slice(1)
if($('.hero')&&Object.hasOwn(map,hash))location.replace(map[hash]+'.html')
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST'}
clock();setInterval(clock,15000)
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
all('[data-filter]').forEach(b=>b.onclick=()=>{
 all('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 all('[data-group]').forEach(x=>x.hidden=b.dataset.filter!=='0'&&x.dataset.group!==b.dataset.filter)
})
if($('#find'))$('#find').oninput=e=>{
 all('details').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()))
 all('.skills').forEach(x=>x.hidden=!x.querySelector('details:not([hidden])'))
 $('#empty').hidden=!!$('details:not([hidden])')
}
if($('#mail'))$('#mail').onsubmit=e=>{
 e.preventDefault();let f=new FormData(e.target)
 location.href=$('a[href^="mailto:"]').href+'?subject='+encodeURIComponent('Portfolio enquiry from '+f.get('sender'))+'&body='+encodeURIComponent(f.get('message')+'\n\n'+f.get('sender')+'\n'+f.get('email'))
}
const term=$('dialog'),log=$('#history')
$('#launch').onclick=()=>{term.showModal();$('#cmd').focus()}
$('#close').onclick=()=>term.close()
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!term.open&&!e.target.matches('input,textarea,select')){e.preventDefault();$('#launch').click()}
 if(e.key==='Escape'&&$('nav.open'))$('#menu').click()
})
$('#shell').onsubmit=e=>{
 e.preventDefault();const input=$('#cmd'),v=input.value.trim().toLowerCase();input.value=''
 if(!v)return
 if(Object.hasOwn(map,v)){location.href=map[v]+'.html'+(v==='home'?'?v=2':'');return}
 if(v==='exit')return term.close()
 if(v==='clear'){log.textContent='';return}
 if(v==='resume'){const a=document.createElement('a');a.href='assets/documents/Atharva_Dnyaneshwar_Shastrakar_Resume.pdf';a.download='';a.click()}
 const commands={help:'home  about  experience  projects  skills  certifications  contact  lab\nwhoami  resume  clear  exit',whoami:'Atharva Shastrakar · Cybersecurity Analyst & Full Stack Developer',resume:'Downloading résumé…'}
 log.textContent+='\n~ $ '+v+'\n'+(Object.hasOwn(commands,v)?commands[v]:'Unknown command. Type help.')
 log.scrollTop=log.scrollHeight
}
const canvas=$('canvas')
if(!canvas)return
const ctx=canvas.getContext('2d'),tau=Math.PI*2,{sin,cos}=Math
let t=0,last=0,x=0,y=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const curve=u=>[sin(u)+2*sin(2*u),cos(u)-2*cos(2*u),-sin(3*u)]
const rings=Array.from({length:320},(_,i)=>{
 const u=i*tau/320,c=curve(u),d=curve(u+.001).map((v,k)=>v-c[k])
 const a=Math.atan2(d[1],d[0]),b=Math.atan2(d[2],Math.hypot(d[0],d[1]))
 return Array.from({length:56},(_,j)=>{
 const q=j*tau/56,r=.64+.07*sin(3*u),m=r*cos(q),n=r*sin(q)
 return [c[0]-sin(a)*m-cos(a)*sin(b)*n,c[1]+cos(a)*m-sin(a)*sin(b)*n,c[2]+cos(b)*n]
 })
})
function frame(){
 const w=canvas.width,ang=t*.13+.28,tilt=.49+y*.35+.18*sin(t*.26),yaw=x*.4+.23*sin(t*.29)
 ctx.clearRect(0,0,w,w)
 ctx.save();ctx.translate(w/2,w*.49);ctx.scale(w/800,w/800)
 ctx.strokeStyle='#79989355';ctx.lineWidth=1;ctx.setLineDash([3,9])
 ctx.beginPath();ctx.arc(0,0,342,0,tau);ctx.stroke();ctx.setLineDash([])
 for(let k=0;k<4;k++){ctx.rotate(tau/4);ctx.strokeStyle='#80e8d877';ctx.beginPath();ctx.moveTo(334,0);ctx.lineTo(350,0);ctx.moveTo(342,-8);ctx.lineTo(342,8);ctx.stroke()}
 ctx.rotate(ang)
 const slices=rings.map((ring,i)=>{
 let z=0
 const pts=ring.map(([a,b,c])=>{
 const A=a*cos(yaw)+c*sin(yaw),C=c*cos(yaw)-a*sin(yaw),B=b*cos(tilt)-C*sin(tilt),Z=b*sin(tilt)+C*cos(tilt)
 z+=Z;let s=89*(1+Z*.048);return [A*s,B*s,Z]
 })
 return {pts,z:z/56,i}
 })
 const sorted=slices.slice().sort((a,b)=>a.z-b.z)
 for(const {pts,i,z} of sorted){
 const prev=slices[(i+319)%320].pts
 ctx.beginPath();for(const [a,b] of pts)ctx.lineTo(a,b);ctx.closePath()
 ctx.fillStyle='rgba(3,21,24,.11)';ctx.fill()
 ctx.lineWidth=i%8===0?1.9:1
 ctx.strokeStyle=`hsla(${169-z*7},91%,${54+z*10}%,${.43+z*.13})`;ctx.stroke()
 ctx.beginPath()
 pts.forEach(([a,b,Z],j)=>{if(j%2===0&&Z>z){ctx.moveTo(a,b);ctx.lineTo(...prev[j].slice(0,2))}})
 ctx.strokeStyle='#9fffe499';ctx.lineWidth=.85;ctx.stroke()
 }
 ctx.restore()
}
function resize(){canvas.width=canvas.height=Math.min(1450,canvas.clientWidth*devicePixelRatio);frame()}
new ResizeObserver(resize).observe(canvas)
canvas.onpointermove=e=>{if(!paused){x=e.offsetX/canvas.clientWidth-.5;y=e.offsetY/canvas.clientHeight-.5}}
function loop(now){if(paused)return;if(now-last>45){t+=Math.min(.09,(now-last)/1000);last=now;frame()}requestAnimationFrame(loop)}
function sync(){$('#motion').textContent=paused?'▶':'Ⅱ';$('#motion').setAttribute('aria-label',paused?'Play animation':'Pause animation');if(!paused)requestAnimationFrame(loop)}
$('#motion').onclick=()=>{paused=!paused;sync()};sync()
})()
