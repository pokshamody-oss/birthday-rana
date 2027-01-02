const pages = [...document.querySelectorAll(".page")];

function goTo(id) {
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  const target = document.getElementById(id);
  if (!target) return;
  target.classList.add("active");
  target.scrollTop = 0;
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (id === "page1") startFireworks();
}
document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => goTo(button.dataset.next));
});

function makeStars() {
  const holder = document.getElementById("sceneStars");
  for (let i = 0; i < 170; i++) {
    const star = document.createElement("i");
    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 58}%`;
    star.style.setProperty("--d", `${1 + Math.random() * 2.5}s`);
    star.style.animationDelay = `${Math.random() * 3}s`;
    holder.appendChild(star);
  }
}
makeStars();

document.getElementById("lock1").addEventListener("submit", event => {
  event.preventDefault();
  const code = document.getElementById("code1").value.trim();
  const error = document.getElementById("error1");
  if (code === "312008") {
    error.textContent = "";
    setTimeout(() => goTo("page2"), 300);
  } else {
    error.textContent = "القلب لسه ما فتحش… حاولي تاني";
  }
});

// Puzzle
const board = document.getElementById("puzzleBoard");
const pieceRack = document.getElementById("pieceRack");
const reveal = document.getElementById("puzzleReveal");
const puzzleStatus = document.getElementById("puzzleStatus");
const placedPieces = new Array(6).fill(null);
let selectedPiece = null;
let activeDrag = null;
let ignoreNextPieceClick = false;

function renderPuzzle() {
  board.innerHTML = "";
  pieceRack.innerHTML = "";
  for (let position = 0; position < 6; position++) {
    const slot = document.createElement("div");
    slot.className = "puzzle-slot";
    slot.dataset.position = position;
    slot.style.setProperty("--piece-x", `${(position % 2) * 100}%`);
    slot.style.setProperty("--piece-y", `${Math.floor(position / 2) * 50}%`);
    slot.addEventListener("click", () => {
      if (selectedPiece) placePiece(selectedPiece, slot);
    });
    slot.addEventListener("pointerenter", () => slot.classList.add("over"));
    slot.addEventListener("pointerleave", () => slot.classList.remove("over"));
    board.appendChild(slot);
  }
  [0,1,2,3,4,5].sort(() => Math.random() - .5).forEach(position => {
    pieceRack.appendChild(createPuzzlePiece(position));
  });
}
function createPuzzlePiece(position) {
  const piece = document.createElement("button");
  piece.className = "piece";
  piece.type = "button";
  piece.dataset.position = position;
  piece.style.backgroundPosition = `${(position % 2) * 100}% ${Math.floor(position / 2) * 50}%`;
  piece.setAttribute("aria-label", `قطعة بازل رقم ${position + 1}`);
  piece.addEventListener("click", () => {
    if (ignoreNextPieceClick) {
      ignoreNextPieceClick = false;
      return;
    }
    if (selectedPiece === piece) {
      piece.classList.remove("selected");
      selectedPiece = null;
      return;
    }
    selectedPiece?.classList.remove("selected");
    selectedPiece = piece;
    piece.classList.add("selected");
    puzzleStatus.textContent = "اختاري المكان المناسب في الإطار.";
  });
  piece.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    activeDrag = { piece, startX: event.clientX, startY: event.clientY, moved: false };
    piece.setPointerCapture(event.pointerId);
  });
  piece.addEventListener("pointermove", event => {
    if (!activeDrag || activeDrag.piece !== piece) return;
    if (!activeDrag.ghost && Math.hypot(event.clientX - activeDrag.startX, event.clientY - activeDrag.startY) > 8) {
      activeDrag.moved = true;
      piece.classList.remove("selected");
      selectedPiece = null;
      activeDrag.ghost = piece.cloneNode();
      activeDrag.ghost.className = "drag-ghost";
      document.body.appendChild(activeDrag.ghost);
    }
    if (activeDrag.ghost) {
      activeDrag.ghost.style.left = `${event.clientX - 40}px`;
      activeDrag.ghost.style.top = `${event.clientY - 58}px`;
    }
  });
  piece.addEventListener("pointerup", event => {
    if (!activeDrag || activeDrag.piece !== piece) return;
    const drag = activeDrag;
    activeDrag = null;
    drag.ghost?.remove();
    if (!drag.moved) return;
    ignoreNextPieceClick = true;
    setTimeout(() => { ignoreNextPieceClick = false; }, 0);
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".puzzle-slot");
    if (target) placePiece(piece, target);
  });
  piece.addEventListener("pointercancel", () => {
    activeDrag?.ghost?.remove();
    activeDrag = null;
  });
  return piece;
}
function placePiece(piece, slot) {
  const position = Number(piece.dataset.position);
  if (Number(slot.dataset.position) !== position) {
    puzzleStatus.textContent = "مش مكانها ده، جرّبي مكان تاني.";
    piece.classList.remove("selected");
    selectedPiece = null;
    return;
  }
  if (placedPieces[position]) return;
  placedPieces[position] = piece;
  piece.classList.remove("selected");
  selectedPiece = null;
  slot.appendChild(piece);
  puzzleStatus.textContent = `حطيتي ${placedPieces.filter(Boolean).length} من 6 قطع.`;
  checkPuzzle();
}
function checkPuzzle() {
  if (placedPieces.every(Boolean)) {
    board.style.pointerEvents = "none";
    setTimeout(() => reveal.classList.add("show"), 500);
  }
}
renderPuzzle();

// Envelope
const envelope = document.getElementById("envelope");
function openEnvelope() { envelope.classList.add("open"); }
envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") openEnvelope();
});

// Pink smoke canvas
const smokeCanvas = document.getElementById("smokeCanvas");
const smokeCtx = smokeCanvas.getContext("2d");
let smoke = Array.from({ length: 48 }, () => ({
  x: Math.random() * innerWidth,
  y: Math.random() * innerHeight,
  r: 26 + Math.random() * 74,
  vx: (Math.random() - .5) * .2,
  vy: -.12 - Math.random() * .28,
  a: .025 + Math.random() * .035
}));
function resizeCanvases() {
  smokeCanvas.width = innerWidth;
  smokeCanvas.height = innerHeight;
  const fw = document.getElementById("fireworksCanvas");
  fw.width = innerWidth;
  fw.height = innerHeight;
}
resizeCanvases();
addEventListener("resize", resizeCanvases);
function spawnSmoke() {
  if (smoke.length < 60) {
    smoke.push({
      x: Math.random() * innerWidth,
      y: innerHeight * (.2 + Math.random() * .8),
      r: 30 + Math.random() * 75,
      vx: (Math.random() - .5) * .2,
      vy: -.12 - Math.random() * .3,
      a: .025 + Math.random() * .035
    });
  }
}
function smokeLoop() {
  smokeCtx.clearRect(0,0,innerWidth,innerHeight);
  spawnSmoke();
  smoke.forEach((p,index) => {
    p.x += p.vx; p.y += p.vy; p.r += .06;
    const gradient = smokeCtx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
    gradient.addColorStop(0,`rgba(255,145,188,${p.a})`);
    gradient.addColorStop(1,"rgba(255,145,188,0)");
    smokeCtx.fillStyle = gradient;
    smokeCtx.beginPath(); smokeCtx.arc(p.x,p.y,p.r,0,Math.PI*2); smokeCtx.fill();
    if (p.y < -120) smoke.splice(index,1);
  });
  const time = performance.now() / 1000;
  smokeCtx.save();
  smokeCtx.globalCompositeOperation = "screen";
  smokeCtx.lineWidth = 12;
  smokeCtx.lineCap = "round";
  smokeCtx.shadowColor = "rgba(255, 112, 174, .3)";
  smokeCtx.shadowBlur = 24;
  for (let lane = 0; lane < 5; lane++) {
    smokeCtx.beginPath();
    for (let y = -40; y <= innerHeight + 40; y += 24) {
      const baseX = (lane + .5) * innerWidth / 5;
      const sway = Math.sin(time * .45 + y * .008 + lane * 1.7) * (36 + lane * 3);
      if (y === -40) smokeCtx.moveTo(baseX + sway, y);
      else smokeCtx.lineTo(baseX + sway, y);
    }
    smokeCtx.strokeStyle = "rgba(255, 139, 190, .035)";
    smokeCtx.stroke();
  }
  smokeCtx.restore();
  requestAnimationFrame(smokeLoop);
}
smokeLoop();

// Fireworks canvas
const fwCanvas = document.getElementById("fireworksCanvas");
const fwCtx = fwCanvas.getContext("2d");
let particles = [];
function firework() {
  if (!document.getElementById("page1").classList.contains("active")) return;
  const x = innerWidth*(.15+Math.random()*.7), y = 80+Math.random()*innerHeight*.35;
  const colors = ["#ff91b4","#fff0a8","#c7b8ff","#ffffff"];
  for (let i=0;i<55;i++) {
    const angle=Math.random()*Math.PI*2, speed=1+Math.random()*4;
    particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:80+Math.random()*40,color:colors[i%colors.length]});
  }
}
function startFireworks() { for(let i=0;i<3;i++) setTimeout(firework,i*180); }
function fireworksLoop() {
  fwCtx.clearRect(0,0,innerWidth,innerHeight);
  particles.forEach((p,index) => {
    p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.life--;
    fwCtx.globalAlpha=Math.max(p.life/120,0);fwCtx.fillStyle=p.color;
    fwCtx.beginPath();fwCtx.arc(p.x,p.y,2,0,Math.PI*2);fwCtx.fill();
    if(p.life<=0)particles.splice(index,1);
  });
  fwCtx.globalAlpha=1;
  requestAnimationFrame(fireworksLoop);
}
setInterval(() => { if(Math.random()>.35) firework(); },1800);
startFireworks();
fireworksLoop();
