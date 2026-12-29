const moves = {
  rock: { name: "Piedra", icon: "🪨" },
  paper: { name: "Papel", icon: "📜" },
  scissors: { name: "Tijera", icon: "✂️" }
};

const bearWins = [
  "¡Woow, eso fue muy fácil! Jijiji.",
  "Tal como comer mielecita, ñam ñam.",
  "¿En serio te estás esforzando? 🥺",
  "¡Voy ganando, chiiii!",
  "Osito feliz, osito poderoso ♡",
  "¡Mi patita eligió la jugada perfecta!",
  "Jejeje, ¡el osito tenía un plan secreto!",
  "¡Un puntito para este campeón de peluche!",
  "¡Ñam! Esa victoria sabe a miel.",
  "¡Soy pequeñito, pero muy talentoso!"
];
const bearLoses = [
  "Awww, noooo… 🥺",
  "Mhp… eso no me lo esperaba.",
  "Ño ño ño, ¡osito siempre debe ganar!",
  "Esho no se le hace a un bebé osito.",
  "Mi corazoncito de peluche… 💔",
  "¡Me ganaste por una naricita!",
  "P-pero… ¡yo ya estaba celebrando!",
  "Osito necesita un abracito después de eso.",
  "¡La miel me distrajo! Lo juro.",
  "Bueno… ganaste esta, humano grandote."
];
const draws = [
  "¡Empate! Nuestras patitas pensaron igual.",
  "Jijiji, estamos igual de listillos.",
  "¡Ni tú ni yo! Otra vez, bebé.",
  "Osito detecta un rival muy fuerte…"
];
const $ = id => document.getElementById(id);
let round = 1, playerScore = 0, bearScore = 0;
let playerRounds = 0, bearRounds = 0, streak = 0;
let honeyAvailable = true, honeyArmed = false, busy = false;

function random(list) { return list[Math.floor(Math.random() * list.length)]; }
function update() {
  $("roundLabel").textContent = `RONDA ${round} DE 3`;
  $("playerScore").textContent = playerScore;
  $("bearScore").textContent = bearScore;
  $("playerRounds").textContent = playerRounds;
  $("bearRounds").textContent = bearRounds;
  document.querySelectorAll(".round-dots i").forEach((dot, i) => {
    dot.classList.toggle("active", i === round - 1);
    dot.style.background = i < round - 1 ? "#d58a9d" : "";
  });
  $("streakCount").textContent = `${streak} / 3`;
  $("streakFill").style.width = `${Math.min(streak, 3) / 3 * 100}%`;
  $("streakMessage").textContent = streak >= 3 ? "¡RACHA PERFECTA! ¡Osito está impresionadísimo! ✨" : "¡Consigue 3 seguidas para una celebración especial!";
  $("powerStatus").textContent = honeyAvailable ? (honeyArmed ? "¡Lista! La próxima derrota se convertirá en empate." : "Disponible: salva una derrota por ronda.") : "Miel utilizada en esta ronda.";
  $("honeyButton").disabled = !honeyAvailable || busy;
  $("honeyButton").textContent = honeyArmed ? "Miel activada ✓" : "Usar miel";
}
function say(message, mood = "bounce") {
  $("speechBubble").textContent = message;
  $("bear").classList.remove("bounce", "wiggle");
  void $("bear").offsetWidth;
  $("bear").classList.add(mood);
}
function outcome(p, b) {
  if (p === b) return "draw";
  if ((p === "rock" && b === "scissors") || (p === "paper" && b === "rock") || (p === "scissors" && b === "paper")) return "player";
  return "bear";
}
function setButtons(disabled) {
  document.querySelectorAll(".choice").forEach(button => button.disabled = disabled);
  $("honeyButton").disabled = disabled || !honeyAvailable;
}
function countdown() {
  return new Promise(resolve => {
    const el = $("countdown");
    const steps = ["3", "2", "1", "¡YA!"];
    let i = 0;
    el.classList.remove("hidden");
    el.textContent = steps[i];
    const timer = setInterval(() => {
      i++;
      if (i >= steps.length) {
        clearInterval(timer);
        el.classList.add("hidden");
        resolve();
      } else el.textContent = steps[i];
    }, 330);
  });
}
async function play(playerMove) {
  if (busy) return;
  busy = true;
  setButtons(true);
  $("battleResult").textContent = "Osito está pensando su jugada…";
  say("¡Piedra, papel o tijera…! ¡No mires mi patita!", "wiggle");
  await countdown();

  const bearMove = random(Object.keys(moves));
  let result = outcome(playerMove, bearMove);
  let saved = false;
  if (result === "bear" && honeyArmed) {
    result = "draw";
    honeyArmed = false;
    honeyAvailable = false;
    saved = true;
  }
  $("playerHand").textContent = moves[playerMove].icon;
  $("bearHand").textContent = moves[bearMove].icon;

  if (result === "player") {
    playerScore++;
    streak++;
    say(random(bearLoses));
    $("battleResult").textContent = `¡Ganaste! ${moves[playerMove].name} vence a ${moves[bearMove].name}.`;
    if (streak >= 3) say("¡¡TRES VICTORIAS SEGUIDAS!! ¡Eres increíble, bebé! ✨");
  } else if (result === "bear") {
    bearScore++;
    streak = 0;
    say(random(bearWins));
    $("battleResult").textContent = `Osito ganó: ${moves[bearMove].name} vence a ${moves[playerMove].name}.`;
  } else {
    streak = 0;
    say(saved ? "¡PLOP! La miel te salvó de perder. ¡Qué astuto! 🍯" : random(draws));
    $("battleResult").textContent = saved ? "¡La miel mágica convirtió tu derrota en empate!" : "¡Empate! Nadie suma puntos.";
  }
  update();

  if (playerScore >= 2 || bearScore >= 2) {
    busy = false;
    setButtons(true);
    setTimeout(finishRound, 700);
  } else {
    busy = false;
    setButtons(false);
  }
}
function finishRound() {
  const playerWon = playerScore > bearScore;
  if (playerWon) playerRounds++; else bearRounds++;
  update();

  if (round === 3) {
    const playerWonMatch = playerRounds > bearRounds;
    $("modalTitle").textContent = playerWonMatch ? "¡GANASTE, BEBÉ! ♡" : "¡Osito ganó el jueguito!";
    $("modalText").textContent = playerWonMatch
      ? "Yeiy, que boñito juego bebe ochito feliz, tome codigos mamii tiii"
      : "¡Chiiii! Osito ganó esta vez. ¿Me das otra oportunidad para jugar contigo?";
    $("modalButton").textContent = playerWonMatch ? "Ver mi regalito ♡" : "Intentar de nuevo ♡";
    $("modalButton").onclick = playerWonMatch ? showEnding : resetGame;
  } else {
    $("modalTitle").textContent = playerWon ? "¡Ronda para ti! ♡" : "¡Osito se llevó la ronda!";
    $("modalText").textContent = playerWon
      ? `¡Chiiii! Me ganaste la ronda ${round}. ¡Pero todavía tengo miel y esperanza!`
      : `Jejeje, esta ronda es mía. ¡No te rindas, bebé! Todavía quedan rondas.`;
    $("modalButton").textContent = `Ir a la ronda ${round + 1} ♡`;
    $("modalButton").onclick = nextRound;
  }
  $("modal").classList.remove("hidden");
}
function nextRound() {
  round++; playerScore = 0; bearScore = 0; streak = 0;
  honeyAvailable = true; honeyArmed = false; busy = false;
  $("playerHand").textContent = "?"; $("bearHand").textContent = "?";
  $("battleResult").textContent = "¡Nueva ronda! Elige tu jugada.";
  $("modal").classList.add("hidden");
  setButtons(false); update();
  say("¡Ronda nueva! Osito está listooo. ♡");
}
function showEnding() {
  $("modal").classList.add("hidden");
  $("ending").classList.remove("hidden");
}
function resetGame() {
  round = 1; playerScore = 0; bearScore = 0; playerRounds = 0; bearRounds = 0; streak = 0;
  honeyAvailable = true; honeyArmed = false; busy = false;
  $("playerHand").textContent = "?"; $("bearHand").textContent = "?";
  $("battleResult").textContent = "Elige tu jugada, pequeñín.";
  $("modal").classList.add("hidden");
  $("ending").classList.add("hidden");
  setButtons(false); update();
  say("¡Holiii, bebé! ¿Listo para jugar conmigo? ♡");
}
$("honeyButton").addEventListener("click", () => {
  if (!honeyAvailable || busy || honeyArmed) return;
  honeyArmed = true;
  say("¡Miel mágica activada! Tu corazoncito está protegido. 🍯");
  update();
});
$("playAgain").addEventListener("click", resetGame);
document.querySelectorAll(".choice").forEach(button => button.addEventListener("click", () => play(button.dataset.move)));
update();
