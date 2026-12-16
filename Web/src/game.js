import {YUMI_IMG} from './yumi-img.js';
import {FOODS,LEVELS,createBoard,findMatches,hasMoves,collapse,scoreFor} from './core.js';
const app=document.getElementById('app');
const R=8,C=8;
let save=JSON.parse(localStorage.getItem('yumi-save')||'{"unlocked":1,"stars":{},"sound":true}');
const persist=()=>localStorage.setItem('yumi-save',JSON.stringify(save));
// sons
let AC;function beep(f,d=.12,type='sine',g=.15){if(!save.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;
 v.gain.setValueAtTime(g,AC.currentTime);v.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
 o.connect(v).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch{}}
const sfx={swap:()=>beep(520,.08),bad:()=>beep(160,.15,'square',.08),
 pop:c=>{[660,880,1100,1320].slice(0,2+c).forEach((f,i)=>setTimeout(()=>beep(f,.14,'triangle',.18),i*70));},
 win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.25,'triangle',.2),i*130))};
const food=id=>FOODS.find(f=>f.id===id);
function menu(){
 app.innerHTML=`<div class="screen">
  <div class="logo"><h1>Yumi<br>Crush Saga</h1><p>🍲 Sabores do Pará em cada jogada 🫐</p></div>
  <div class="yumi-wrap"><img class="yumi" src="${YUMI_IMG}" alt="Yumi Mori"></div>
  <div class="speech">Oi! Eu sou a Yumi Mori 💜<br>Vamos viajar pelo Pará combinando comidinhas?</div>
  <button class="btn" id="play">▶ Jogar</button>
  <button class="btn ghost" id="map">🗺️ Mapa do Pará</button>
  <button class="btn ghost" id="how">❓ Como jogar</button>
  <button class="btn ghost" id="snd">${save.sound?'🔊 Som ligado':'🔇 Som desligado'}</button>
  <div class="foot">Feito com carinho pra Yumi · funciona offline</div></div>`;
 document.getElementById('play').onclick=()=>startLevel(Math.min(save.unlocked,LEVELS.length)-1);
 document.getElementById('map').onclick=mapScreen;
 document.getElementById('how').onclick=howScreen;
 document.getElementById('snd').onclick=e=>{save.sound=!save.sound;persist();e.target.textContent=save.sound?'🔊 Som ligado':'🔇 Som desligado';beep(700);};
}
function howScreen(){
 app.innerHTML=`<div class="screen"><div class="top"><button class="icon-btn" id="back">←</button><h2>Como jogar</h2></div>
 <div class="how"><p>👆 <b>Arraste</b> uma comidinha (ou toque em duas vizinhas) pra trocar de lugar.</p>
 <p>🍲 Junte <b>3 ou mais iguais</b> em linha ou coluna pra coletar.</p>
 <p>🔥 Combos em cascata valem cada vez mais pontos!</p>
 <p>🎯 Cumpra o objetivo da fase antes de acabar os movimentos e avance pelo mapa do Pará.</p></div>
 <div class="foods">${FOODS.map(f=>`<span>${f.emoji} ${f.name}</span>`).join('')}</div>
 <button class="btn" id="go">▶ Jogar</button></div>`;
 document.getElementById('back').onclick=menu;
 document.getElementById('go').onclick=()=>startLevel(Math.min(save.unlocked,LEVELS.length)-1);
}
function mapScreen(){
 const pts=LEVELS.map(l=>`${l.x*4},${l.y*3.4}`).join(' ');
 app.innerHTML=`<div class="screen"><div class="top"><button class="icon-btn" id="back">←</button><h2>🗺️ Mapa do Pará</h2></div>
 <div class="map-card"><svg viewBox="0 0 400 340" width="100%">
  <path d="M28,120 L70,86 L118,74 L168,60 L228,44 L292,30 L352,26 L386,44 L378,86 L360,120 L366,168 L344,214 L330,268 L306,318 L252,330 L196,318 L150,292 L104,300 L66,268 L44,214 L30,168 Z"
   fill="#2e9e6b" stroke="#176b45" stroke-width="4" stroke-linejoin="round"/>
  <path d="M20,138 Q140,112 250,96 T392,72" fill="none" stroke="#3aa7d6" stroke-width="13" stroke-linecap="round" opacity=".85"/>
  <path d="M250,96 Q300,150 306,240" fill="none" stroke="#3aa7d6" stroke-width="8" stroke-linecap="round" opacity=".7"/>
  <text x="120" y="104" font-size="15" font-weight="800" fill="#075a86" transform="rotate(-7 120 104)">Rio Amazonas</text>
  <text x="188" y="196" font-size="26" font-weight="900" fill="rgba(255,255,255,.55)">PARÁ</text>
  <polyline points="${pts}" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="2 9" stroke-linecap="round"/>
  ${LEVELS.map((l,i)=>{const un=i<save.unlocked,st=save.stars[i]||0;
   return `<g class="node ${un?'':'locked'} ${i===save.unlocked-1?'current':''}" data-i="${i}">
    <circle cx="${l.x*4}" cy="${l.y*3.4}" r="15" fill="${un?'#ff9d1c':'#8aa79b'}"/>
    <text x="${l.x*4}" y="${l.y*3.4+5}">${un?i+1:'🔒'}</text>
    <text class="city" x="${l.x*4}" y="${l.y*3.4+29}">${l.city.split(' ·')[0]}${st?' '+'⭐'.repeat(st):''}</text></g>`;}).join('')}
 </svg></div>
 <p style="text-align:center;font-weight:700">Toque numa fase liberada pra jogar 👆</p>
 <button class="btn ghost" id="home">🏠 Menu</button></div>`;
 document.getElementById('back').onclick=menu;
 document.getElementById('home').onclick=menu;
 app.querySelectorAll('.node').forEach(n=>n.onclick=()=>{const i=+n.dataset.i;
  if(i<save.unlocked)startLevel(i);else beep(180,.15,'square',.08);});
}
let G=null;
function startLevel(idx){
 const lv=LEVELS[idx];
 G={idx,lv,board:createBoard(R,C,lv.types),score:0,moves:lv.moves,collected:0,busy:false,sel:null,hintTimer:null};
 app.innerHTML=`<div class="screen">
  <div class="top"><button class="icon-btn" id="back">←</button>
   <h2>Fase ${idx+1} · ${lv.city}</h2><button class="icon-btn" id="hint">💡</button></div>
  <div class="hud">
   <div class="pill"><small>Pontos</small><b id="score">0</b></div>
   <div class="pill"><small>Movimentos</small><b id="moves">${lv.moves}</b></div>
   <div class="pill"><small>${food(lv.collect.id).emoji} Coletar</small><b id="col">0/${lv.collect.n}</b></div>
   <div class="goal">🎯 Meta: ${lv.target.toLocaleString('pt-BR')} pontos e ${lv.collect.n}× ${food(lv.collect.id).name}
    <div class="bar"><i id="bar" style="width:0%"></i></div></div>
  </div>
  <div class="board-wrap" id="board"></div>
  <button class="btn ghost" id="restart">↻ Reiniciar fase</button></div>`;
 document.getElementById('back').onclick=()=>{clearTimeout(G.hintTimer);mapScreen();};
 document.getElementById('restart').onclick=()=>startLevel(idx);
 document.getElementById('hint').onclick=showHint;
 render();armHint();
}
function render(){
 const bw=document.getElementById('board');if(!bw)return;bw.innerHTML='';
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){
  const v=G.board[r][c];if(v===null)continue;const f=FOODS[v];
  const t=document.createElement('div');t.className='tile';t.dataset.r=r;t.dataset.c=c;
  t.style.transform=`translate(${c*100}%,${r*100}%)`;
  if(G.sel&&G.sel[0]===r&&G.sel[1]===c)t.classList.add('sel');
  t.innerHTML=`<div class="gem" style="background:linear-gradient(160deg,${f.light},${f.color})" title="${f.name}">${f.emoji}</div>`;
  bw.appendChild(t);
 }
 bindInput(bw);
}
function tileEl(r,c){return document.querySelector(`.tile[data-r="${r}"][data-c="${c}"]`);}
function bindInput(bw){
 let start=null;
 bw.onpointerdown=e=>{if(G.busy)return;const t=e.target.closest('.tile');if(!t)return;
  start={r:+t.dataset.r,c:+t.dataset.c,x:e.clientX,y:e.clientY};bw.setPointerCapture(e.pointerId);};
 bw.onpointerup=e=>{if(!start||G.busy)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))>24){
   const dr=Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0,dc=dr?0:Math.sign(dx);
   trySwap(start.r,start.c,start.r+dr,start.c+dc);
  }else tap(start.r,start.c);
  start=null;};
}
function tap(r,c){
 if(!G.sel){G.sel=[r,c];beep(600,.06);render();return;}
 const[a,b]=G.sel;
 if(Math.abs(a-r)+Math.abs(b-c)===1){G.sel=null;trySwap(a,b,r,c);}
 else{G.sel=[r,c];render();}
}
const wait=ms=>new Promise(s=>setTimeout(s,ms));
async function trySwap(r1,c1,r2,c2){
 if(G.busy||r2<0||r2>=R||c2<0||c2>=C)return;G.busy=true;clearTimeout(G.hintTimer);
 const b=G.board;[b[r1][c1],b[r2][c2]]=[b[r2][c2],b[r1][c1]];
 sfx.swap();render();await wait(300);
 if(!findMatches(b,R,C).length){
  [b[r1][c1],b[r2][c2]]=[b[r2][c2],b[r1][c1]];sfx.bad();render();await wait(300);
  G.busy=false;armHint();return;
 }
 G.moves--;updateHud();
 let combo=0;
 while(true){
  const hits=findMatches(b,R,C);if(!hits.length)break;combo++;
  const typesHit=hits.map(([r,c])=>b[r][c]);
  G.score+=scoreFor(hits.length,combo);
  G.collected+=typesHit.filter(v=>FOODS[v].id===G.lv.collect.id).length;
  sfx.pop(combo);if(navigator.vibrate)navigator.vibrate(30);
  hits.forEach(([r,c])=>tileEl(r,c)?.classList.add('pop'));
  if(combo>1)showCombo(combo);
  updateHud();await wait(320);
  hits.forEach(([r,c])=>b[r][c]=null);
  collapse(b,R,C,G.lv.types);render();await wait(320);
 }
 if(!hasMoves(b,R,C)){showCombo(0,'🔀 Embaralhando!');await wait(700);
  G.board=createBoard(R,C,G.lv.types);render();}
 G.busy=false;updateHud();checkEnd();armHint();
}
function showCombo(n,txt){
 const bw=document.getElementById('board');const d=document.createElement('div');
 d.className='combo';d.textContent=txt||`Combo ×${n}! 🔥`;bw.appendChild(d);
 setTimeout(()=>d.remove(),1000);
}
function updateHud(){
 const s=document.getElementById('score');if(!s)return;
 s.textContent=G.score.toLocaleString('pt-BR');
 document.getElementById('moves').textContent=G.moves;
 document.getElementById('col').textContent=`${Math.min(G.collected,G.lv.collect.n)}/${G.lv.collect.n}`;
 const pct=Math.min(100,Math.min(G.score/G.lv.target,G.collected/G.lv.collect.n)*100);
 document.getElementById('bar').style.width=pct+'%';
}
function checkEnd(){
 const won=G.score>=G.lv.target&&G.collected>=G.lv.collect.n;
 if(won){
  const stars=G.moves>=6?3:G.moves>=3?2:1;
  save.stars[G.idx]=Math.max(save.stars[G.idx]||0,stars);
  save.unlocked=Math.max(save.unlocked,Math.min(G.idx+2,LEVELS.length));persist();sfx.win();
  modal(`<img class="yumi" src="${YUMI_IMG}"><h2>🎉 Fase completa!</h2>
   <div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3-stars)}</div>
   <p><b>${G.score.toLocaleString('pt-BR')}</b> pontos em ${G.lv.city}!</p>`,
   G.idx+1<LEVELS.length?[['▶ Próxima fase',()=>startLevel(G.idx+1)],['🗺️ Mapa',mapScreen]]
                       :[['🏆 Você zerou o Pará!',mapScreen]]);
 }else if(G.moves<=0){
  modal(`<img class="yumi" src="${YUMI_IMG}"><h2>Quase lá! 💪</h2>
   <p>Faltou ${G.score<G.lv.target?`${(G.lv.target-G.score).toLocaleString('pt-BR')} pontos`:''}
   ${G.collected<G.lv.collect.n?`e ${G.lv.collect.n-G.collected}× ${food(G.lv.collect.id).name}`:''}.</p>
   <p>Vamos tentar de novo?</p>`,
   [['↻ Tentar de novo',()=>startLevel(G.idx)],['🗺️ Mapa',mapScreen]]);
 }
}
function modal(html,buttons){
 const m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div class="card">${html}</div>`;
 buttons.forEach(([label,fn],i)=>{const b=document.createElement('button');
  b.className='btn'+(i?' ghost':'');b.textContent=label;
  b.onclick=()=>{m.remove();fn();};m.querySelector('.card').appendChild(b);});
 document.body.appendChild(m);
}
function showHint(){
 const mv=hasMoves(G.board,R,C);if(!mv)return;
 mv.forEach(([r,c])=>tileEl(r,c)?.classList.add('hint'));
 setTimeout(()=>document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint')),1800);
}
function armHint(){clearTimeout(G?.hintTimer);if(G)G.hintTimer=setTimeout(showHint,9000);}
menu();
