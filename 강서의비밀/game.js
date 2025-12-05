const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
const energyBar=document.getElementById('energyBar');
const energyText=document.getElementById('energyText');
const heightText=document.getElementById('heightText');
const timerText=document.getElementById('timerText');
const quizModal=document.getElementById('quizModal');
const quizQuestion=document.getElementById('quizQuestion');
const quizOptions=document.getElementById('quizOptions');
const endPanel=document.getElementById('endPanel');
const finalHeight=document.getElementById('finalHeight');
const leaderBody=document.getElementById('leaderBody');
const restartBtn=document.getElementById('restartBtn');
const openQuiz=document.getElementById('openQuiz');
const W=canvas.width,H=canvas.height;
let state='playing';
let player={x:W/2,y:0,vx:0,vy:0,w:40,h:40};
let gravity=0.6;
let jumpV=-18;
let moveSpeed=2.0;
let meterPerPixel=0.05;
let energy=100;
let moveDrainPerSec=2.2;
let jumpCost=4.0;
let cameraY=0;
let maxHeight=0;
let lastTime=performance.now();
let platforms=[];
let timerMs=3*60*1000;
let startTime=performance.now();
let quizzes=[
{q:'우리 학교 교훈은 무엇인가요?',opts:['성실·창의·봉사','정직·용기·지성','사랑·도전·나눔'],ans:0},
{q:'우리 학교 상징색은 무엇이라고 생각하나요?',opts:['파란색','초록색','빨간색'],ans:0},
{q:'교문은 어느 쪽에 있나요?',opts:['남문','정문','후문'],ans:1},
{q:'도서관이 있는 층은?',opts:['1층','2층','3층'],ans:2}
];
function rand(min,max){return Math.random()*(max-min)+min}
function randint(min,max){return Math.floor(rand(min,max))}
function init(){platforms=[];player.x=W/2;player.y=0;player.vx=0;player.vy=0;cameraY=0;maxHeight=0;energy=100;lastTime=performance.now();startTime=performance.now();state='playing';endPanel.classList.add('hidden');quizModal.classList.add('hidden');spawnInitial();}
function spawnInitial(){platforms.push({x:-5000,y:50,w:W+10000,h:24});for(let i=0;i<20;i++)spawnPlatform(120*i+120)}
function spawnPlatform(y){let w=randint(80,140);let x=randint(20,W-20-w);platforms.push({x,y,w,h:16});}
function update(dt){if(state!=='playing')return;let left=keys['ArrowLeft']||keys['a'];let right=keys['ArrowRight']||keys['d'];
  if(energy<=0){timerText.textContent=formatTime(Math.max(0,timerMs-(performance.now()-startTime)));return}
  player.vx=(right?moveSpeed:0)-(left?moveSpeed:0);
  let prevX=player.x;let prevY=player.y;
  player.x+=player.vx;player.vy+=gravity;player.y+=player.vy;
  if(player.x<0)player.x=0;if(player.x+player.w>W)player.x=W-player.w;
  let onGround=false;
  for(let p of platforms){let prevBottom=prevY+player.h;let nextBottom=player.y+player.h;let horiz=player.x+player.w>p.x&&player.x<p.x+p.w;let crossed=prevBottom<=p.y&&nextBottom>=p.y; if(player.vy>0&&horiz&&crossed){player.y=p.y-player.h;player.vy=0;onGround=true}}
  if(jumpQueue&&onGround){player.vy=jumpV;jumpQueue=false;energy=Math.max(0,energy-jumpCost)}
  if(left||right){energy=Math.max(0,energy-(moveDrainPerSec*dt/1000))}
  cameraY=player.y-H*0.4;
  maxHeight=Math.max(maxHeight,-player.y);
  let minY=platforms.reduce((m,p)=>Math.min(m,p.y),Infinity);
  while(minY>cameraY-1200){spawnPlatform(minY-randint(100,160));minY=platforms.reduce((m,p)=>Math.min(m,p.y),Infinity)}
  platforms=platforms.filter(p=>p.y>cameraY-3000);
  let remain=Math.max(0,timerMs-(performance.now()-startTime));
  timerText.textContent=formatTime(remain);
  if(remain<=0){endGame()}
}
function formatTime(ms){let t=Math.ceil(ms/1000);let m=String(Math.floor(t/60)).padStart(2,'0');let s=String(t%60).padStart(2,'0');return m+':'+s}
function draw(){ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(0,-cameraY);for(let p of platforms){ctx.fillStyle='#3b82f6';ctx.fillRect(p.x,p.y,p.w,p.h)}ctx.fillStyle='#f59e0b';ctx.fillRect(player.x,player.y,player.w,player.h);ctx.restore();heightText.textContent=(( -player.y)*meterPerPixel).toFixed(1)+' m';energyBar.style.setProperty('--w',Math.min(100,energy)+'%');energyText.textContent='에너지 '+Math.round(energy)}
function loop(){let now=performance.now();let dt=now-lastTime;lastTime=now;update(dt);draw();if(state==='playing')requestAnimationFrame(loop)}
function pauseForQuiz(){state='quiz';quizModal.classList.remove('hidden');let q=quizzes[randint(0,quizzes.length)];quizQuestion.textContent=q.q;quizOptions.innerHTML='';q.opts.forEach((o,i)=>{let b=document.createElement('button');b.className='btn';b.textContent=o;b.onclick=()=>{if(i===q.ans){energy=energy+45}quizModal.classList.add('hidden');state='playing';requestAnimationFrame(loop)};quizOptions.appendChild(b)});}
function endGame(){state='ended';finalHeight.textContent=(maxHeight*meterPerPixel).toFixed(1)+' m';saveRecord(maxHeight*meterPerPixel);renderBoard();endPanel.classList.remove('hidden')}
function saveRecord(h){let list=JSON.parse(localStorage.getItem('gangseo_board')||'[]');list.push({h:Number(h.toFixed(2)),t:new Date().toISOString()});list.sort((a,b)=>b.h-a.h);localStorage.setItem('gangseo_board',JSON.stringify(list))}
function renderBoard(){let list=JSON.parse(localStorage.getItem('gangseo_board')||'[]');leaderBody.innerHTML='';list.forEach((r,idx)=>{let tr=document.createElement('tr');let d=new Date(r.t);let ds=d.toLocaleString('ko-KR');tr.innerHTML='<td>'+(idx+1)+'</td><td>'+r.h.toFixed(2)+'</td><td>'+ds+'</td>';leaderBody.appendChild(tr)})}
restartBtn.onclick=()=>{endPanel.classList.add('hidden');quizModal.classList.add('hidden');init();requestAnimationFrame(loop)}
openQuiz.onclick=()=>{pauseForQuiz()}
const keys={};
let jumpQueue=false;
window.addEventListener('keydown',e=>{keys[e.key]=true;if(e.code==='Space'){jumpQueue=true;e.preventDefault()}});
window.addEventListener('keyup',e=>{keys[e.key]=false});
init();
requestAnimationFrame(loop);
