function build(){
const fs=require('fs'),D=require('./assets/js/data'),P=D.personal
global.window={};require('./assets/js/projects')
const pages={index:"Home",about:"About",experience:"Experience",projects:"Projects",skills:"Skills",certifications:"Certifications",contact:"Contact",lab:"Security lab"}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const tags=a=>`<div class="tags">${a.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`
const list=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`
const resume=`<a class="btn" href="${P.resume}" download>Download résumé <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6"/></svg></a>`
const nav=Object.keys(pages).slice(0,6)
const links=`<a href="${P.github}">GitHub ↗</a><a href="${P.linkedin}">LinkedIn ↗</a>`
function page(id,body,title=pages[id],active=id){
const home=id==='index'
fs.writeFileSync(id+'.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Atharva Shastrakar</title>
<meta name="description" content="${esc(title)} · Atharva Shastrakar, cybersecurity analyst and full stack developer in Maharashtra, India."><meta name="theme-color" content="#080b0e"><link rel="stylesheet" href="assets/studio.css"><script defer src="assets/studio.js"></script>${id==='lab'?'<script defer src="assets/lab.js"></script>':''}</head>
<body class="${home?'home':''}"><header><a class="brand" href="index.html?v=2" aria-label="Atharva Shastrakar home"><svg width="59" height="38" viewBox="0 0 60 38" fill="currentColor"><path d="M0 34 17 4h7l6 23h13l2-5H34l-4-5 6-13h23l-4 7H41l-2 5h11l4 5-6 13H24l-5-20L8 34Z"/></svg></a>
<nav id="nav">${nav.map(k=>`<a ${active===k?'aria-current="page"':''} href="${k}.html${k==="index"?"?v=2":""}">${pages[k]}</a>`).join('')}</nav>
<a class="contact" href="contact.html">Contact <span>↗</span></a><button id="menu" aria-controls="nav" aria-expanded="false">Menu</button></header>
<main>${home?body:`<div class="intro"><small>${active==='projects'&&id!==active?'<a href="projects.html">← All projects</a>':'Atharva Shastrakar'}</small><h1>${esc(title)}<em>.</em></h1></div>${body}`}</main>
<footer><span class="location"><i></i>Maharashtra, IN <time></time></span>${links}<a href="lab.html">Security lab</a><button id="launch"><b>&gt;_</b> Terminal <kbd>/</kbd></button></footer>
<dialog aria-label="Portfolio terminal"><div class="row">atharva@portfolio<button id="close" aria-label="Close terminal">×</button></div><div id="history" aria-live="polite">Type help to see commands.</div><form id="shell"><label for="cmd">~ $</label><input id="cmd" autocomplete="off" autocapitalize="none" spellcheck="false"></form></dialog></body></html>`)
}
page('index',`<div class="hero"><section><small><i></i> Cybersecurity &amp; full stack development</small><h1>Atharva<br>Shastrakar<em>.</em></h1><p>I build web applications and security tools, from multilingual websites to software that protects company laptops.</p><div class="actions"><a class="btn primary" href="projects.html">View projects <span>→</span></a>${resume}</div></section><figure><canvas aria-hidden="true"></canvas><button id="motion" aria-label="Pause animation">Ⅱ</button></figure></div>`,P.title)
page('about',`<p class="lead">I’m Atharva, a cybersecurity analyst and full stack developer based in Maharashtra, India.</p><p>At APRI, I work on network monitoring and vulnerability assessments alongside web development. My projects range from a five-language corporate website to a laptop recovery system for IT teams.</p>${D.education.map(e=>`<article><small>${e.period}</small><h2>${e.degree}</h2><p>${e.institution} · ${e.minor}</p>${list(e.details)}<p>${e.rank}</p></article><article><h2>Cyber Warrior Club</h2><p>As club president, I organized competitions and workshops for 300+ participants and mentored 30+ members.</p></article>`).join('')}<div class="actions">${resume}<a href="experience.html">Experience →</a></div>`)
page('experience',D.experiences.map(e=>`<article><small>${e.period}${e.location?" · "+e.location:""}</small><h2>${e.role}</h2><h3>${esc(e.company)}</h3>${list(e.highlights)}${tags(e.technologies)}</article>`).join(''))
let groups=['All','Security','Full stack','Cloud']
page('projects',`<div class="filters">${groups.map((x,i)=>`<button data-filter="${i}" aria-pressed="${i===0}">${x}</button>`).join('')}</div><div class="grid">${D.projects.map((p,i)=>`<a class="card" data-group="${['adithyaone','storeratings','orangechat','votechain'].includes(p.id)?2:p.id==='awscloud'?3:1}" href="project-${p.id}.html"><small>${String(i+1).padStart(2,'0')} / ${esc(p.track)}</small><h2>${esc(p.name)} ↗</h2><p>${esc(p.teaser)}</p>${tags(p.tags)}</a>`).join('')}</div>`)
D.projects.forEach((p,i)=>{
const a=window.PROJECT_DETAILS[p.id],next=D.projects[(i+1)%D.projects.length]
page('project-'+p.id,`<p class="lead">${esc(a.description)}</p>${tags(a.stack)}<article><h2>Implementation</h2>${list(a.highlights)}</article><article><h2>Architecture</h2><pre tabindex="0">${esc(a.architecture.trimEnd())}</pre></article><div class="actions">${a.githubUrl?`<a class="btn" href="${a.githubUrl}">${a.githubUrl===P.github?'GitHub profile':'View source'} ↗</a>`:'Private repository'}${p.id==='cryptosuite'?'<a class="btn" href="lab.html">Try the lab</a>':''}<a href="project-${next.id}.html">Next · ${next.name} →</a></div>`,p.name,'projects')
})
page('skills',`<label>Find a skill<input type="search" id="find" placeholder="Search by tool, language or framework"></label><p hidden id="empty">No matching skills.</p>${D.skillsData.map(g=>`<article class="skills"><h2>${esc(g.category)}</h2>${g.skills.map(s=>`<details><summary>${esc(s.name)}</summary><p>${esc(s.desc)} ${s.appliedAt?'Used in '+esc(s.appliedAt)+'.':''}</p></details>`).join('')}</article>`).join('')}`)
page('certifications',`<div class="grid">${D.certificationsAndAwards.map(c=>`<section class="card"><small>${c.date}</small><h2>${c.title}</h2><h3>${c.issuer}</h3><p>${c.desc}</p></section>`).join('')}</div>`)
page('contact',`<div class="grid"><section><h2>Get in touch</h2><p>For cybersecurity and development roles, project enquiries or collaborations, email me directly or prepare a draft here. I’m open to cybersecurity and full stack roles.</p><a href="mailto:${P.email}">${P.email}</a><p><a href="tel:${P.phone}">${P.phone}</a></p><div class="actions">${links}</div></section><form id="mail" class="card"><label>Name<input name="sender" required maxlength="100"></label><label>Email<input type="email" name="email" required></label><label>Message<textarea name="message" required rows="5" maxlength="1400"></textarea></label><button class="btn primary">Open email draft ↗</button></form></div>`)
page('lab',fs.readFileSync('assets/lab.html','utf8').replace('<div class="nist" id="nist-list"></div>',D.nist.map(n=>`<article><h3>${n.name}</h3>${list(n.items)}</article>`).join('')))
}
build()

