(()=>{
const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const put=(s,t)=>q(s).textContent=t
const labels=['About','Work','Skills','Contact'], ids=['gate','pathways','lessons','eternity']
const projects=[
 ['ToolBox','Convert and manage files in one place','https://aadizztoolbox.vercel.app/'],
 ['SplitNGo','Plan a route with graph algorithms','https://splitngo.vercel.app/'],
 ['Scam Honeypot','Find payment clues in scam chats with AI','https://honeypot-omega.vercel.app/']
]
const email='addhiman6@gmail.com'
put('.pre-jp','AD');put('.pre-meta span','Loading portfolio')
put('.brand-tx b','ADITYA DHIMAN');put('.brand-tx i','FULL-STACK ENGINEER')
put('.word-fb','ADITYA');put('.hero-side .v','INDIA')
q('.hero .eyebrow').innerHTML='<span class="dot"></span> Kanpur, India'
all('.mask-line span').forEach((el,i)=>el.textContent=['Full-stack','engineer.',''][i])
put('.hero-sub','I’m Aditya Dhiman. I build web apps and AI tools.')
put('.peek-cap i','Selected work');put('.peek-cap b','02');q('.peek').ariaLabel='View selected work'
all('.nav-link').forEach((el,i)=>{el.setAttribute("aria-label",labels[i]);for(const child of el.children)child.textContent=labels[i]})
all('.chip').forEach((el,i)=>{
 el.querySelector('b').textContent=labels[i]
 el.querySelector('p').textContent=['Meet the developer','Three live projects','My toolkit','Get in touch'][i]
 el.tabIndex=0;el.setAttribute('role','link')
 el.onclick=()=>q('.nav-link[href="#'+ids[i]+'"]').click()
 el.onkeydown=e=>{if(e.key==='Enter')el.click()}
})
all('.sec-head').forEach((el,i)=>{
 el.firstElementChild.innerHTML='<b>0'+(i+1)+'</b> — '+['About me','Selected work','Skills'][i]
 el.lastElementChild.textContent=['プロフィール','作品','技術'][i]
})
put('#gate h2','I build the interface and the systems behind it.')
put('.gate-copy .lead','I’m Aditya Dhiman, a software developer based in Kanpur, India. I work across React interfaces, Node.js services and PostgreSQL databases.')
put('.gate-copy .body','My projects often start with a practical question. How do you find a better route through several stops? What can a suspicious chat reveal about a scam? Those questions became SplitNGo and Scam Honeypot.')
put('.arrowlink span','Explore my work')
q('.gate-stats').remove()
all('.card').forEach((el,i)=>{
 const [name,desc,url]=projects[i]
 el.querySelector('.card-lab b').textContent=name
 el.querySelector('.jp').textContent='↗'
 el.querySelector('.card-meta span').textContent=desc
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='visit';a.ariaLabel='Open '+name+' in a new tab';el.append(a)
})
put('#lessons h2','My development toolkit.')
put('.cur-head p','These are the tools I use to take a project from its first screen to a working application.')
const skills=[['React','I build reusable components and responsive interfaces.','UI'],['TypeScript','I use types to keep data consistent across an app.','Code'],['Node.js','I build APIs that connect the browser to backend services.','Server'],['PostgreSQL','I use Supabase and relational data to support apps like SplitNGo.','Data'],['Gemini AI','I use language models to extract payment details from suspicious messages.','AI']]
all('.les').forEach((el,i)=>['h3','p','.t'].forEach((s,j)=>el.querySelector(s).textContent=skills[i][j]))
put('.fin .eyebrow','04 — Contact');put('.fin h2','Let’s talk.')
put('.fin p','Have a project in mind or a question about my work? Email me.')
put('.cta span',email);q('.cta').href='mailto:'+email
put('.foot-brand p','Aditya Dhiman · Full-stack engineer in Kanpur, India.')
const lists=[labels.map((n,i)=>[n,'#'+ids[i]]),projects.map(([n,,u])=>[n,u]),[['GitHub','https://github.com/aadizzzz'],['LinkedIn','https://www.linkedin.com/in/aadizz8960/'],['Email','mailto:'+email],['Back to top','#top']]]
all('.foot-grid h4').forEach((h,i)=>{
 h.textContent=['Explore','Projects','Connect'][i]
 h.nextElementSibling.innerHTML=lists[i].map(([n,u])=>'<li><a data-cursor href="'+u+'" '+(u.startsWith('https')?'target="_blank" rel="noopener noreferrer"':'')+'>'+n+'</a></li>').join('')
})
q('.foot-base').innerHTML='<span>© 2026 Aditya Dhiman</span><span>Temple scene by <a href="https://threeui.com" target="_blank" rel="noopener">ThreeUI</a></span>'
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 gsap.registerPlugin(ScrollTrigger)
 // Fade only the daytime shadow as the chapter links leave the screen.
 const hero=q('#hero')
 ScrollTrigger.create({trigger:hero,start:'top top',end:'45% top',onUpdate:({progress:t})=>{
  hero.style.setProperty('--day-shade',String(1-t*t*(3-2*t)))
 }})
 for(const title of all('.card-lab b,.les h3')) gsap.from(title,{clipPath:'inset(0 100% 0 0)',duration:0.85,ease:'power3.out',scrollTrigger:{trigger:title,start:'top 94%',once:true}})
 for(const el of all('.les,.card-meta,.foot-grid>div')){
  gsap.from(el,{scrollTrigger:{trigger:el,start:'top 96%',end:'top 75%',scrub:0.35},opacity:0.15,y:22,ease:'none'})
 }
 gsap.to('.hero-top',{scrollTrigger:{trigger:'#hero',start:'top top',end:'70% top',scrub:true},y:-48,opacity:0,ease:'none'})
 document.fonts.ready.then(()=>ScrollTrigger.refresh())
}
})()

