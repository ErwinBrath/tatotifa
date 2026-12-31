const LOCK_KEY = "jabali_game_v2_locked";

const STAGES = [
  {
    id: 1,
    label: "Hacha · Talar el árbol",
    prompt: "Muévete hasta el árbol y pulsa el aviso para conseguir madera.",
    clipSrc: "assets/etapa1_arbol.mp4",
    icon: "🌳",
    location: "Árbol",
    x: 24,
    y: 72,
    reward: { wood: 3 },
    cost: { energy: 12, hunger: 5, thirst: 9 }
  },
  {
    id: 2,
    label: "Caza · Jabalí",
    prompt: "Muévete hasta el jabalí y pulsa el aviso para conseguir carne.",
    clipSrc: "assets/etapa2_jabali.mp4",
    icon: "🐗",
    location: "Jabalí",
    x: 76,
    y: 70,
    reward: { meat: 2 },
    cost: { energy: 16, hunger: 8, thirst: 13 }
  },
  {
    id: 3,
    label: "Caza · Ciervo",
    prompt: "Muévete hasta el ciervo y pulsa el aviso para conseguir comida.",
    clipSrc: "assets/etapa3_ciervo.mp4",
    icon: "🦌",
    location: "Ciervo",
    x: 51,
    y: 23,
    reward: { food: 2 },
    cost: { energy: 20, hunger: 10, thirst: 16 }
  },
  {
    id: 4,
    label: "Fuego · Cocinar",
    prompt: "Llega a la fogata y pulsa el aviso para cocinar y recuperar hambre.",
    clipSrc: "assets/etapa4_cocinar.mp4",
    icon: "🔥",
    location: "Fogata",
    x: 20,
    y: 25,
    reward: { food: 1 },
    cost: { energy: 8, hunger: -30, thirst: 5 }
  },
  {
    id: 5,
    label: "Refugio · Construir",
    prompt: "Llega al claro y pulsa el aviso para construir un refugio.",
    clipSrc: "assets/etapa5_refugio.mp4",
    icon: "🛖",
    location: "Refugio",
    x: 78,
    y: 24,
    reward: { shelter: 1 },
    cost: { energy: 8, hunger: 6, thirst: 7 }
  },
  {
    id: 6,
    label: "Agua · Descanso",
    prompt: "Llega al manantial y pulsa el aviso para beber y descansar.",
    clipSrc: "assets/etapa6_bebida.mp4",
    icon: "💧",
    location: "Manantial",
    x: 51,
    y: 75,
    reward: { water: 1 },
    cost: { energy: -10, hunger: 2, thirst: -45 }
  }
];

const bootScreen = document.getElementById("boot-screen");
const startBtn = document.getElementById("start-btn");
const world = document.getElementById("world");
const bgStill = document.getElementById("bg-still");
const hotspotBtn = document.getElementById("hotspot-btn");
const promptText = document.getElementById("prompt-text");
const videoLayer = document.getElementById("video-layer");
const clipPlayer = document.getElementById("clip-player");
const endingLayer = document.getElementById("ending-layer");
const endingText = document.getElementById("ending-text");
const mapArea = document.getElementById("map-area");
const stageSpaces = document.getElementById("stage-spaces");
const player = document.getElementById("player");
const stageTitle = document.getElementById("stage-title");
const resources = { wood: 0, meat: 0, food: 0, water: 0, shelter: 0 };
const survival = { energy: 100, hunger: 100, thirst: 100 };
const playerPosition = { x: 14, y: 76 };
const pressedDirections = new Set();

let stageIndex = 0;
let isTransitioning = false;

const resourceElements = {
  wood: document.getElementById("wood-count"),
  meat: document.getElementById("meat-count"),
  food: document.getElementById("food-count"),
  water: document.getElementById("water-count"),
  shelter: document.getElementById("shelter-count")
};

const meterElements = {
  energy: [document.getElementById("energy-fill"), document.getElementById("energy-value")],
  hunger: [document.getElementById("hunger-fill"), document.getElementById("hunger-value")],
  thirst: [document.getElementById("thirst-fill"), document.getElementById("thirst-value")]
};

STAGES.forEach((stage, index) => {
  const space = document.createElement("div");
  space.className = `stage-space${index ? " locked" : " active"}`;
  space.id = `stage-space-${stage.id}`;
  space.style.setProperty("--x", `${stage.x}%`);
  space.style.setProperty("--y", `${stage.y}%`);
  space.setAttribute("aria-label", `Etapa ${stage.id}: ${stage.label}`);
  const marker = document.createElement("span");
  marker.className = "space-marker";
  marker.textContent = stage.icon;
  const label = document.createElement("span");
  label.textContent = `${stage.id}. ${stage.location}`;
  space.append(marker, label);
  stageSpaces.appendChild(space);
});

function updateHud() {
  Object.entries(resources).forEach(([name, amount]) => {
    resourceElements[name].textContent = amount;
  });

  Object.entries(survival).forEach(([name, value]) => {
    const amount = Math.max(0, Math.min(100, value));
    survival[name] = amount;
    const [fill, label] = meterElements[name];
    fill.style.width = `${amount}%`;
    fill.style.backgroundColor = amount <= 25 ? "#d75b48" : "";
    label.textContent = `${amount}%`;
  });
}

function placePlayer() {
  player.style.left = `${playerPosition.x}%`;
  player.style.top = `${playerPosition.y}%`;
}

function updateSpaceProgress() {
  STAGES.forEach((stage, index) => {
    const space = document.getElementById(`stage-space-${stage.id}`);
    space.classList.toggle("active", index === stageIndex);
    space.classList.toggle("done", index < stageIndex);
    space.classList.toggle("locked", index > stageIndex);
  });
}

function updateArrivalPrompt() {
  if (isTransitioning || !world.classList.contains("active")) return;
  const stage = STAGES[stageIndex];
  const bounds = mapArea.getBoundingClientRect();
  const dx = (playerPosition.x - stage.x) * bounds.width / 100;
  const dy = (playerPosition.y - stage.y) * bounds.height / 100;
  const arrived = Math.hypot(dx, dy) < 59;

  hotspotBtn.classList.toggle("visible", arrived);
  if (arrived) {
    hotspotBtn.textContent = `▶ ${stage.label}`;
    hotspotBtn.style.left = `${stage.x}%`;
    hotspotBtn.style.top = `${stage.y}%`;
    promptText.textContent = "¡Has llegado! Pulsa el aviso para ver la escena.";
  } else {
    promptText.textContent = `${stage.prompt} · Flechas o WASD para moverte.`;
  }
}

function movePlayer(direction, distance) {
  if (!world.classList.contains("active") || isTransitioning) return;
  const bounds = mapArea.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const horizontal = direction === "left" ? -1 : direction === "right" ? 1 : 0;
  const vertical = direction === "up" ? -1 : direction === "down" ? 1 : 0;
  playerPosition.x = Math.max(4, Math.min(96, playerPosition.x + horizontal * distance / bounds.width * 100));
  playerPosition.y = Math.max(7, Math.min(93, playerPosition.y + vertical * distance / bounds.height * 100));
  placePlayer();
  updateArrivalPrompt();
}

function animationFrame(timestamp) {
  const elapsed = animationFrame.lastTime ? Math.min((timestamp - animationFrame.lastTime) / 1000, 0.05) : 0;
  animationFrame.lastTime = timestamp;
  if (pressedDirections.size && !isTransitioning) {
    const diagonalScale = pressedDirections.size > 1 ? Math.SQRT1_2 : 1;
    pressedDirections.forEach((direction) => movePlayer(direction, 220 * elapsed * diagonalScale));
  }
  requestAnimationFrame(animationFrame);
}
requestAnimationFrame(animationFrame);

const keyDirections = {
  ArrowUp: "up", w: "up", W: "up",
  ArrowDown: "down", s: "down", S: "down",
  ArrowLeft: "left", a: "left", A: "left",
  ArrowRight: "right", d: "right", D: "right"
};

document.addEventListener("keydown", (event) => {
  const direction = keyDirections[event.key];
  if (!direction || !world.classList.contains("active")) return;
  event.preventDefault();
  if (!pressedDirections.has(direction)) movePlayer(direction, 18);
  pressedDirections.add(direction);
});

document.addEventListener("keyup", (event) => {
  const direction = keyDirections[event.key];
  if (direction) pressedDirections.delete(direction);
});
window.addEventListener("blur", () => pressedDirections.clear());

document.querySelectorAll(".direction").forEach((button) => {
  const direction = button.dataset.direction;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    movePlayer(direction, 18);
    pressedDirections.add(direction);
  });
  const release = () => pressedDirections.delete(direction);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

function lockGamePermanently() {
  pressedDirections.clear();
  localStorage.setItem(LOCK_KEY, "true");
  world.classList.remove("active");
  videoLayer.classList.remove("visible");
  bootScreen.style.display = "none";
  endingLayer.classList.add("fade-in");
  setTimeout(() => endingText.classList.add("show"), 900);
}

if (localStorage.getItem(LOCK_KEY) === "true") {
  lockGamePermanently();
}

startBtn.addEventListener("click", () => {
  if (localStorage.getItem(LOCK_KEY) === "true") {
    lockGamePermanently();
    return;
  }
  bootScreen.style.display = "none";
  enterStage(0);
});

function enterStage(index) {
  stageIndex = index;
  isTransitioning = false;
  const stage = STAGES[stageIndex];

  world.classList.add("active");
  hotspotBtn.classList.remove("visible");
  stageTitle.textContent = `Etapa ${stage.id} de ${STAGES.length} · ${stage.label}`;
  updateSpaceProgress();
  updateHud();
  placePlayer();
  updateArrivalPrompt();

  bgStill.src = stage.clipSrc;
  bgStill.load();
  bgStill.addEventListener("loadeddata", () => {
    bgStill.currentTime = 0.1;
    bgStill.pause();
  }, { once: true });
}

hotspotBtn.addEventListener("click", () => {
  if (isTransitioning) return;
  updateArrivalPrompt();
  if (hotspotBtn.classList.contains("visible")) playStageClip(STAGES[stageIndex]);
});

function playStageClip(stage) {
  isTransitioning = true;
  pressedDirections.clear();
  hotspotBtn.classList.remove("visible");
  clipPlayer.pause();
  clipPlayer.src = stage.clipSrc;
  clipPlayer.muted = false;
  clipPlayer.volume = 1.0;
  clipPlayer.load();
  clipPlayer.addEventListener("ended", finishStageClip, { once: true });

  videoLayer.classList.add("visible");
  clipPlayer.play().catch((error) => {
    isTransitioning = false;
    videoLayer.classList.remove("visible");
    updateArrivalPrompt();
    promptText.textContent = `No se pudo reproducir el vídeo: ${error.message}`;
  });
}

function finishStageClip() {
  videoLayer.classList.remove("visible");
  const stage = STAGES[stageIndex];
  Object.entries(stage.reward).forEach(([name, amount]) => { resources[name] += amount; });
  Object.entries(stage.cost).forEach(([name, amount]) => { survival[name] -= amount; });
  updateHud();
  promptText.textContent = "Recursos actualizados. ¡Continúa hacia la siguiente etapa!";

  setTimeout(() => {
    if (stageIndex + 1 < STAGES.length) {
      playerPosition.x = stage.x;
      playerPosition.y = stage.y;
      enterStage(stageIndex + 1);
    } else {
      lockGamePermanently();
    }
  }, 750);
}
