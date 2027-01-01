const screens = [...document.querySelectorAll(".screen")];
let previousScreen = "home";
let chapterReturnScreen = "home";

function showScreen(id, fromPop = false) {
  if (id !== "chapter") document.body.classList.remove("chapter-three-active");
  if (id !== "code-result") clearInterval(wordGameTimer);
  screens.forEach(screen => screen.classList.toggle("active", screen.id === id));
  if (!fromPop && history.state?.screen !== id) history.pushState({ screen: id }, "");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderChapters() {
  const list = document.getElementById("chapter-list");
  list.innerHTML = "";
  APP_CONTENT.chapters.forEach(chapter => {
    const button = document.createElement("button");
    button.className = "chapter-row" + (chapter.unlocked ? "" : " locked");
    button.type = "button";
    button.setAttribute("aria-disabled", String(!chapter.unlocked));
    button.innerHTML = `
      <span class="chapter-number">${chapter.id}</span>
      <span class="chapter-info"><strong>Capítulo ${chapter.id} · Día ${chapter.day}</strong><small>${chapter.unlocked ? chapter.title : "Todavía no disponible"}</small></span>
      <span class="status">${chapter.unlocked ? "ABIERTO" : "🔒"}</span>`;
    button.addEventListener("click", () => {
      if (chapter.unlocked) openChapter(chapter.id, "chapters");
      else showToast("Calmaaaa, aún debes esperar amor...");
    });
    list.appendChild(button);
  });
}

function openChapter(id, returnTo = "home") {
  const chapter = APP_CONTENT.chapters.find(item => item.id === id && item.unlocked);
  if (!chapter) return;
  chapterReturnScreen = returnTo;
  const chapterBackground = document.getElementById("chapter-background");
  chapterBackground.style.backgroundImage = chapter.background ? `url("${chapter.background}")` : "";
  document.body.classList.toggle("chapter-three-active", chapter.id === 3);
  document.getElementById("chapter-kicker").textContent = `DÍA ${chapter.day} · CAPÍTULO ${chapter.id}`;
  document.getElementById("chapter-title").textContent = chapter.title;
  const body = document.getElementById("chapter-body");
  body.replaceChildren();
  (chapter.body || []).forEach(paragraph => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    body.appendChild(p);
  });
  if (chapter.id === 4) {
    const launch = document.createElement("button");
    launch.type = "button";
    launch.className = "action-button ascenso-launch";
    launch.textContent = "JUGAR ASCENSO";
    launch.addEventListener("click", () => {
      document.getElementById("ascenso-frame").src = "ascenso/index.html";
      showScreen("ascenso-game");
    });
    body.appendChild(launch);
  }
  if (chapter.id === 8) {
    const videoLaunch = document.createElement("button");
    videoLaunch.type = "button";
    videoLaunch.className = "action-button video-launch";
    videoLaunch.textContent = "▶ VER NUESTRO VIDEO ♡";
    videoLaunch.addEventListener("click", () => {
      window.open("https://drive.google.com/file/d/1vzI-gnbn5uYXIWQw_KC0QiryyZR2E5c2/preview", "_blank", "noopener");
    });
    body.appendChild(videoLaunch);
  }
  if (chapter.id === 5) {
    const ositoLaunch = document.createElement("button");
    ositoLaunch.type = "button";
    ositoLaunch.className = "action-button osito-launch";
    ositoLaunch.textContent = "JUGAR PIEDRA, PAPEL O TIJERA CON OSITO ♡";
    ositoLaunch.addEventListener("click", () => {
      document.getElementById("osito-frame").src = "osito/index.html";
      showScreen("osito-game");
    });
    body.appendChild(ositoLaunch);
  }
  if (chapter.image) {
    const photo = document.createElement("img");
    photo.className = "chapter-photo";
    photo.src = chapter.image;
    photo.alt = "Fotografía del capítulo uno";
    body.appendChild(photo);
  }
  const chapterSignature = document.getElementById("chapter-signature");
  chapterSignature.textContent = chapter.signature || "";
  chapterSignature.className = chapter.signature && chapter.signature.includes("ELP") ? "signature-elp" : "";
  showScreen("chapter");
}

function showCodeResult(code) {
  if (code === "REPARAR") {
    document.body.classList.add("partial-repair");
    showToast("REPARACIÓN PARCIAL COMPLETADA · 50% BASE / 50% GLITCH");
    return "repaired";
  }
  const item = APP_CONTENT.codes[code];
  if (!item) return false;
  document.getElementById("memory-date").textContent = item.date || "";
  document.getElementById("memory-icon").textContent = item.icon || "✧";
  document.getElementById("memory-title").textContent = item.title || "Un mensaje para ti";
  const message = document.getElementById("memory-message");
  message.replaceChildren();
  (item.message || []).forEach((paragraph, index) => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    const style = item.messageStyles && item.messageStyles[index];
    if (style) p.classList.add(style);
    else if (item.sender === "ELP") p.classList.add("elp-message");
    else if (item.sender === "SIPRENDISHKA") p.classList.add("siprendishka-message");
    message.appendChild(p);
  });
  if (item.type === "wordsearch") createWordSearch(message);
  const signature = item.signatureText || (item.sender === "ELP" ? "-ELP★" : item.sender === "SIPRENDISHKA" ? "-◇SIPRENDISHKA◇" : "");
  const signatureNode = document.getElementById("memory-signature");
  signatureNode.textContent = signature;
  signatureNode.className = item.sender === "ELP" ? "signature-elp" : item.sender === "SIPRENDISHKA" ? "signature-siprendishka" : item.sender === "MIXED" ? "signature-mixed" : "";
  const memoryImage = document.getElementById("memory-image");
  if (item.image) {
    memoryImage.src = item.image;
    memoryImage.hidden = false;
  } else {
    memoryImage.removeAttribute("src");
    memoryImage.hidden = true;
  }
  showScreen("code-result");
  return true;
}

let wordGameTimer = null;
function createWordSearch(container) {
  const config = APP_CONTENT.wordSearch;
  const size = Math.min(10, Math.max(1, Number(config.size) || 10));
  const words = config.words;
  const normalize = value => value.toLocaleUpperCase("es").replace(/[^A-ZÑ]/g, "");
  const alphabet = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
  const game = document.createElement("section");
  game.className = "word-game";
  game.innerHTML = '<div class="word-game-top"><span>TIEMPO</span><strong class="word-timer">10:00</strong><span class="word-score">0 / ' + words.length + '</span></div><p class="word-game-help">Mantén pulsada una letra y desliza hasta la última para seleccionar la palabra. No hay palabras al revés.</p><div class="word-grid" role="grid" aria-label="Sopa de letras de 10 por 10"></div><div class="word-list"></div><div class="word-game-result" aria-live="polite"></div><button type="button" class="action-button word-finish">FINALIZAR</button><button type="button" class="action-button word-restart" hidden>REINICIAR</button>';
  container.appendChild(game);
  const gridNode = game.querySelector(".word-grid");
  const listNode = game.querySelector(".word-list");
  const resultNode = game.querySelector(".word-game-result");
  const timerNode = game.querySelector(".word-timer");
  const scoreNode = game.querySelector(".word-score");
  const restartButton = game.querySelector(".word-restart");
  const finishButton = game.querySelector(".word-finish");
  let matrix, placed, first = null, found = new Set(), remaining = 10 * 60, finished = false;
  let dragStart = null, dragUsed = false;

  function buildGrid() {
    matrix = Array.from({length:size}, () => Array(size).fill(""));
    placed = {};
    const dirs = [[0,1],[1,0],[1,1],[1,-1]];
    words.forEach(word => {
      const w = normalize(word);
      let done = false;
      for (let attempt=0; attempt<1500 && !done; attempt++) {
        const [dr,dc] = dirs[Math.floor(Math.random()*dirs.length)];
        const r = Math.floor(Math.random()*size), c = Math.floor(Math.random()*size);
        const er = r + dr*(w.length-1), ec = c + dc*(w.length-1);
        if (er<0 || er>=size || ec<0 || ec>=size) continue;
        let fits = true;
        for (let i=0;i<w.length;i++) if (matrix[r+dr*i][c+dc*i] && matrix[r+dr*i][c+dc*i]!==w[i]) fits=false;
        if (!fits) continue;
        const cells=[];
        for (let i=0;i<w.length;i++) { matrix[r+dr*i][c+dc*i]=w[i]; cells.push((r+dr*i)*size+c+dc*i); }
        placed[w]=cells; done=true;
      }
    });
    for(let r=0;r<size;r++) for(let c=0;c<size;c++) if(!matrix[r][c]) matrix[r][c]=alphabet[Math.floor(Math.random()*alphabet.length)];
  }
  function render() {
    gridNode.replaceChildren();
    gridNode.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
    const foundCells = new Set([...found].flatMap(word => placed[word] || []));
    matrix.forEach((row,r)=>row.forEach((letter,c)=>{
      const index=r*size+c, cell=document.createElement("button");
      cell.type="button"; cell.className="word-cell"; cell.textContent=letter;
      cell.setAttribute("aria-label", `Fila ${r+1}, columna ${c+1}, ${letter}`);
      if(foundCells.has(index)) cell.classList.add("found");
      cell.dataset.row=r; cell.dataset.col=c;
       cell.addEventListener("click",()=>{ if (!dragUsed) chooseCell(r,c); });
      gridNode.appendChild(cell);
    }));
    listNode.replaceChildren();
    const displayWords = { ALISSONABIGAIL: "ALISSON ABIGAIL", MIBEBE: "MI BEBE", MINIÑA: "MI NIÑA", MIVIDA: "MI VIDA" };
    words.forEach(word=>{const tag=document.createElement("span");tag.className="word-tag"+(found.has(normalize(word))?" found":"");tag.textContent=displayWords[normalize(word)] || word;listNode.appendChild(tag);});
    scoreNode.textContent=`${found.size} / ${words.length}`;
  }
  function cellFromPoint(x,y) {
    const el=document.elementFromPoint(x,y), cell=el && el.closest(".word-cell");
    return cell && gridNode.contains(cell) ? {r:Number(cell.dataset.row),c:Number(cell.dataset.col)} : null;
  }
  function paintDrag(end) {
    gridNode.querySelectorAll(".selected").forEach(el=>el.classList.remove("selected"));
    if(!dragStart || !end) return;
    const dr=end.r-dragStart.r, dc=end.c-dragStart.c, steps=Math.max(Math.abs(dr),Math.abs(dc));
    if(dr!==0 && dc!==0 && Math.abs(dr)!==Math.abs(dc)) return;
    for(let i=0;i<=steps;i++) gridNode.children[(dragStart.r+Math.sign(dr)*i)*size+dragStart.c+Math.sign(dc)*i].classList.add("selected");
  }
  gridNode.addEventListener("pointerdown",e=>{
    const p=cellFromPoint(e.clientX,e.clientY); if(!p || finished) return;
    dragStart=p; dragUsed=false; gridNode.setPointerCapture(e.pointerId); paintDrag(p); e.preventDefault();
  });
  gridNode.addEventListener("pointermove",e=>{
    if(!dragStart) return; const p=cellFromPoint(e.clientX,e.clientY);
    if(p && (p.r!==dragStart.r || p.c!==dragStart.c)) dragUsed=true;
    paintDrag(p); e.preventDefault();
  });
  gridNode.addEventListener("pointerup",e=>{
    if(!dragStart) return;
    const p=cellFromPoint(e.clientX,e.clientY), start=dragStart; dragStart=null;
    if(p && dragUsed) { first=start; chooseCell(start.r,start.c,p.r,p.c); }
    else if(p) { first=start; paintDrag(start); }
    else gridNode.querySelectorAll(".selected").forEach(el=>el.classList.remove("selected"));
    setTimeout(()=>dragUsed=false,0);
  });
  gridNode.addEventListener("pointercancel",()=>{dragStart=null;gridNode.querySelectorAll(".selected").forEach(el=>el.classList.remove("selected"));});
  function chooseCell(r,c,endR=r,endC=c) {
    if(finished) return;
    const index=r*size+c;
    if(!first){first={r,c}; gridNode.children[index].classList.add("selected"); if(endR===r && endC===c) return;}
    const start=first || {r,c};
    const dr=endR-start.r, dc=endC-start.c;
    const steps=Math.max(Math.abs(dr),Math.abs(dc));
    if(steps===0 || (dr!==0 && dc!==0 && Math.abs(dr)!==Math.abs(dc))){
      gridNode.querySelectorAll(".selected").forEach(el=>el.classList.remove("selected")); first={r,c}; gridNode.children[index].classList.add("selected"); return;
    }
    const sr=Math.sign(dr), sc=Math.sign(dc);
    let candidate=""; const cells=[];
    for(let i=0;i<=steps;i++){candidate+=matrix[start.r+sr*i][start.c+sc*i];cells.push((start.r+sr*i)*size+start.c+sc*i);}
    const match=placed[candidate] && !found.has(candidate) ? candidate : null;
    gridNode.querySelectorAll(".selected").forEach(el=>el.classList.remove("selected")); first=null;
    if(match){found.add(match);render(); if(found.size===words.length) finishGame();}
    else { showToast("Esa no es una palabra de la lista, mi niña.",1400); }
  }
  function finishGame(timeUp=false) {
    if(finished)return; finished=true; clearInterval(wordGameTimer); timerNode.textContent=timeFormat(remaining);
    const score=found.size;
    if(score<=2){resultNode.textContent=`Encontraste ${score}. ¡Inténtalo de nuevo, amor!`;}
    else if(score<=4){resultNode.textContent=`¡Encontraste ${score}! Tu recompensa es el código FILP.`; addRewardButton("FILP");}
    else {resultNode.textContent=`¡Encontraste ${score}! Tu recompensa es el código MYLITTLEPRINCESS.`; addRewardButton("MYLITTLEPRINCESS");}
    if(timeUp) resultNode.textContent="Se terminó el tiempo. "+resultNode.textContent;
    finishButton.hidden=true;
    restartButton.hidden=false;
  }
  function addRewardButton(code){
    const b=document.createElement("button");
    b.type="button";
    b.className="action-button";
    b.textContent="RECLAMAR CÓDIGO";
    b.addEventListener("click",()=>{
      const input=document.getElementById("code-input");
      document.getElementById("code-error").textContent="";
      showScreen("codes");
      input.value=code;
      input.focus({preventScroll:true});
    });
    resultNode.appendChild(b);
  }
  function timeFormat(seconds){return `${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;}
  function start(){clearInterval(wordGameTimer);first=null;found=new Set();remaining=10*60;finished=false;resultNode.replaceChildren();restartButton.hidden=true;finishButton.hidden=false;buildGrid();render();timerNode.textContent=timeFormat(remaining);wordGameTimer=setInterval(()=>{remaining--;timerNode.textContent=timeFormat(remaining);if(remaining<=0)finishGame(true);},1000);}
  restartButton.addEventListener("click",start);
  finishButton.addEventListener("click",()=>finishGame(false));
  start();
}


document.querySelectorAll("[data-screen]").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.screen));
});
document.querySelectorAll("[data-go='chapter']").forEach(button => {
  button.addEventListener("click", () => openChapter(Number(button.dataset.chapter), "home"));
});
function goBackInApp(fallback = "home") {
  if (history.state?.screen && history.state.screen !== "home") history.back();
  else showScreen(fallback);
}
document.getElementById("chapter-back").addEventListener("click", () => goBackInApp(chapterReturnScreen));
document.getElementById("chapter-back-secondary").addEventListener("click", () => goBackInApp(chapterReturnScreen));

const toast = document.getElementById("toast");
let toastTimer;
function showToast(message, duration = 2800) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), duration);
}

document.getElementById("version-button").addEventListener("click", () => {
  const remaining = timeUntilNextChapter();
  showToast(`Ups! Sigo trabajando en esta página, pero la estaré actualizando en breve.\nFalta este tiempo para el próximo capítulo, amor: ${remaining}`, 5200);
});

// La próxima apertura de capítulo se calcula con la hora real de Guatemala.
const guatemalaClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Guatemala", hour: "2-digit", minute: "2-digit",
  second: "2-digit", hourCycle: "h23"
});
function timeUntilNextChapter() {
  const parts = Object.fromEntries(guatemalaClock.formatToParts(new Date())
    .filter(part => part.type !== "literal").map(part => [part.type, Number(part.value)]));
  const nowSeconds = parts.hour * 3600 + parts.minute * 60 + parts.second;
  const remaining = 86400 - nowSeconds;
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  return [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":");
}

document.getElementById("secret-star").addEventListener("click", () => {
  showToast("ENCONTRASTE UN SECRETOO", 1800);
  setTimeout(() => showScreen("secret-letter"), 650);
});
document.getElementById("secret-back").addEventListener("click", () => {
  showScreen("home");
  showToast('Codigo: "DUPL"', 3200);
});

document.getElementById("code-form").addEventListener("submit", event => {
  event.preventDefault();
  const code = document.getElementById("code-input").value.trim().toUpperCase();
  const error = document.getElementById("code-error");
  if (!code) {
    error.textContent = "Escribe un código primero.";
    return;
  }
  const result = showCodeResult(code);
  if (result === "repaired") {
    error.textContent = "";
    document.getElementById("code-input").value = "";
    return;
  }
  if (!result) {
    error.textContent = "Ese código todavía no tiene un recuerdo asociado.";
    return;
  }
  error.textContent = "";
  document.getElementById("code-input").value = "";
});

// Botón Atrás de Android/navegador: cada pantalla secundaria vuelve a su origen.
const navigationStack = ["home"];
function navigateWithHistory(id) {
  navigationStack.push(id);
  history.pushState({ screen: id }, "");
  showScreen(id);
}
window.addEventListener("popstate", event => {
  const target = event.state?.screen || "home";
  if (target === "chapter") showScreen(chapterReturnScreen, true);
  else if (target === "code-result") showScreen("codes", true);
  else showScreen(target, true);
});

// Inicialización
renderChapters();
history.replaceState({ screen: "home" }, "");
showScreen("home", true);


window.addEventListener("message", event => {
  const frame = document.getElementById("ascenso-frame");
  if (event.data !== "ASCENSO_COMPLETADO" || !frame || event.source !== frame.contentWindow) return;
  frame.src = "about:blank";
  showScreen("codes");
  const input = document.getElementById("code-input");
  document.getElementById("code-error").textContent = "";
  input.value = "ONEUP4U";
  input.focus({ preventScroll: true });
  showToast("¡Ascenso completado! Tu código está listo.", 3200);
});
document.getElementById("ascenso-exit").addEventListener("click", () => {
  document.getElementById("ascenso-frame").src = "about:blank";
  showScreen("chapter");
});
document.getElementById("osito-exit").addEventListener("click", () => {
  document.getElementById("osito-frame").src = "about:blank";
  showScreen("chapter");
});

// Cuenta regresiva diaria en la zona horaria de Guatemala.
function updateMidnightCountdown() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {timeZone:"America/Guatemala",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).filter(p=>p.type!=="literal").map(p=>[p.type,Number(p.value)]));
  const target = Date.UTC(parts.year,parts.month-1,parts.day+1,6,0,0);
  const seconds = Math.max(0,Math.floor((target-Date.now())/1000));
  const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=seconds%60;
  const node=document.getElementById("midnight-countdown");
  if(node) node.textContent=[h,m,s].map(v=>String(v).padStart(2,"0")).join(":");
}
updateMidnightCountdown(); setInterval(updateMidnightCountdown,1000);
