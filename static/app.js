const $=id=>document.getElementById(id)
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
let ws,me=JSON.parse(sessionStorage.getItem('sb')||'null'),last,timer,finaleTimer,lastState,finale=0
$('code').value=new URLSearchParams(location.search).get('c')||''
function connect(first){
  if(ws){ws.onclose=null;ws.close()}
  ws=new WebSocket(location.origin.replace('http','ws')+'/ws')
  ws.onopen=()=>ws.send(JSON.stringify(first))
  ws.onmessage=e=>{
    const s=JSON.parse(e.data)
    if(s.type=='error'){$('err').textContent=s.message;if(s.fatal){me=null;sessionStorage.removeItem('sb');if(last)setTimeout(()=>location.reload(),2000)}return}
    me={type:'join',code:s.code,name:s.you.name,token:s.you.token}
    sessionStorage.setItem('sb',JSON.stringify(me))
    render(s)
  }
  ws.onclose=()=>{if(me){$('err').textContent='Reconnecting…';setTimeout(()=>connect(me),1500)}}
}
function enter(type){connect({type,name:$('name').value,code:$('code').value})}
const send=m=>{if(ws.readyState!=1)return;$('err').textContent='';ws.send(JSON.stringify(m))}
const draft=()=>send({type:'draft',word:$('w').value,pick:$('p').value})
const list=items=>`<ul>${items.map(i=>`<li>${i}</li>`).join('')}</ul>`
const button=(label,msg)=>`<button onclick='send(${JSON.stringify(msg)})'>${label}</button>`
const initial=name=>`<span class="face">${esc([...name][0]||'')}</span>`
const boards=s=>s.boards.map((b,i)=>{
  const top=Math.max(1,...b.map(p=>p.score))
  return `<h4>${s.boards.length>1?'Table '+(i+1):'Scores'}</h4><ul class="board">`+b.map((p,n)=>
    `<li style="--w:${p.score/top*100}%"><em>${n+1}</em>${initial(p.name)}<span class="who">${esc(p.name)}${p.bot?' <small>bot</small>':''}</span><b>${p.score}</b></li>`).join('')+'</ul>'
}).join('')
const cards=(s,fresh)=>{
  const count={}
  s.reveal.forEach(r=>count[r.key]=(count[r.key]||0)+1)
  // a heartbeat first, then the cards appear one by one
  const beat=fresh?'<div class="beat" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-9.5-9C1 8.5 3 5 6.5 5 9 5 11 6.5 12 8c1-1.5 3-3 5.5-3C21 5 23 8.5 21.5 12 19 16.6 12 21 12 21z"/></svg></div>':''
  return beat+`<div class="cards${fresh?' fresh':''}">`+s.reveal.map((r,n)=>
    `<div class="card${count[r.key]>1?' match':''}" style="--d:${2.6+n*.8}s">${initial(r.name)}<div><small>${esc(r.name)} · ${r.pick?'picked '+esc(r.pick):'no pick'}</small><strong>${esc(r.word)}</strong>${count[r.key]>1?'<i>Same pinch!</i>':''}</div><b>+${r.points}</b></div>`).join('')+'</div>'
}
const CUP=`<svg viewBox="0 0 100 100"><path fill-rule="evenodd" fill="url(#gold)" stroke="#a87900" stroke-width="2" d="M28 10H72V22H90Q90 46 68 48Q62 58 55 60V74H68V90H32V74H45V60Q38 58 32 48Q10 46 10 22H28ZM18 30Q20 38 29 40L28 30ZM82 30H72L71 40Q80 38 82 30Z"/></svg>`

// Finish: 0 winner, 1 nickname spin, 2 nickname shown, 3 twin spin, 4 twin shown with boards
function nextFinale(){finale++;render(lastState)}
function spin(s){
  if(!$('slot'))return
  const nick=finale==1
  const pool=nick?s.words:s.players.map(p=>p.name).filter(n=>n!=s.you.name)
  const items=pool.length?pool:['?']
  const final=nick?s.nickname:s.twin
  const ms=nick?2600:2800
  const t0=Date.now()
  let i=0
  clearTimeout(finaleTimer)
  if(nick)sfx.drum(ms/1000)
  const step=()=>{
    const slot=$('slot')
    if(!slot)return
    const elapsed=Date.now()-t0
    if(elapsed>=ms){
      slot.textContent=final
      if(nick){sfx.win()}else{sfx.win();sfx.confetti(140)}
      finaleTimer=setTimeout(nextFinale,1000)
      return
    }
    slot.textContent=items[i++%items.length]
    slot.classList.remove('bump');void slot.offsetWidth;slot.classList.add('bump')
    sfx.blip()
    finaleTimer=setTimeout(step,60+elapsed*.08)
  }
  step()
}
// A short "Round N" banner when each new question starts. The clock keeps running under it.
function splash(s){
  const d=document.createElement('div')
  d.className='splash'
  d.innerHTML=`<small>Stage ${s.stage}</small><strong>Round ${s.round}</strong>`
  document.body.append(d)
  setTimeout(()=>d.remove(),1200)
}
// Each letter pops in one after another
const letters=t=>[...t].map((c,i)=>`<span style="animation-delay:${i*.06}s">${c===' '?'&nbsp;':esc(c)}</span>`).join('')
function leave(){
  send({type:'leave'})
  me=null
  sessionStorage.removeItem('sb')
  setTimeout(()=>location.href=location.pathname,300)
}
function finaleView(s){
  const cup=`<div class="cup" aria-hidden="true">${CUP}</div><h3 class="winner">${esc(s.champion)} wins</h3>`
  const nick=`<div class="nick"><small>Your office nickname</small><h3>${letters(s.nickname)}</h3><p>${esc(s.nickInfo)}</p></div>`
  const twin=s.twin?`<div class="twin"><small>Your office twin</small><h3>${esc(s.twin)}</h3></div>`:'<p class="none">No twin this time. You were one of a kind.</p>'
  const again=(s.you.host?button('Play again',{type:'again'}):'<p class="none">Waiting for the host to play again.</p>')+
    '<button class="link" onclick="leave()">Leave game</button>'
  if(finale==0)return cup+`<button onclick="nextFinale()">Find my office twin</button>`
  if(finale==1)return `<h3 class="step">Working out your nickname</h3><div class="slot"><strong id="slot"></strong></div>`
  if(finale==2)return nick+(s.twin?`<button onclick="nextFinale()">Reveal my twin</button>`:twin+boards(s)+again)
  if(finale==3)return `<h3 class="step">Finding your twin</h3><div class="slot"><strong id="slot"></strong></div>`
  return `<p class="recap">Winner: <b>${esc(s.champion)}</b></p>`+nick+twin+boards(s)+again
}

function render(s){
  lastState=s
  if(s.phase!='done')finale=0
  const key=[s.phase,s.stage,s.round,s.you.submitted].join()
  if(s.phase=='answer'&&key==last){$('err').textContent='';return}
  const same=key==last,open=same&&document.querySelector('details')?.open
  const kept=same?[...document.querySelectorAll('#a,#b')].map(e=>[e.id,e.value]):[]
  last=key
  $('err').textContent=''
  clearInterval(timer)
  clearTimeout(finaleTimer)
  scene(s.phase=='answer'||s.phase=='reveal'?s.prompt:'')
  let h=''
  const fuse=s.phase=='answer'?`<div class="fuse"><i style="animation-duration:${s.total}s;animation-delay:-${s.total-s.left}s"></i></div>`:''
  // The clock only runs while people are answering. Results show a label instead.
  const clock=s.phase=='answer'?`<b id="left" class="pill">${s.left}</b>`:'<span class="pill">Results</span>'
  const head=`<p>Stage ${s.stage}, round ${s.round} of ${s.rounds} · ${clock}</p><h3>${esc(s.prompt)}</h3>${fuse}`
  if(s.phase=='lobby'){
    const link=`${location.origin}/?c=${s.code}`
    const local=/^(localhost|127\.)/.test(location.hostname)
    h=`<h3>Code: ${s.code}</h3><p><a href="${link}">${link}</a></p>`+(local?'<p class="warn">You opened the game on this computer. Phones need your Wi-Fi address instead, for example http://192.168.1.23:8000</p>':'')+list(s.players.map(p=>esc(p.name)+(p.online?'':' (away)')))
    h+=s.you.host?button('Add bot',{type:'bot'})+button('Start game',{type:'start'}):'<p>Waiting for the host to start.</p>'
  }else if(s.phase=='answer'){
    if(!s.you.playing)h=head+'<p>You are watching this stage.</p>'+boards(s)
    else if(s.you.submitted)h=head+'<p>Locked in. Waiting for the others.</p>'
    else h=head+`<input id="w" placeholder="Your word" maxlength="30" autocomplete="off" oninput="draft()"><select id="p" onchange="draft()"><option value="">Who typed the same?</option>${s.mates.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><button onclick="send({type:'answer',word:$('w').value,pick:$('p').value})">Lock in</button>`
  }else if(s.phase=='reveal'){
    h=head
    if(s.reveal){
      h+=cards(s,!same)
      if(s.vote){
        h+=`<p>Are “${esc(s.vote.a)}” and “${esc(s.vote.b)}” the same thing?</p>`
        h+=s.vote.canVote?button('Yes, merge',{type:'vote',yes:true})+button('No',{type:'vote',yes:false}):'<p>Waiting for neutral players to vote.</p>'
      }else if(s.you.canChallenge){
        const words=Object.entries(Object.fromEntries(s.reveal.map(r=>[r.key,r.word])))
        const opts=words.map(([k,w])=>`<option value="${esc(k)}">${esc(w)}</option>`).join('')
        if(words.length>1)h+=`<details><summary>Challenge: same thing?</summary><select id="a">${opts}</select><select id="b">${opts}</select><button onclick="send({type:'challenge',a:$('a').value,b:$('b').value})">Ask the table</button></details>`
      }
    }
    h+=boards(s)
  }else if(s.phase=='break'){
    h='<h3>Through to the next stage</h3><ul class="through">'+s.advanced.map(n=>`<li>${initial(n)}${esc(n)}</li>`).join('')+'</ul>'
  }else if(s.phase=='done'){
    h=finaleView(s)
  }
  $('app').innerHTML=h
  if(!same&&s.phase=='answer')splash(s)
  kept.forEach(([id,v])=>{if($(id))$(id).value=v})
  if(open&&document.querySelector('details'))document.querySelector('details').open=true
  if(s.phase=='done'&&(finale==1||finale==3))spin(s)
  if(!same&&s.phase=='reveal'&&s.reveal){
    sfx.heartbeat()
    const mine=s.reveal.find(r=>r.name==s.you.name)
    if(mine&&s.reveal.some(r=>r!==mine&&r.key==mine.key)){sfx.win(2.2);setTimeout(sfx.confetti,2200)}
  }
  if(!same&&s.phase=='answer'&&s.you.playing)sfx.start()
  if(!same&&s.phase=='done'&&finale==0){sfx.win();sfx.confetti()}
  if(s.phase=='answer'){
    let left=s.left
    timer=setInterval(()=>{
      left=Math.max(0,left-1)
      if(!$('left'))return
      $('left').textContent=left
      $('left').classList.toggle('urgent',left<=5)
      if(left&&s.you.playing)sfx.tick(left)
      if(!left)clearInterval(timer)
    },1000)
  }
}
const invite=$('code').value.toUpperCase()
if(me&&(!invite||invite==me.code))connect(me)
