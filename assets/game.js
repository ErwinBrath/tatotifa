const EVENTS = [
  {
    id: "tree",
    label: "Talar el árbol",
    prompt: "Tala el árbol para recoger madera.",
    clipSrc: "assets/etapa1_arbol.mp4",
    location: "Árbol",
    x: 24,
    y: 72,
    reward: { wood: 3 },
    cost: { energy: 12, hunger: 5, thirst: 9 }
  },
  {
    id: "boar",
    label: "Cazar al jabalí",
    prompt: "Caza al jabalí para conseguir carne.",
    clipSrc: "assets/etapa2_jabali.mp4",
    location: "Jabalí",
    x: 76,
    y: 70,
    reward: { meat: 2 },
    cost: { energy: 16, hunger: 8, thirst: 13 }
  },
  {
    id: "deer",
    label: "Cazar al ciervo",
    prompt: "Caza al ciervo para conseguir comida.",
    clipSrc: "assets/etapa3_ciervo.mp4",
    location: "Ciervo",
    x: 51,
    y: 23,
    reward: { food: 2 },
    cost: { energy: 20, hunger: 10, thirst: 16 }
  },
  {
    id: "cook",
    label: "Cocinar en la fogata",
    prompt: "Cocina en la fogata para preparar comida y recuperar fuerzas.",
    clipSrc: "assets/etapa4_cocinar.mp4",
    location: "Fogata",
    x: 20,
    y: 25,
    reward: { food: 1 },
    cost: { energy: 8, hunger: -30, thirst: 5 }
  },
  {
    id: "shelter",
    label: "Construir un refugio",
    prompt: "Construye un refugio para protegerte.",
    clipSrc: "assets/etapa5_refugio.mp4",
    location: "Refugio",
    x: 78,
    y: 24,
    reward: { shelter: 1 },
    cost: { energy: 8, hunger: 6, thirst: 7 }
  },
  {
    id: "water",
    label: "Beber y descansar",
    prompt: "Bebe agua del manantial y descansa.",
    clipSrc: "assets/etapa6_bebida.mp4",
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
const mapArea = document.getElementById("map-area");
const mapWorld = document.getElementById("map-world");
const eventSpaces = document.getElementById("event-spaces");
const player = document.getElementById("player");
const worldStatus = document.getElementById("world-status");
const resourcesHud = document.getElementById("resources-hud");
const survivalHud = document.getElementById("survival-hud");
const resources = { wood: 0, meat: 0, food: 0, water: 0, shelter: 0 };
const survival = { energy: 100, hunger: 100, thirst: 100 };
const playerPosition = { x: 14, y: 76 };
const pressedDirections = new Set();
const experiencedEvents = new Set();

let isTransitioning = false;
let nearbyEvent = null;
let playingEvent = null;

const compactHud = window.matchMedia("(max-width: 640px)");
resourcesHud.open = !compactHud.matches;
survivalHud.open = !compactHud.matches;

[resourcesHud, survivalHud].forEach((hud) => {
  hud.addEventListener("toggle", () => {
    if (!compactHud.matches || !hud.open) return;
    const otherHud = hud === resourcesHud ? survivalHud : resourcesHud;
    otherHud.open = false;
  });
});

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

EVENTS.forEach((event) => {
  const space = document.createElement("div");
  space.className = "event-space available";
  space.id = `event-space-${event.id}`;
  space.style.setProperty("--x", `${event.x}%`);
  space.style.setProperty("--y", `${event.y}%`);
  space.setAttribute("aria-label", `Acción: ${event.label} en ${event.location}`);
  const marker = document.createElement("span");
  marker.className = "space-marker";
  const label = document.createElement("span");
  label.textContent = event.location;
  space.append(marker, label);
  eventSpaces.appendChild(space);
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
  updateCamera();
}

function updateCamera() {
  const viewportWidth = mapArea.clientWidth;
  const viewportHeight = mapArea.clientHeight;
  const worldWidth = mapWorld.offsetWidth;
  const worldHeight = mapWorld.offsetHeight;
  if (!viewportWidth || !viewportHeight || !worldWidth || !worldHeight) return;

  const offsetX = Math.max(
    viewportWidth - worldWidth,
    Math.min(0, viewportWidth / 2 - playerPosition.x / 100 * worldWidth)
  );
  const offsetY = Math.max(
    viewportHeight - worldHeight,
    Math.min(0, viewportHeight / 2 - playerPosition.y / 100 * worldHeight)
  );
  mapWorld.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
}

function updateEventMarkers() {
  EVENTS.forEach((event) => {
    const space = document.getElementById(`event-space-${event.id}`);
    space.classList.toggle("nearby", event === nearbyEvent);
    space.classList.toggle("experienced", experiencedEvents.has(event.id));
  });
}

function updateWorldStatus() {
  worldStatus.textContent = `Exploración libre · ${experiencedEvents.size} situaciones vividas`;
}

function findNearbyEvent() {
  const worldWidth = mapWorld.offsetWidth;
  const worldHeight = mapWorld.offsetHeight;
  let closestEvent = null;
  let closestDistance = 59;

  EVENTS.forEach((event) => {
    const dx = (playerPosition.x - event.x) * worldWidth / 100;
    const dy = (playerPosition.y - event.y) * worldHeight / 100;
    const distance = Math.hypot(dx, dy);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestEvent = event;
    }
  });
  return closestEvent;
}

function updateArrivalPrompt() {
  if (isTransitioning || !world.classList.contains("active")) return;
  nearbyEvent = findNearbyEvent();
  updateEventMarkers();
  hotspotBtn.classList.toggle("visible", nearbyEvent !== null);

  if (nearbyEvent) {
    const hasExperienced = experiencedEvents.has(nearbyEvent.id);
    hotspotBtn.textContent = `${hasExperienced ? "↻ REPETIR" : "ACCIONAR"} · ${nearbyEvent.label}`;
    hotspotBtn.style.left = `clamp(120px, ${nearbyEvent.x}%, calc(100% - 120px))`;
    hotspotBtn.style.top = `${nearbyEvent.y}%`;
    promptText.textContent = `Estás cerca de ${nearbyEvent.location}. Pulsa el aviso para ${hasExperienced ? "repetir" : "realizar"} la acción.`;
  } else {
    promptText.textContent = "Explora libremente y acércate a cualquier lugar · Flechas o WASD para moverte.";
  }
}

function movePlayer(direction, distance) {
  if (!world.classList.contains("active") || isTransitioning) return;
  const worldWidth = mapWorld.offsetWidth;
  const worldHeight = mapWorld.offsetHeight;
  if (!worldWidth || !worldHeight) return;
  const horizontal = direction === "left" ? -1 : direction === "right" ? 1 : 0;
  const vertical = direction === "up" ? -1 : direction === "down" ? 1 : 0;
  playerPosition.x = Math.max(4, Math.min(96, playerPosition.x + horizontal * distance / worldWidth * 100));
  playerPosition.y = Math.max(7, Math.min(93, playerPosition.y + vertical * distance / worldHeight * 100));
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
window.addEventListener("resize", () => {
  placePlayer();
  updateArrivalPrompt();
});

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

startBtn.addEventListener("click", () => {
  bootScreen.style.display = "none";
  startExploration();
});

function startExploration() {
  isTransitioning = false;
  world.classList.add("active");
  hotspotBtn.classList.remove("visible");
  updateWorldStatus();
  updateEventMarkers();
  updateHud();
  placePlayer();
  updateArrivalPrompt();

  bgStill.src = EVENTS[0].clipSrc;
  bgStill.load();
  bgStill.addEventListener("loadeddata", () => {
    bgStill.currentTime = 0.1;
    bgStill.pause();
  }, { once: true });
}

hotspotBtn.addEventListener("click", () => {
  if (isTransitioning || !nearbyEvent) return;
  updateArrivalPrompt();
  if (nearbyEvent && hotspotBtn.classList.contains("visible")) playEventClip(nearbyEvent);
});

function playEventClip(event) {
  isTransitioning = true;
  playingEvent = event;
  pressedDirections.clear();
  hotspotBtn.classList.remove("visible");
  clipPlayer.pause();
  clipPlayer.src = event.clipSrc;
  clipPlayer.muted = false;
  clipPlayer.volume = 1.0;
  clipPlayer.load();
  clipPlayer.addEventListener("ended", finishEventClip, { once: true });

  videoLayer.classList.add("visible");
  clipPlayer.play().catch((error) => {
    clipPlayer.removeEventListener("ended", finishEventClip);
    isTransitioning = false;
    playingEvent = null;
    videoLayer.classList.remove("visible");
    updateArrivalPrompt();
    promptText.textContent = `No se pudo reproducir el vídeo: ${error.message}`;
  });
}

function finishEventClip() {
  videoLayer.classList.remove("visible");
  const event = playingEvent;
  if (!event) return;
  const firstVisit = !experiencedEvents.has(event.id);

  setTimeout(() => {
    if (firstVisit) {
      experiencedEvents.add(event.id);
      Object.entries(event.reward).forEach(([name, amount]) => { resources[name] += amount; });
      Object.entries(event.cost).forEach(([name, amount]) => { survival[name] -= amount; });
      updateHud();
      updateWorldStatus();
      promptText.textContent = `${event.prompt} Recursos actualizados.`;
    } else {
      promptText.textContent = `Has repetido: ${event.label}. La recompensa solo se obtiene la primera vez.`;
    }
    playingEvent = null;
    isTransitioning = false;
    updateArrivalPrompt();
  }, 750);
}
