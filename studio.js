import {AiConnect,runConversation,finalAnswer} from '@tensorpass/aiconnect'
import {createIcons,Send,LayoutGrid,CalendarDays,Bookmark,Plug,SlidersHorizontal,Lightbulb,Sparkles,FileText,Trash2,Copy,CalendarPlus,X,Clapperboard,Camera,Play} from 'lucide'
const $=s=>document.querySelector(s)
const buttons=[...document.querySelectorAll('nav button')]
const output=$('#output'),topic=$('#topic'),dialog=$('dialog'),date=$('dialog input')
const modes=[
 ['Instagram caption','caption','camera','linear-gradient(35deg,#ffb43e,#f42570,#8036e2)','Write a punchy opening line, a short story, one specific CTA and three relevant hashtags.'],
 ['Reel script','script','clapperboard','#884ddf','Write a 30-second script with timecodes, shot direction, spoken lines, screen text and a closing CTA. Hook in two seconds.'],
 ['YouTube ideas','ideas','play','#ef3039','Propose five distinct video titles, each with a thumbnail concept, opening hook and viewer payoff.'],
 ['LinkedIn post','post','in','#1174bf','Write a professional first-person post under 180 words with a clear insight, practical takeaways and a discussion question.'],
 ['Content calendar','calendar','calendar-days','#278d79','Plan seven consecutive days starting on the given date. For each show date, channel, format, hook, CTA and success metric. Alternate discovery, education and conversion.']
]
let mode=0,timer,controller
const drafts=modes.map(()=>''),formats=modes.map(([title,,icon,bg],i)=>{
 const button=document.createElement('button')
 button.innerHTML='<span class="badge" style="--bg:'+bg+'">'+(icon==='in'?'in':'<i data-lucide="'+icon+'"></i>')+'</span>'+title
 button.onclick=()=>select(i)
 $('#formats').append(button)
 return button
})
createIcons({icons:{Send,LayoutGrid,CalendarDays,Bookmark,Plug,SlidersHorizontal,Lightbulb,Sparkles,FileText,Trash2,Copy,CalendarPlus,X,Clapperboard,Camera,Play}})
function notify(message){
 const el=$('[role=status]')
 el.textContent=message;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,5000)
}
function refresh(){
 drafts[mode]=output.value
 $('#count').textContent=Array.from(output.value).length+' characters'
 $('#empty').hidden=!!output.value||!!controller
 for(const id of ['copy','save','plan','clear'])$('#'+id).disabled=!output.value.trim()||!!controller
}
function select(i){
 mode=i
 formats.forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})
 $('#generate span').textContent='Generate '+modes[i][1]
 $('#empty b').textContent='Your '+modes[i][1]+' will appear here'
 output.value=drafts[i];refresh()
}
select(0)
output.oninput=refresh
$('#example').onclick=()=>{
 topic.value='Launch a weekly series showing how TensorPass AI Connect lets visitors use their own AI account. Invite people to try the first demo and suggest a use case.'
 $('#audience').value='Independent creators building their first AI tools'
}
function modal(title,message,action,callback,calendar=false,link=''){
 $('dialog h2').textContent=title;$('dialog p').textContent=message
 date.hidden=!calendar;date.value=today()
 const a=$('dialog a');a.hidden=!link;a.href=link
 const ok=$('dialog .primary');ok.textContent=action
 ok.onclick=()=>{if(calendar&&!date.value)return date.focus();dialog.close();callback()}
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
$('#clear').onclick=()=>modal('Clear output?','Unsaved edits in this format will be lost.','Clear',()=>{output.value='';refresh()})
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(output.value);notify('Copied')}
 catch{output.select();notify('Text selected. Use your device’s copy command.')}
}
function today(){
 const d=new Date()
 return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const key='creatorpilot.v1'
function read(){
 try{return JSON.parse(localStorage.getItem(key)||'[]')}
 catch{notify('Browser storage unavailable. Copy your work before leaving.');return null}
}
function persist(rows){
 try{localStorage.setItem(key,JSON.stringify(rows));return true}
 catch{notify('Unable to save. Check your browser storage.');return false}
}
function save(day=''){
 const rows=read()
 if(!rows)return
 const item={id:crypto.randomUUID(),text:output.value,topic:topic.value,mode,day}
 if(persist([item,...rows]))notify(day?'Added to calendar for '+day:'Saved on this browser')
}
$('#save').onclick=()=>save()
$('#plan').onclick=()=>modal('Add to calendar','Choose a date for this draft. This is a reminder in your planner only.','Add to calendar',()=>save(date.value),true)
function show(page){
 buttons.forEach((b,i)=>b.classList.toggle('active',page===i))
 $('#studio').hidden=page!==0;$('#library').hidden=!page
 if(!page)return
 $('#library h1').textContent=buttons[page].textContent
 const list=$('#list');list.replaceChildren()
 const rows=read()
 if(!rows)return
 const entries=page===1?rows.filter(x=>x.day).sort((a,b)=>a.day.localeCompare(b.day)):rows
 $('#library p').textContent=entries.length?'Stored in this browser only.':page===1?'No dates planned yet. Use Plan in the studio to add a draft.':'No saved drafts yet. Write or generate something in the studio, then choose Save.'
 for(const entry of entries){
 const box=document.createElement('div');box.className='entry'
 box.innerHTML='<div class="row"><b></b><button>Open copy</button><button>Change date</button><button>Delete</button></div>'
 box.querySelector('b').textContent=[entry.day,modes[entry.mode][0]].filter(Boolean).join(' · ')
 box.append(entry.text);list.append(box)
 const [open,schedule,del]=box.querySelectorAll('button')
 open.onclick=()=>{
 const restore=()=>{drafts[entry.mode]=entry.text;topic.value=entry.topic;select(entry.mode);show(0)}
 if(drafts[entry.mode]||topic.value)modal('Open a copy?','This replaces the current topic and output for this format.','Open copy',restore)
 else restore()
 }
 const change=remove=>{
 const latest=read()
 if(latest&&persist(remove?latest.filter(x=>x.id!==entry.id):latest.map(x=>x.id===entry.id?{...x,day:date.value}:x)))show(page)
 }
 schedule.onclick=()=>{modal('Plan a date','Choose a day for this saved draft.','Save date',()=>change(false),true);date.value=entry.day||today()}
 del.onclick=()=>modal('Delete saved draft?','This removes it from Saved and Calendar.','Delete',()=>change(true))
 }
}
buttons.forEach((button,i)=>button.onclick=()=>show(i))
const client=new AiConnect()
function status(state){
 $('#connect span').textContent=state.status==='connected'?'Connected · '+state.providerName:state.status==='connecting'?'Connecting…':'Connect AI'
 $('#connect').disabled=state.status==='connecting'||!!controller
}
client.subscribe(status);status(client.state)
async function connect(){
 try{
 if(client.state.status==='connected')return modal('Connected to '+client.state.providerName,'Your brief goes to your chosen AI account when you generate.','Disconnect',()=>client.disconnect().catch(e=>notify(e.message)))
 await client.connect()
 const state=client.state
 if(state.status==='noWallet')modal('Connect with TensorPass','Install AI Wallet, link a free AI account, then return and refresh this page. You can also write and plan manually.','Try again',connect,false,client.installUrl)
 else if(state.status!=='connected')notify(state.message||'Connection was not approved.')
 else notify('Connected. Choose Generate to send your brief.')
 }catch(e){notify(e.message)}
}
$('#connect').onclick=connect
$('form').onsubmit=event=>{
 event.preventDefault()
 if(controller)return controller.abort()
 if(!topic.value.trim())return topic.focus()
 if(client.state.status!=='connected')return connect()
 if(output.value.trim())modal('Generate a new version?','A successful response replaces the current output. Save it first if needed.','Generate',()=>generate())
 else generate()
}
$('#batch').onclick=()=>{
 if(!topic.value.trim()){topic.focus();return notify('Enter a topic or try the example first.')}
 if(client.state.status!=='connected')return connect()
 modal('Generate all five formats?', 'This sends your brief to your connected account five times, using its quota. Successful responses replace the corresponding studio drafts. Save any edits first.', 'Run five requests',()=>generate(true))
}
async function generate(batch=false){
 const state=client.state
 if(state.status!=='connected')return connect()
 controller=new AbortController()
 const start=mode
 const report=$('#report')
 report.replaceChildren()
 report.hidden=false
 const jobs=(batch?[0,1,2,3,4]:[mode]).map(index=>{
 const row=document.createElement('div')
 report.append(row)
 const note=value=>row.textContent=modes[index][0]+' · '+value
 note('Queued')
 return {index,note}
 })
 output.readOnly=true;status(state)
 const controls=[...buttons,...formats,$('#batch'),...document.querySelectorAll('form input,form select,form textarea,#example')]
 controls.forEach(b=>b.disabled=true)
 let stopped=false
 const stop=()=>{stopped=true;controller?.abort()}
 const submit=$('form').onsubmit
 $('form').onsubmit=e=>{e.preventDefault();stop()}
 try{
 for(const {index,note} of jobs){
 if(stopped){note('Skipped');continue}
 controller=new AbortController()
 const previous=drafts[index]
 select(index)
 output.value=''
 note('Requesting…')
 $('#generate span').textContent='Stop generation'
 output.placeholder='Waiting for '+state.providerName+'…'
 const timeout=setTimeout(()=>controller.abort(),120000)
 try{
 const messages=await runConversation({session:state.session,signal:controller.signal,
 messages:[{role:'system',content:'You are a social media strategist. Produce ready-to-use plain text only. Never invent testimonials, metrics or product claims. '+modes[mode][4]},
 {role:'user',content:JSON.stringify({topic:topic.value,audience:$('#audience').value,tone:$('#tone').value,goal:$('#goal').value,startDate:today()})}],
 onText:delta=>output.value+=delta})
 const result=finalAnswer(messages)?.content
 if(!result?.trim())throw Error('No text returned. Try a shorter brief.')
 output.value=result
 note('Received '+Array.from(result).length+' characters')
 }catch(e){
 output.value=previous
 note(stopped?'Stopped':controller.signal.aborted?'Timed out':'Failed · '+(e.message||'No response'))
 if(client.state.status!=='connected')stopped=true
 }
 finally{
 clearTimeout(timeout);drafts[index]=output.value
 }
 }
 }finally{
 $('form').onsubmit=submit
 controller=null;output.readOnly=false;output.placeholder=''
 controls.forEach(b=>b.disabled=false);select(start);status(client.state)
 }
}

// Draw a striped sun behind layers of topographic contour lines.
const canvas=$('canvas'),ctx=canvas.getContext('2d')
canvas.width=2000;canvas.height=320
ctx.scale(2,2)
const glow=ctx.createRadialGradient(785,96,20,785,96,230)
glow.addColorStop(0,'#fb583e66');glow.addColorStop(1,'#fb583e00')
ctx.fillStyle=glow;ctx.fillRect(0,0,1000,160)
ctx.save();ctx.beginPath();ctx.arc(785,84,58,0,Math.PI*2);ctx.clip()
const sun=ctx.createLinearGradient(0,25,0,135)
sun.addColorStop(0,'#ffcb89');sun.addColorStop(1,'#ff4c36')
ctx.fillStyle=sun;ctx.fillRect(720,20,130,48)
for(let y=68;y<140;y+=6)ctx.fillRect(720,y,130,5-(y-68)/16)
ctx.restore()
for(let layer=0;layer<3;layer++){
 for(let i=0;i<36;i++){
 ctx.beginPath()
 for(let x=300;x<=1000;x+=2){
 const y=94+layer*22+i*2.6+Math.sin(x*.015+layer*2+i*.035)*22+Math.cos(x*.036+layer+i*.035)*7-34*Math.exp(-((x-925)**2)/2500)
 ctx.lineTo(x,y)
 }
 ctx.strokeStyle=['#a54b50','#ef6851','#ffa36c'][layer];ctx.lineWidth=.75;ctx.stroke()
 if(!i){ctx.lineTo(1000,190);ctx.lineTo(300,190);ctx.fillStyle='#151015';ctx.fill()}
 }
}
ctx.globalCompositeOperation='destination-in'
for(const [x,y,stops] of [[1000,0,[[0,0],[.36,0],[.62,1],[.93,1],[1,0]]],[0,160,[[0,1],[.77,1],[1,0]]]]){
 const mask=ctx.createLinearGradient(0,0,x,y)
 for(const [p,v] of stops)mask.addColorStop(p,'rgba(0,0,0,'+v+')')
 ctx.fillStyle=mask;ctx.fillRect(0,0,1000,160)
}
