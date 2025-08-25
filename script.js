const tank1 = document.getElementById("tank1");
const tank2 = document.getElementById("tank2");
const gameArea = document.getElementById("gameArea");

let score1 = 0, score2 = 0;
let life1 = 3, life2 = 3;
let round = 1;

function updateHUD() {
  document.getElementById("score1").innerText = `Jogador 1: ${score1} | Vidas: ${life1}`;
  document.getElementById("score2").innerText = `Jogador 2: ${score2} | Vidas: ${life2}`;
  document.getElementById("round").innerText = `Round ${round}`;
}

// Posições iniciais
function resetTank(tank, x, y, angle=0){
  tank.style.left = x+"px";
  tank.style.top = y+"px";
  tank.angle = angle; // rotação
  tank.bulletType = "normal";
  tank.speedBoost = false;
  tank.shield = false;
  updateTankRotation(tank);
}

resetTank(tank1,100,100,0);
resetTank(tank2,700,400,180);

const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Atualiza rotação CSS
function updateTankRotation(tank){
  tank.style.transform = `rotate(${tank.angle}deg)`;
  tank.querySelector(".arrow").style.transform = `translateX(-50%) rotate(${tank.angle}deg)`;
}

// Criar tiro
function createBullet(x,y,angle,owner,type="normal"){
  const rad = angle*Math.PI/180;
  const dx = Math.cos(rad)*6;
  const dy = Math.sin(rad)*6;

  const bullet=document.createElement("div");
  bullet.classList.add("bullet");
  if(type==="missile") bullet.style.background="red";
  bullet.style.left=x+"px";
  bullet.style.top=y+"px";
  gameArea.appendChild(bullet);

  const interval=setInterval(()=>{
    bullet.style.left=parseFloat(bullet.style.left)+dx+"px";
    bullet.style.top=parseFloat(bullet.style.top)+dy+"px";

    if(owner!=="tank1" && checkCollision(bullet,tank1)) { damageTank(tank1,"p2"); bullet.remove(); clearInterval(interval);}
    if(owner!=="tank2" && checkCollision(bullet,tank2)) { damageTank(tank2,"p1"); bullet.remove(); clearInterval(interval);}

    let bx=parseFloat(bullet.style.left), by=parseFloat(bullet.style.top);
    if(bx<0||bx>gameArea.offsetWidth||by<0||by>gameArea.offsetHeight){
      bullet.remove(); clearInterval(interval);
    }
  },20);
}

// Colisão
function checkCollision(b,t){
  const bx=parseFloat(b.style.left), by=parseFloat(b.style.top);
  const tx=t.offsetLeft, ty=t.offsetTop;
  return bx>tx && bx<tx+t.offsetWidth && by>ty && by<ty+t.offsetHeight;
}

// Dano
function damageTank(tank,who){
  if(tank.shield){ tank.shield=false; return; }

  const exp=document.createElement("div");
  exp.classList.add("explosion");
  exp.style.left=tank.offsetLeft+"px";
  exp.style.top=tank.offsetTop+"px";
  gameArea.appendChild(exp);
  setTimeout(()=>exp.remove(),600);

  if (tank===tank1) life1--; else life2--;

  if (life1<=0 || life2<=0){
    if (life1<=0) score2++;
    if (life2<=0) score1++;
    nextRound();
  }
  updateHUD();
}

// Próximo round
function nextRound(){
  round++;
  life1=3; life2=3;
  resetTank(tank1,100,100,0);
  resetTank(tank2,700,400,180);

  const msg=document.createElement("div");
  msg.id="roundMessage";
  msg.innerText = (round<=3)?`Round ${round}`:"Fim do Jogo!";
  gameArea.appendChild(msg);
  setTimeout(()=>msg.remove(),2000);

  if(round>3){
    alert(`Fim do jogo!\nPlacar final:\nJogador1: ${score1} | Jogador2: ${score2}`);
    location.reload();
  }
}

// Powerups
function spawnPowerup(){
  const types=["triple","missile","speed","shield"];
  const type=types[Math.floor(Math.random()*types.length)];
  const p=document.createElement("div");
  p.classList.add("powerup",type);
  p.style.left=Math.random()*(gameArea.offsetWidth-30)+"px";
  p.style.top=Math.random()*(gameArea.offsetHeight-30)+"px";
  gameArea.appendChild(p);

  const interval=setInterval(()=>{
    if(checkCollision(p,tank1)){applyPowerup(tank1,type);p.remove();clearInterval(interval);}
    if(checkCollision(p,tank2)){applyPowerup(tank2,type);p.remove();clearInterval(interval);}
  },50);

  setTimeout(()=>{if(p.parentNode) p.remove();},15000);
}
setInterval(spawnPowerup,15000);

function applyPowerup(tank,type){
  if(type==="triple") tank.bulletType="triple";
  if(type==="missile") tank.bulletType="missile";
  if(type==="speed") tank.speedBoost=true,setTimeout(()=>tank.speedBoost=false,8000);
  if(type==="shield") tank.shield=true,setTimeout(()=>tank.shield=false,8000);
}

// Loop movimento suave
function gameLoop(){
  moveTank(tank1,"w","s","a","d","Shift","tank1");
  moveTank(tank2,"ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter","tank2");
  requestAnimationFrame(gameLoop);
}

function moveTank(tank,fwd,back,left,right,shootKey,name){
  let speed= tank.speedBoost?5:3;

  if(keys[fwd]){ tank.style.left=tank.offsetLeft+Math.cos(tank.angle*Math.PI/180)*speed+"px"; tank.style.top=tank.offsetTop+Math.sin(tank.angle*Math.PI/180)*speed+"px";}
  if(keys[back]){ tank.style.left=tank.offsetLeft-Math.cos(tank.angle*Math.PI/180)*speed+"px"; tank.style.top=tank.offsetTop-Math.sin(tank.angle*Math.PI/180)*speed+"px";}
  if(keys[left]){ tank.angle-=3; updateTankRotation(tank);}
  if(keys[right]){ tank.angle+=3; updateTankRotation(tank);}

  if(keys[shootKey]){
    createBullet(tank.offsetLeft+25,tank.offsetTop+25,tank.angle,name,tank.bulletType);
    keys[shootKey]=false;
  }
}

updateHUD();
gameLoop();
