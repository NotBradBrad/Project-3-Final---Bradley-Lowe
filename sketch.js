// BACKGROUND

let spaceBackground;
let backgroundY = 0;
let scrollSpeed = 2.5;

const assetURL = "https://raw.githubusercontent.com/NotBradBrad/Project-3-Final---Bradley-Lowe/main/assets/";

// MUSIC

let musicTracks = {};
let currentMusic = null;
let musicStarted = false;
let musicVolume = 0.5;
let musicFadeDuration = 1000;
let musicFade = null;

let baseMusicVolume = 0;
let duckMultiplier = 1;
let achievementSoundPlaying = false;

// SOUND EFFECTS

let soundEffects = {};

function setupSoundEffects() {
  soundEffects = {
    damage: new Audio(assetURL + "metalthunk.mp3"),
    achievement: new Audio(assetURL + "alert.mp3"),
    click: new Audio(assetURL + "vgmenuhighlight.mp3")
  };

  soundEffects.damage.volume = 0.4;
  soundEffects.achievement.volume = 0.65;
  soundEffects.click.volume = 0.4;

  for (let sound of Object.values(soundEffects)) {
    sound.preload = "auto";
    sound.loop = false;

    sound.addEventListener("error", () => {
      console.log("Sound could not be loaded:", sound.src);
    });
  }

  soundEffects.achievement.addEventListener("ended", () => {
    achievementSoundPlaying = false;
  });

  soundEffects.achievement.addEventListener("error", () => {
    achievementSoundPlaying = false;
  });
}

function playSoundEffect(type) {
  if (!musicStarted || !soundEffects[type]) return;

  let sound = soundEffects[type];

  sound.pause();
  sound.currentTime = 0;

  if (type === "achievement") {
    achievementSoundPlaying = true;
    duckMultiplier = 0.5;
  }

  sound.play().catch(error => {
    console.log("Sound playback:", error);

    if (type === "achievement") {
      achievementSoundPlaying = false;
    }
  });
}

function setupMusic() {
  musicTracks = {
    menu: new Audio(assetURL + "Exploration%20Theme.mp3"),
    game: new Audio(assetURL + "vintage_menu.mp3"),
    gameover: new Audio(assetURL + "No%20Hope.mp3")
  };

  for (let track of Object.values(musicTracks)) {
    track.loop = true;
    track.volume = 0;
    track.preload = "auto";

    track.addEventListener("error", () => {
      console.log("Music could not be loaded:", track.src);
    });
  }
}

function getMusicType(target) {
  if (target === "game") return "game";
  if (target === "gameover") return "gameover";
  return "menu";
}

function activateMusic() {
  if (!musicStarted) {
    musicStarted = true;
    playMusic(getMusicType(screen));
  } else if (
    currentMusic &&
    musicTracks[currentMusic].paused &&
    transitionPhase === ""
  ) {
    musicTracks[currentMusic].play().catch(error => {
      console.log("Audio playback:", error);
    });
  }
}

function playMusic(type) {
  if (!musicStarted || !musicTracks[type]) return;
  if (currentMusic === type) return;

  for (let track of Object.values(musicTracks)) {
    track.pause();
    track.currentTime = 0;
    track.volume = 0;
  }

  currentMusic = type;
  baseMusicVolume = 0;

  let track = musicTracks[type];

  track.play().catch(error => {
    console.log("Audio playback:", error);
  });

  musicFade = {
    track: track,
    startVolume: 0,
    endVolume: musicVolume,
    startTime: performance.now(),
    duration: musicFadeDuration,
    stopAfter: false
  };
}

function fadeOutMusic() {
  if (!currentMusic) return;

  let track = musicTracks[currentMusic];

  musicFade = {
    track: track,
    startVolume: baseMusicVolume,
    endVolume: 0,
    startTime: performance.now(),
    duration: 800,
    stopAfter: true
  };
}

function updateMusic() {
  if (musicFade) {
    let progress = Math.min(
      (performance.now() - musicFade.startTime) /
      musicFade.duration,
      1
    );

    baseMusicVolume =
      musicFade.startVolume +
      (musicFade.endVolume - musicFade.startVolume) *
      progress;

    if (progress >= 1) {
      if (musicFade.stopAfter) {
        musicFade.track.pause();
        musicFade.track.currentTime = 0;
        musicFade.track.volume = 0;

        currentMusic = null;
        baseMusicVolume = 0;
      }

      musicFade = null;
    }
  }

  let targetDuck = 1;

  if (
    achievementSoundPlaying &&
    currentMusic === "game"
  ) {
    targetDuck = 0.5;
  }

  let fadeAmount = Math.min(deltaTime / 450, 1);

  duckMultiplier +=
    (targetDuck - duckMultiplier) * fadeAmount;

  if (Math.abs(targetDuck - duckMultiplier) < 0.005) {
    duckMultiplier = targetDuck;
  }

  if (currentMusic) {
    let multiplier =
      currentMusic === "game" ? duckMultiplier : 1;

    musicTracks[currentMusic].volume = Math.max(
      0,
      Math.min(baseMusicVolume * multiplier, 1)
    );
  }
}

// SCREEN VARIABLES

let screen = "menu";
let nextScreen = "";
let transitionPhase = "";
let transitionOpacity = 0;
let transitionSpeed = 5;

let buttons = [];
let selectedDifficulty = "Normal";
let menuStars = [];

let resetConfirmationOpen = false;

// PLAYER VARIABLES

let playerX = 480;
let playerY = 600;
let playerSpeed = 6;

let playerMoving = false;
let movementX = 0;
let movementY = 0;

let airParticles = [];

// GAME VARIABLES

let score = 0;
let distanceTraveled = 0;
let lives = 3;
let gameEnded = false;
let difficulty = "Normal";

// OBSTACLE VARIABLES

let obstacles = [];
let lastSpawn = 0;
let dodgeRadius = 100;

let lastCometSpawn = -15000;
let cometCooldown = 8000;

let speedMultiplier = 1.2;
let spawnInterval = 1000;
let minObstacles = 4;
let maxObstacles = 4;

// OBSTACLE COLLISION SETTINGS

let obstacleBounce = 0.65;
let collisionPasses = 3;

// DAMAGE VARIABLES

let invincibleUntil = 0;
let invincibilityDuration = 3000;

// ACHIEVEMENT VARIABLES

let cometsDodged = 0;
let damageTaken = false;
let lastStandStart = null;
let hardUnlocked = false;

let notificationQueue = [];
let activeNotification = null;
let notificationStart = 0;
let notificationDuration = 3000;

let achievements = [
  {
    id: "liftoff",
    name: "Just Getting Started",
    description: "Reach 500 m",
    unlocked: false
  },
  {
    id: "leavingEarth",
    name: "Space Rookie",
    description: "Reach 1,000 m",
    unlocked: false
  },
  {
    id: "beyondMoon",
    name: "Cosmic Wanderer",
    description: "Reach 2,500 m",
    unlocked: false
  },
  {
    id: "spaceExplorer",
    name: "Space Explorer",
    description: "Reach 5,000 m",
    unlocked: false
  },
  {
    id: "unknown",
    name: "Into the Unknown",
    description: "Reach 7,500 m",
    unlocked: false
  },
  {
    id: "amongStars",
    name: "Among the Stars",
    description: "Reach 10,000 m",
    unlocked: false
  },
  {
    id: "beyondInfinity",
    name: "Beyond Infinity",
    description: "Reach 15,000 m",
    unlocked: false
  },
  {
    id: "cosmicLegend",
    name: "Cosmic Legend",
    description: "Reach 25,000 m",
    unlocked: false
  },
  {
    id: "firstFlight",
    name: "Getting the Hang of It",
    description: "Reach 5,000 m on Easy",
    unlocked: false
  },
  {
    id: "breakingBoundaries",
    name: "Breaking Boundaries",
    description: "Reach 5,000 m on Normal",
    unlocked: false
  },
  {
    id: "againstAllOdds",
    name: "Against All Odds",
    description: "Reach 5,000 m on Hard",
    unlocked: false
  },
  {
    id: "masterCosmos",
    name: "Master of the Cosmos",
    description: "Reach 10,000 m on Hard",
    unlocked: false
  },
  {
    id: "untouchable",
    name: "Untouchable",
    description: "Reach 2,500 m without damage",
    unlocked: false
  },
  {
    id: "lastStand",
    name: "Last Stand",
    description: "Travel 1,000 m with one life",
    unlocked: false
  },
  {
    id: "closeEncounter",
    name: "Close Encounter",
    description: "Dodge 10 comets in one run",
    unlocked: false
  },
  {
    id: "cosmicFortune",
    name: "Cosmic Fortune",
    description: "Earn 50,000 points in one run",
    unlocked: false
  }
];

// DIFFICULTY SETTINGS

let difficultySettings = {
  Easy: [
    [0, 0.9, 1300, 6, 2, 2, 2],
    [500, 1, 1250, 6.5, 2.5, 2, 3],
    [1000, 1.1, 1200, 7, 3, 3, 3],
    [2000, 1.2, 1200, 8, 3.8, 3, 4],
    [3500, 1.3, 1250, 8.5, 4.8, 3, 4],
    [5000, 1.4, 1300, 9, 6, 3, 4],
    [7500, 1.5, 1300, 10, 7, 3, 4],
    [10000, 1.6, 1300, 11, 8, 3, 4]
  ],

  Normal: [
    [0, 1.2, 1000, 6, 2.5, 4, 4],
    [500, 1.3, 950, 6.5, 3, 4, 5],
    [1000, 1.45, 900, 7, 3.5, 5, 5],
    [2000, 1.55, 1000, 8, 4.5, 4, 5],
    [3500, 1.65, 1050, 9, 5.5, 4, 5],
    [5000, 1.75, 1100, 10, 7, 4, 5],
    [7500, 1.85, 1100, 11, 8.5, 4, 5],
    [10000, 2, 1100, 12, 10, 4, 5]
  ],

  Hard: [
    [0, 1.4, 850, 7.5, 3, 5, 5],
    [500, 1.55, 800, 8, 3.8, 5, 6],
    [1000, 1.75, 750, 8.5, 4.5, 6, 6],
    [2000, 1.85, 850, 10, 6, 5, 6],
    [3500, 2, 850, 11, 7.5, 5, 6],
    [5000, 2.15, 900, 12, 9, 5, 6],
    [7500, 2.3, 900, 13, 11, 5, 6],
    [10000, 2.5, 900, 14, 13, 5, 6]
  ]
};

// SETUP

async function setup() {
  createCanvas(960, 720);

  setupMusic();
  setupSoundEffects();

  try {
    spaceBackground = await loadImage(
      assetURL + "bg_space_seamless.png"
    );
  } catch (error) {
    console.log("Background could not be loaded.");
  }

  textFont("monospace");

  for (let i = 0; i < 100; i++) {
    menuStars.push({
      x: random(width),
      y: random(height),
      size: random(1, 3),
      phase: random(TWO_PI)
    });
  }

  loadAchievements();
}

// DRAW

function draw() {
  background(8, 12, 30);

  buttons = [];

  if (screen === "menu") drawMainMenu();
  if (screen === "difficulty") drawDifficultyMenu();
  if (screen === "controls") drawControlsMenu();
  if (screen === "achievements") drawAchievementsMenu();
  if (screen === "game") drawGame();
  if (screen === "gameover") drawGameOver();

  if (
    screen === "achievements" &&
    resetConfirmationOpen
  ) {
    drawResetConfirmation();
  }

  updateMusic();
  updateTransition();

  if (transitionOpacity > 0) {
    push();
    noStroke();
    fill(0, transitionOpacity);
    rect(0, 0, width, height);
    pop();
  }

  updateCursor();
}

// SCREEN TRANSITIONS

function changeScreen(target) {
  if (transitionPhase !== "") return;

  resetConfirmationOpen = false;

  if (getMusicType(screen) !== getMusicType(target)) {
    fadeOutMusic();
  }

  nextScreen = target;
  transitionPhase = "out";
  transitionOpacity = 0;
}

function updateTransition() {
  let amount = transitionSpeed * deltaTime / 16.67;

  if (transitionPhase === "out") {
    transitionOpacity += amount;

    if (transitionOpacity >= 255) {
      transitionOpacity = 255;
      screen = nextScreen;

      if (screen === "game") {
        difficulty = selectedDifficulty;
        restartGame();
      }

      if (screen === "gameover") {
        stopAchievementSound();
        playMusic("gameover");
      }

      if (getMusicType(screen) === "menu") {
        stopAchievementSound();
        playMusic("menu");
      }

      transitionPhase = "in";
    }
  } else if (transitionPhase === "in") {
    transitionOpacity -= amount;

    if (transitionOpacity <= 0) {
      transitionOpacity = 0;
      transitionPhase = "";
      nextScreen = "";

      if (screen === "game") {
        lastSpawn = millis();
        playMusic("game");
      }
    }
  }
}

function stopAchievementSound() {
  if (soundEffects.achievement) {
    soundEffects.achievement.pause();
    soundEffects.achievement.currentTime = 0;
  }

  achievementSoundPlaying = false;
  duckMultiplier = 1;
}

// MENU BACKGROUND

function drawMenuBackground() {
  background(8, 12, 30);

  if (spaceBackground) {
    image(spaceBackground, 0, 0, width, height);
  }

  noStroke();
  fill(12, 8, 35, 65);
  rect(0, 0, width, height);

  for (let i = 12; i > 0; i--) {
    fill(90, 45, 180, 3);
    ellipse(
      width * 0.75,
      height * 0.35,
      i * 85,
      i * 65
    );
  }

  for (let star of menuStars) {
    let brightness =
      150 + sin(millis() * 0.002 + star.phase) * 90;

    fill(220, 230, 255, brightness);
    circle(star.x, star.y, star.size);
  }
}

// MAIN MENU

function drawMainMenu() {
  drawMenuBackground();

  drawPlanet(755, 225, 220);

  let floatingY = sin(millis() * 0.0018) * 12;

  push();
  translate(725, 355 + floatingY);
  rotate(-0.12);
  drawFrontAstronaut(0, 0, 2.1, false);
  pop();

  drawDecorativeRock(880, 115, 24, 0.5);
  drawDecorativeRock(590, 500, 35, -0.4);
  drawDecorativeRock(875, 465, 19, 0.8);

  push();

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textFont("monospace");

  for (let i = 8; i > 0; i--) {
    stroke(110, 100, 255, 10);
    strokeWeight(i * 2);
    fill(190, 215, 255);
    textSize(76);
    text("COSMIC", 70, 165);
  }

  noStroke();
  fill(230, 240, 255);
  textSize(76);
  text("COSMIC", 70, 165);

  fill(145, 165, 255);
  textSize(102);
  text("RUSH", 70, 250);

  pop();

  drawButton(
    75, 340, 320, 64,
    "START GAME",
    () => changeScreen("difficulty"),
    [100, 130, 255],
    false,
    true
  );

  drawButton(
    75, 420, 320, 58,
    "ACHIEVEMENTS",
    () => changeScreen("achievements"),
    [155, 125, 240]
  );

  drawButton(
    75, 494, 320, 58,
    "CONTROLS",
    () => changeScreen("controls"),
    [125, 165, 225]
  );

  push();

  textAlign(LEFT, CENTER);
  textSize(12);
  fill(145, 155, 190);
  noStroke();

  text("CREATED BY BRADLEY LOWE", 76, 668);

  textAlign(RIGHT, CENTER);

  text(
    achievements.filter(a => a.unlocked).length +
    " / 16 ACHIEVEMENTS",
    width - 35,
    668
  );

  pop();
}

// DIFFICULTY MENU

function drawDifficultyMenu() {
  drawMenuBackground();

  drawScreenHeading(
    "SELECT DIFFICULTY",
    "Choose how far you're willing to go."
  );

  drawDifficultyCard(
    45, 220, 270, 315,
    "Easy",
    "01",
    [110, 225, 165],
    [
      "Fewer obstacles",
      "Slower progression",
      "More room to move"
    ],
    false
  );

  drawDifficultyCard(
    345, 220, 270, 315,
    "Normal",
    "02",
    [255, 210, 110],
    [
      "Balanced gameplay",
      "Faster progression",
      "Unlock Hard at 5,000 m"
    ],
    false
  );

  drawDifficultyCard(
    645, 220, 270, 315,
    "Hard",
    "03",
    [255, 105, 125],
    [
      "More obstacles",
      "Faster movement",
      "Greater challenge"
    ],
    !hardUnlocked
  );

  drawButton(
    350, 610, 260, 52,
    "BACK",
    () => changeScreen("menu"),
    [140, 160, 220]
  );
}

function drawDifficultyCard(
  x, y, w, h,
  name, number, accent, details, locked
) {
  push();

  stroke(...accent, 150);
  strokeWeight(1.5);
  fill(16, 22, 48, 235);
  rect(x, y, w, h, 15);

  noStroke();
  fill(...accent, 180);
  rect(x + 20, y + 20, 35, 4, 2);

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(13);
  text(number, x + 20, y + 45);

  textAlign(CENTER, CENTER);
  textSize(34);
  fill(...accent);
  text(name.toUpperCase(), x + w / 2, y + 85);

  stroke(100, 115, 165, 100);
  line(x + 25, y + 120, x + w - 25, y + 120);

  noStroke();
  fill(205, 215, 240);
  textStyle(NORMAL);
  textSize(13);

  for (let i = 0; i < details.length; i++) {
    text(details[i], x + w / 2, y + 150 + i * 28);
  }

  if (locked) {
    fill(170, 175, 200);
    textSize(11);

    text(
      "Reach 5,000 m on Normal",
      x + w / 2,
      y + 230
    );
  }

  pop();

  drawButton(
    x + 20,
    y + h - 68,
    w - 40,
    48,
    locked ? "LOCKED" : "PLAY",
    () => startGame(name),
    accent,
    locked,
    !locked
  );
}

// CONTROLS MENU

function drawControlsMenu() {
  drawMenuBackground();

  drawScreenHeading(
    "FLIGHT CONTROLS",
    "Learn how to survive the journey."
  );

  drawPanel(65, 195, 400, 350);
  drawPanel(495, 195, 400, 350);

  push();

  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(23);
  fill(205, 220, 255);
  text("MOVEMENT", 265, 230);

  drawKeycap(242, 275, "W");
  drawKeycap(187, 330, "A");
  drawKeycap(242, 330, "S");
  drawKeycap(297, 330, "D");

  fill(170, 185, 220);
  textSize(14);
  text("OR", 265, 403);

  drawKeycap(242, 430, "↑");
  drawKeycap(187, 485, "←");
  drawKeycap(242, 485, "↓");
  drawKeycap(297, 485, "→");

  fill(205, 220, 255);
  textSize(23);
  text("HOW TO PLAY", 695, 230);

  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  textSize(14);
  fill(190, 205, 235);

  text(
    "Avoid falling asteroids, meteors,\nand comets.",
    520, 270
  );

  text(
    "Earn points by dodging obstacles\nthat pass near your astronaut.",
    520, 325
  );

  text(
    "You have three lives and three\nseconds of protection after a hit.",
    520, 380
  );

  text(
    "Travel farther to unlock\nachievements and Hard difficulty.",
    520, 435
  );

  fill(155, 175, 240);
  textSize(13);

  text("R - Restart after game over", 520, 495);
  text("M - Return to main menu", 520, 520);

  pop();

  drawButton(
    350, 610, 260, 52,
    "BACK",
    () => changeScreen("menu"),
    [140, 160, 220]
  );
}

function drawKeycap(x, y, character) {
  push();

  stroke(135, 155, 225);
  strokeWeight(1.5);
  fill(30, 42, 75);
  rect(x, y, 46, 46, 7);

  noStroke();
  fill(225, 235, 255);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(22);

  text(character, x + 23, y + 23);

  pop();
}

// ACHIEVEMENTS MENU

function drawAchievementsMenu() {
  drawMenuBackground();

  let unlockedCount =
    achievements.filter(a => a.unlocked).length;

  drawScreenHeading(
    "ACHIEVEMENTS",
    unlockedCount + " OF 16 UNLOCKED"
  );

  push();

  noStroke();
  fill(35, 45, 75);
  rect(280, 145, 400, 8, 4);

  fill(230, 190, 90);

  rect(
    280,
    145,
    400 * unlockedCount / achievements.length,
    8,
    4
  );

  pop();

  for (let i = 0; i < achievements.length; i++) {
    let column = i % 2;
    let row = floor(i / 2);

    drawAchievementCard(
      achievements[i],
      45 + column * 445,
      180 + row * 53,
      425,
      46
    );
  }

  if (!resetConfirmationOpen) {
    drawButton(
      350, 630, 260, 48,
      "BACK",
      () => changeScreen("menu"),
      [140, 160, 220]
    );
  } else {
    push();

    stroke(140, 160, 220, 170);
    strokeWeight(1.5);
    fill(20, 29, 58, 230);
    rect(350, 630, 260, 48, 8);

    noStroke();
    fill(230, 240, 255);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(17);
    text("BACK", 480, 654);

    pop();
  }
}

function drawAchievementCard(a, x, y, w, h) {
  push();

  if (a.unlocked) {
    stroke(225, 185, 80, 170);
    fill(45, 40, 45, 235);
  } else {
    stroke(90, 105, 145, 130);
    fill(18, 25, 48, 235);
  }

  strokeWeight(1);
  rect(x, y, w, h, 7);

  if (a.unlocked) {
    drawTrophy(x + 25, y + 23, 255);
  } else {
    drawLock(x + 25, y + 23);
  }

  noStroke();
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(13);

  if (a.unlocked) {
    fill(245, 215, 140);
  } else {
    fill(170, 180, 205);
  }

  text(a.name, x + 48, y + 13);

  textStyle(NORMAL);
  textSize(11);
  fill(155, 170, 205);
  text(a.description, x + 48, y + 32);

  textAlign(RIGHT, CENTER);
  textSize(9);

  if (a.unlocked) {
    fill(235, 195, 95);
    text("UNLOCKED", x + w - 12, y + 14);
  } else {
    fill(125, 135, 165);
    text("LOCKED", x + w - 12, y + 14);
  }

  pop();
}

function drawLock(x, y) {
  push();

  translate(x, y);

  noFill();
  stroke(120, 135, 165);
  strokeWeight(2.5);

  arc(0, -5, 13, 15, PI, TWO_PI);

  noStroke();
  fill(120, 135, 165);
  rect(-10, -4, 20, 16, 3);

  fill(25, 32, 55);
  circle(0, 2, 4);
  rect(-1.5, 2, 3, 5);

  pop();
}

// HIDDEN ACHIEVEMENT RESET CONFIRMATION

function drawResetConfirmation() {
  buttons = [];

  push();

  noStroke();
  fill(3, 6, 18, 205);
  rect(0, 0, width, height);

  let panelWidth = 570;
  let panelHeight = 270;
  let panelX = (width - panelWidth) / 2;
  let panelY = (height - panelHeight) / 2;

  stroke(255, 120, 145, 180);
  strokeWeight(1.5);
  fill(17, 24, 50);
  rect(
    panelX,
    panelY,
    panelWidth,
    panelHeight,
    14
  );

  noStroke();
  textAlign(CENTER, CENTER);
  textFont("monospace");
  textStyle(BOLD);
  textSize(28);
  fill(255, 120, 145);

  text(
    "RESET PROGRESS?",
    width / 2,
    panelY + 45
  );

  textStyle(NORMAL);
  textSize(15);
  fill(225, 235, 255);

  text(
    "Are you sure you want to reset\nall achievement progress?",
    width / 2,
    panelY + 103
  );

  textSize(12);
  fill(160, 175, 210);

  text(
    "All 16 achievements and Hard difficulty\nwill be locked again.",
    width / 2,
    panelY + 155
  );

  pop();

  drawButton(
    230, 425, 235, 50,
    "YES",
    () => {
      resetAchievements();
      resetConfirmationOpen = false;
    },
    [255, 105, 125],
    false,
    true
  );

  drawButton(
    495, 425, 235, 50,
    "CANCEL",
    () => {
      resetConfirmationOpen = false;
    },
    [140, 160, 220]
  );
}

// MENU INTERFACE

function drawScreenHeading(heading, subtitle) {
  push();

  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(43);
  noStroke();
  fill(225, 235, 255);

  text(heading, width / 2, 75);

  textStyle(NORMAL);
  textSize(15);
  fill(170, 185, 225);

  text(subtitle, width / 2, 120);

  pop();
}

function drawPanel(x, y, w, h) {
  push();

  stroke(110, 130, 200, 140);
  strokeWeight(1);
  fill(17, 24, 50, 235);

  rect(x, y, w, h, 12);

  pop();
}

function drawButton(
  x, y, w, h,
  label,
  action,
  accent = [130, 155, 230],
  disabled = false,
  primary = false
) {
  let hovered =
    mouseX >= x &&
    mouseX <= x + w &&
    mouseY >= y &&
    mouseY <= y + h &&
    transitionPhase === "" &&
    !disabled;

  push();

  if (disabled) {
    stroke(90, 95, 120);
    fill(35, 40, 60);
  } else if (hovered) {
    stroke(...accent);
    fill(...accent, 100);
  } else if (primary) {
    stroke(...accent);
    fill(...accent, 65);
  } else {
    stroke(...accent, 170);
    fill(20, 29, 58, 230);
  }

  strokeWeight(hovered ? 2 : 1.5);
  rect(x, y, w, h, 8);

  if (hovered) {
    noFill();
    stroke(...accent, 45);
    strokeWeight(5);
    rect(x, y, w, h, 8);
  }

  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(primary ? 20 : 17);

  if (disabled) {
    fill(130, 135, 155);
  } else {
    fill(230, 240, 255);
  }

  text(label, x + w / 2, y + h / 2);

  pop();

  buttons.push({
    x,
    y,
    w,
    h,
    action,
    disabled,
    label
  });
}

// SILENT BUTTON HOVER

function updateCursor() {
  let hovering = buttons.some(b =>
    !b.disabled &&
    mouseX >= b.x &&
    mouseX <= b.x + b.w &&
    mouseY >= b.y &&
    mouseY <= b.y + b.h
  );

  if (hovering && transitionPhase === "") {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

// BUTTON CLICK SOUND

function mousePressed() {
  activateMusic();

  if (transitionPhase !== "") return;

  for (let b of buttons) {
    if (
      resetConfirmationOpen &&
      b.label !== "YES" &&
      b.label !== "CANCEL"
    ) {
      continue;
    }

    if (
      !b.disabled &&
      mouseX >= b.x &&
      mouseX <= b.x + b.w &&
      mouseY >= b.y &&
      mouseY <= b.y + b.h
    ) {
      playSoundEffect("click");
      b.action();
      return;
    }
  }
}

// MENU PLANET

function drawPlanet(x, y, size) {
  push();

  translate(x, y);
  noStroke();

  for (let i = 10; i > 0; i--) {
    fill(125, 100, 240, 5);
    circle(0, 0, size + i * 9);
  }

  push();

  rotate(-0.28);
  noFill();
  stroke(155, 145, 225, 110);
  strokeWeight(15);

  ellipse(0, 0, size * 1.65, size * 0.43);

  pop();

  noStroke();
  fill(91, 75, 165);
  circle(0, 0, size);

  fill(125, 105, 195);
  circle(-size * 0.12, -size * 0.12, size * 0.73);

  fill(155, 135, 220, 130);

  ellipse(
    -size * 0.17,
    -size * 0.2,
    size * 0.42,
    size * 0.2
  );

  fill(65, 50, 125, 170);

  ellipse(
    size * 0.15,
    size * 0.23,
    size * 0.5,
    size * 0.19
  );

  push();

  rotate(-0.28);
  noFill();

  stroke(185, 175, 240, 180);
  strokeWeight(12);

  arc(0, 0, size * 1.65, size * 0.43, 0, PI);

  stroke(215, 205, 255, 140);
  strokeWeight(2);

  arc(0, 0, size * 1.65, size * 0.43, 0, PI);

  pop();
  pop();
}

function drawDecorativeRock(x, y, size, angle) {
  push();

  translate(x, y);
  rotate(angle + millis() * 0.0001);

  stroke(70, 75, 110);
  strokeWeight(2);
  fill(115, 120, 150);

  beginShape();

  vertex(-size * 0.8, -size * 0.2);
  vertex(-size * 0.4, -size * 0.9);
  vertex(size * 0.3, -size);
  vertex(size * 0.9, -size * 0.4);
  vertex(size, size * 0.3);
  vertex(size * 0.4, size * 0.9);
  vertex(-size * 0.5, size * 0.7);

  endShape(CLOSE);

  noStroke();
  fill(80, 85, 115);

  circle(-size * 0.3, -size * 0.2, size * 0.5);
  circle(size * 0.4, size * 0.3, size * 0.35);

  pop();
}

// FRONT-FACING ASTRONAUT

function drawFrontAstronaut(x, y, characterScale, sitting) {
  push();

  translate(x, y);
  scale(characterScale);

  stroke(85, 100, 135);
  strokeWeight(2);

  fill(135, 150, 180);
  rect(-27, -15, 54, 54, 9);

  if (sitting) {
    fill(225, 230, 245);
    rect(-23, 23, 21, 22, 8);
    rect(2, 23, 21, 22, 8);

    fill(170, 185, 210);
    rect(-25, 38, 24, 13, 5);
    rect(1, 38, 24, 13, 5);
  } else {
    fill(225, 230, 245);
    rect(-21, 24, 18, 29, 8);
    rect(3, 24, 18, 29, 8);

    fill(170, 185, 210);
    rect(-24, 45, 23, 13, 5);
    rect(1, 45, 23, 13, 5);
  }

  push();

  translate(-22, -4);
  rotate(sitting ? -0.35 : 0.35);

  fill(230, 235, 250);
  rect(-8, 0, 17, 36, 8);

  fill(170, 185, 210);
  rect(-8, 27, 17, 10, 5);

  pop();

  push();

  translate(22, -4);
  rotate(sitting ? 0.35 : -0.35);

  fill(230, 235, 250);
  rect(-8, 0, 17, 36, 8);

  fill(170, 185, 210);
  rect(-8, 27, 17, 10, 5);

  pop();

  fill(240, 243, 255);
  rect(-23, -17, 46, 50, 12);

  noStroke();
  fill(195, 205, 225);

  rect(-20, 2, 7, 24, 3);
  rect(13, 2, 7, 24, 3);

  stroke(100, 115, 145);
  fill(155, 175, 210);
  rect(-13, -5, 26, 19, 4);

  noStroke();

  fill(90, 220, 190);
  circle(-6, 1, 4);

  fill(245, 190, 90);
  circle(1, 1, 4);

  fill(100, 150, 240);
  circle(8, 1, 4);

  fill(90, 110, 145);
  rect(-7, 7, 14, 3, 1);

  stroke(85, 100, 135);
  strokeWeight(2);

  fill(240, 243, 255);
  ellipse(0, -35, 60, 56);

  fill(20, 32, 65);
  stroke(120, 145, 195);
  ellipse(0, -35, 48, 39);

  noStroke();

  fill(100, 145, 205, 100);
  ellipse(-7, -40, 30, 17);

  fill(220, 240, 255, 180);
  ellipse(-12, -44, 13, 5);

  fill(200, 225, 255, 120);
  circle(-20, -37, 4);

  stroke(100, 115, 145);
  fill(185, 200, 225);
  rect(-18, -12, 36, 7, 3);

  pop();
}

// START GAME

function startGame(chosenDifficulty) {
  if (chosenDifficulty === "Hard" && !hardUnlocked) {
    return;
  }

  selectedDifficulty = chosenDifficulty;

  changeScreen("game");
}

// GAMEPLAY

function drawGame() {
  if (!gameEnded && transitionPhase === "") {
    distanceTraveled += deltaTime / 20;

    updateDifficulty();
    movePlayer();
    updateAirTrail();
    spawnObstacles();
    updateObstacles();
    checkAchievements();
  }

  updateNotifications();

  drawSpaceBackground();
  drawAchievementNotification();
  drawAirTrail();
  drawObstacles();
  drawAstronaut();
  drawHUD();
}

function updateDifficulty() {
  let settings = difficultySettings[difficulty];
  let currentSettings = settings[0];

  for (let setting of settings) {
    if (distanceTraveled >= setting[0]) {
      currentSettings = setting;
    }
  }

  speedMultiplier = currentSettings[1];
  spawnInterval = currentSettings[2];
  playerSpeed = currentSettings[3];
  scrollSpeed = currentSettings[4];
  minObstacles = currentSettings[5];
  maxObstacles = currentSettings[6];

  if (difficulty === "Easy") {
    cometCooldown = 15000;
  } else if (difficulty === "Hard") {
    cometCooldown = 6000;
  } else {
    cometCooldown = 8000;
  }
}

// SCROLLING BACKGROUND

function drawSpaceBackground() {
  if (spaceBackground) {
    image(
      spaceBackground,
      0,
      backgroundY,
      width,
      height
    );

    image(
      spaceBackground,
      0,
      backgroundY - height,
      width,
      height
    );
  } else {
    noStroke();

    for (let star of menuStars) {
      fill(210, 225, 255);

      circle(
        star.x,
        (star.y + backgroundY) % height,
        star.size
      );
    }
  }

  if (!gameEnded && transitionPhase === "") {
    backgroundY += scrollSpeed;
  }

  if (backgroundY >= height) {
    backgroundY -= height;
  }
}

// PLAYER MOVEMENT

function movePlayer() {
  let moveX = 0;
  let moveY = 0;

  if (keyIsDown("ArrowLeft") || keyIsDown("a")) {
    moveX--;
  }

  if (keyIsDown("ArrowRight") || keyIsDown("d")) {
    moveX++;
  }

  if (keyIsDown("ArrowUp") || keyIsDown("w")) {
    moveY--;
  }

  if (keyIsDown("ArrowDown") || keyIsDown("s")) {
    moveY++;
  }

  if (moveX !== 0 && moveY !== 0) {
    moveX *= 0.7071;
    moveY *= 0.7071;
  }

  let previousX = playerX;
  let previousY = playerY;

  playerX += moveX * playerSpeed;
  playerY += moveY * playerSpeed;

  playerX = constrain(playerX, 40, width - 40);
  playerY = constrain(playerY, 110, height - 55);

  movementX = playerX - previousX;
  movementY = playerY - previousY;

  playerMoving = movementX !== 0 || movementY !== 0;
}

// JETPACK AIR TRAIL

function updateAirTrail() {
  if (playerMoving) {
    let movementLength = sqrt(
      movementX * movementX +
      movementY * movementY
    );

    let directionX = movementX / movementLength;
    let directionY = movementY / movementLength;

    for (let side of [-10, 10]) {
      for (let i = 0; i < 2; i++) {
        airParticles.push({
          x: playerX + side + random(-3, 3),
          y: playerY + 35 + random(-3, 3),
          vx:
            -directionX * random(2, 4) +
            random(-0.5, 0.5),
          vy:
            -directionY * random(2, 4) +
            random(-0.5, 0.5),
          size: random(7, 14),
          life: 255
        });
      }
    }
  }

  for (let i = airParticles.length - 1; i >= 0; i--) {
    let p = airParticles[i];

    p.x += p.vx;
    p.y += p.vy;
    p.life -= 12;
    p.size += 0.15;

    if (p.life <= 0) {
      airParticles.splice(i, 1);
    }
  }
}

function drawAirTrail() {
  push();

  noStroke();

  for (let p of airParticles) {
    fill(90, 175, 255, p.life * 0.25);
    circle(p.x, p.y, p.size * 1.7);

    fill(210, 240, 255, p.life * 0.65);
    circle(p.x, p.y, p.size);
  }

  pop();
}

// GAMEPLAY ASTRONAUT

function drawAstronaut() {
  if (
    !gameEnded &&
    millis() < invincibleUntil &&
    floor(millis() / 150) % 2 === 0
  ) {
    return;
  }

  push();

  translate(playerX, playerY);

  stroke(100, 110, 130);
  strokeWeight(2);

  if (playerMoving && !gameEnded) {
    noStroke();

    fill(120, 190, 255, 100);
    ellipse(-10, 45, 13, random(18, 30));
    ellipse(10, 45, 13, random(18, 30));

    fill(220, 240, 255, 180);
    ellipse(-10, 40, 7, random(10, 18));
    ellipse(10, 40, 7, random(10, 18));
  }

  stroke(100, 110, 130);

  fill(225, 230, 240);
  rect(-19, 20, 16, 28, 7);
  rect(3, 20, 16, 28, 7);

  fill(150, 160, 180);
  rect(-21, 39, 20, 12, 5);
  rect(1, 39, 20, 12, 5);

  fill(225, 230, 240);
  rect(-32, -9, 15, 35, 8);
  rect(17, -9, 15, 35, 8);

  fill(240, 242, 250);
  rect(-22, -14, 44, 49, 12);

  noStroke();
  fill(165, 185, 225);
  rect(-29, 1, 9, 5, 2);
  rect(20, 1, 9, 5, 2);

  stroke(100, 110, 130);
  fill(240, 242, 250);
  ellipse(0, -30, 48, 48);

  noFill();
  stroke(180, 190, 205);
  arc(0, -30, 36, 36, PI, TWO_PI);

  noStroke();
  fill(255, 255, 255, 160);
  ellipse(-10, -42, 15, 6);

  stroke(100, 110, 130);
  fill(155, 165, 185);
  rect(-16, -8, 32, 36, 6);

  fill(195, 205, 220);
  rect(-9, -2, 18, 22, 3);

  stroke(100, 110, 130);
  line(-5, 4, 5, 4);
  line(-5, 10, 5, 10);

  noStroke();
  fill(100, 210, 235);
  circle(0, 16, 4);

  stroke(100, 110, 130);
  fill(110, 120, 140);
  rect(-15, 27, 11, 8, 2);
  rect(4, 27, 11, 8, 2);

  pop();
}

// OBSTACLE TYPES

function chooseObstacleType() {
  let chance = random(100);

  let largeStart = 500;
  let meteorStart = 1000;
  let cometStart = 2000;

  if (difficulty === "Easy") {
    largeStart = 1000;
    meteorStart = 2000;
    cometStart = 3500;
  }

  if (difficulty === "Hard") {
    largeStart = 250;
    meteorStart = 500;
    cometStart = 1000;
  }

  if (distanceTraveled < largeStart) {
    return "small";
  }

  if (distanceTraveled < meteorStart) {
    return chance < 70 ? "small" : "large";
  }

  if (distanceTraveled < cometStart) {
    if (chance < 55) return "small";
    if (chance < 85) return "large";
    return "meteor";
  }

  if (chance < 50) return "small";
  if (chance < 80) return "large";
  if (chance < 97) return "meteor";

  if (millis() - lastCometSpawn >= cometCooldown) {
    lastCometSpawn = millis();
    return "comet";
  }

  return "small";
}

// SPAWNING OBSTACLES

function spawnObstacles() {
  if (millis() - lastSpawn < spawnInterval) return;

  lastSpawn = millis();

  let spawnCount = floor(
    random(minObstacles, maxObstacles + 1)
  );

  let sectionWidth = width / spawnCount;

  for (let i = 0; i < spawnCount; i++) {
    let type = chooseObstacleType();

    let o = {
      x: 0,
      y: 0,
      type: type,
      size: 0,
      speed: 0,
      originalSpeed: 0,
      horizontalSpeed: 0,
      driftAmount: 0,
      driftSpeed: random(0.01, 0.03),
      driftPhase: random(TWO_PI),
      points: 0,
      rotation: random(TWO_PI),
      rotationSpeed: random(-0.025, 0.025),
      rockShape: [],
      nearPlayer: false,
      pointsAwarded: false,
      mass: 1
    };

    if (type === "small") {
      o.size = random(35, 55);
      o.speed = random(3, 4.5);
      o.horizontalSpeed = random(-1.2, 1.2);
      o.driftAmount = random(0.2, 0.8);
      o.points = 100;
    }

    if (type === "large") {
      o.size = random(70, 95);
      o.speed = random(3, 4.5);
      o.horizontalSpeed = random([-1, 1]) * random(0.8, 2);
      o.driftAmount = random(0.1, 0.4);
      o.rotationSpeed = random(-0.012, 0.012);
      o.points = 200;
    }

    if (type === "meteor") {
      o.size = random(40, 65);
      o.speed = random(6, 8);
      o.horizontalSpeed = random([-1, 1]) * random(1.5, 3.5);
      o.points = 300;
    }

    if (type === "comet") {
      o.size = random(35, 55);
      o.speed = random(9, 11);
      o.horizontalSpeed = random([-1, 1]) * random(3, 5);
      o.points = 500;
    }

    o.originalSpeed = o.speed;

    o.mass = pow(o.size / 40, 2);

    o.x = constrain(
      i * sectionWidth +
      sectionWidth / 2 +
      random(-sectionWidth * 0.25, sectionWidth * 0.25),
      o.size / 2,
      width - o.size / 2
    );

    o.y = -o.size - random(10, 160);

    for (let j = 0; j < 10; j++) {
      o.rockShape.push(random(0.75, 1));
    }

    obstacles.push(o);
  }
}

// OBSTACLE BOUNDARIES

function checkObstacleBoundaries(o) {
  if (o.type === "small" || o.type === "large") {
    let r = o.size / 2;

    if (o.x < r) {
      o.x = r;
      o.horizontalSpeed = abs(o.horizontalSpeed);
    }

    if (o.x > width - r) {
      o.x = width - r;
      o.horizontalSpeed = -abs(o.horizontalSpeed);
    }
  }
}

// OBSTACLE COLLISION PHYSICS

function resolveObstacleCollisions() {
  for (let pass = 0; pass < collisionPasses; pass++) {
    for (let i = 0; i < obstacles.length; i++) {
      for (let j = i + 1; j < obstacles.length; j++) {
        let a = obstacles[i];
        let b = obstacles[j];

        let radiusA = a.size / 2;
        let radiusB = b.size / 2;

        let dx = b.x - a.x;
        let dy = b.y - a.y;

        let separation = sqrt(dx * dx + dy * dy);
        let minimumSeparation = radiusA + radiusB;

        if (separation >= minimumSeparation) {
          continue;
        }

        let normalX;
        let normalY;

        if (separation < 0.001) {
          normalX = 1;
          normalY = 0;
          separation = 0;
        } else {
          normalX = dx / separation;
          normalY = dy / separation;
        }

        let inverseMassA = 1 / a.mass;
        let inverseMassB = 1 / b.mass;

        let totalInverseMass =
          inverseMassA + inverseMassB;

        // Separate overlapping obstacles.

        let overlap = minimumSeparation - separation;

        let correction =
          (overlap + 0.05) / totalInverseMass;

        a.x -= normalX * correction * inverseMassA;
        a.y -= normalY * correction * inverseMassA;

        b.x += normalX * correction * inverseMassB;
        b.y += normalY * correction * inverseMassB;

        // Calculate relative movement.

        let relativeX =
          b.horizontalSpeed - a.horizontalSpeed;

        let relativeY =
          b.speed - a.speed;

        let collisionVelocity =
          relativeX * normalX +
          relativeY * normalY;

        // Only bounce when moving toward each other.

        if (collisionVelocity < 0) {
          let impulse =
            -(1 + obstacleBounce) *
            collisionVelocity /
            totalInverseMass;

          let impulseX = impulse * normalX;
          let impulseY = impulse * normalY;

          a.horizontalSpeed -= impulseX * inverseMassA;
          a.speed -= impulseY * inverseMassA;

          b.horizontalSpeed += impulseX * inverseMassB;
          b.speed += impulseY * inverseMassB;

          a.rotationSpeed -= impulseX * inverseMassA * 0.002;
          b.rotationSpeed += impulseX * inverseMassB * 0.002;
        }

        limitObstacleVelocity(a);
        limitObstacleVelocity(b);
      }
    }

    for (let o of obstacles) {
      checkObstacleBoundaries(o);
    }
  }
}

function limitObstacleVelocity(o) {
  let maximumHorizontalSpeed;

  if (o.type === "small") {
    maximumHorizontalSpeed = 3;
  } else if (o.type === "large") {
    maximumHorizontalSpeed = 2.5;
  } else if (o.type === "meteor") {
    maximumHorizontalSpeed = 5;
  } else {
    maximumHorizontalSpeed = 6;
  }

  o.horizontalSpeed = constrain(
    o.horizontalSpeed,
    -maximumHorizontalSpeed,
    maximumHorizontalSpeed
  );

  o.speed = constrain(
    o.speed,
    o.originalSpeed * 0.55,
    o.originalSpeed * 1.35
  );

  o.rotationSpeed = constrain(
    o.rotationSpeed,
    -0.045,
    0.045
  );
}

// OBSTACLE MOVEMENT

function updateObstacles() {
  let movementSteps = 3;

  for (let o of obstacles) {
    o.speed = lerp(
      o.speed,
      o.originalSpeed,
      0.015
    );

    o.driftPhase += o.driftSpeed;
    o.rotation += o.rotationSpeed;
  }

  for (let step = 0; step < movementSteps; step++) {
    for (let o of obstacles) {
      o.y +=
        o.speed * speedMultiplier / movementSteps;

      o.x +=
        o.horizontalSpeed *
        speedMultiplier /
        movementSteps;

      o.x +=
        sin(o.driftPhase) *
        o.driftAmount /
        movementSteps;

      checkObstacleBoundaries(o);
    }

    resolveObstacleCollisions();

    checkPlayerCollisions();

    if (gameEnded) return;
  }

  updateObstacleScores();
}

// PLAYER COLLISIONS

function checkPlayerCollisions() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let o = obstacles[i];

    let closestX = constrain(
      o.x,
      playerX - 30,
      playerX + 30
    );

    let closestY = constrain(
      o.y,
      playerY - 50,
      playerY + 48
    );

    let hitDistance = dist(
      o.x,
      o.y,
      closestX,
      closestY
    );

    if (hitDistance < o.size / 2) {
      if (millis() >= invincibleUntil) {
        lives--;
        damageTaken = true;

        playSoundEffect("damage");

        invincibleUntil =
          millis() + invincibilityDuration;

        if (lives === 1) {
          lastStandStart = distanceTraveled;
        }

        if (lives <= 0) {
          lives = 0;
          gameEnded = true;
          playerMoving = false;

          changeScreen("gameover");
        }
      }

      obstacles.splice(i, 1);

      if (gameEnded) return;
    } else {
      let proximity = dist(
        o.x,
        o.y,
        playerX,
        playerY
      );

      if (
        proximity <= dodgeRadius + o.size / 2 &&
        o.y <= playerY + 51
      ) {
        o.nearPlayer = true;
      }
    }
  }
}

// OBSTACLE SCORING

function updateObstacleScores() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let o = obstacles[i];

    if (
      o.nearPlayer &&
      !o.pointsAwarded &&
      o.y - o.size / 2 > playerY + 51
    ) {
      score += o.points;
      o.pointsAwarded = true;

      if (o.type === "comet") {
        cometsDodged++;
      }
    }

    if (
      o.y - o.size * 4 > height ||
      o.x < -o.size * 4 ||
      o.x > width + o.size * 4
    ) {
      obstacles.splice(i, 1);
    }
  }
}

// DRAW OBSTACLES

function drawObstacles() {
  for (let o of obstacles) {
    push();

    translate(o.x, o.y);

    if (o.type === "small" || o.type === "large") {
      rotate(o.rotation);
      drawRock(o);
    }

    if (o.type === "meteor" || o.type === "comet") {
      rotate(
        atan2(o.speed, o.horizontalSpeed) - HALF_PI
      );
    }

    if (o.type === "meteor") {
      drawMeteor(o.size);
    }

    if (o.type === "comet") {
      drawComet(o.size);
    }

    pop();
  }
}

function drawRock(o) {
  let r = o.size / 2;

  stroke(75, 80, 95);
  strokeWeight(2);
  fill(140, 145, 155);

  beginShape();

  for (let i = 0; i < 10; i++) {
    let a = TWO_PI * i / 10;
    let rr = r * o.rockShape[i];

    vertex(cos(a) * rr, sin(a) * rr);
  }

  endShape(CLOSE);

  noStroke();
  fill(100, 105, 115);

  circle(-r * 0.3, -r * 0.2, r * 0.5);
  circle(r * 0.3, r * 0.3, r * 0.35);
  circle(r * 0.2, -r * 0.4, r * 0.25);

  fill(175, 180, 190, 130);

  arc(
    -r * 0.3,
    -r * 0.2,
    r * 0.5,
    r * 0.5,
    0,
    PI
  );

  stroke(110, 115, 125);
  strokeWeight(1.5);
  noFill();

  beginShape();

  vertex(-r * 0.65, r * 0.2);
  vertex(-r * 0.3, r * 0.4);
  vertex(-r * 0.15, r * 0.7);

  endShape();
}

function drawMeteor(size) {
  noStroke();

  fill(255, 70, 20, 80);

  beginShape();

  vertex(-size * 0.55, 0);
  vertex(-size * 0.45, -size * 0.7);
  vertex(-size * 0.18, -size * 0.55);
  vertex(0, -size * 2);
  vertex(size * 0.22, -size * 0.7);
  vertex(size * 0.45, -size);
  vertex(size * 0.55, 0);

  endShape(CLOSE);

  fill(255, 135, 30, 190);

  triangle(
    -size / 3, 0,
    size / 3, 0,
    0, -size * 1.5
  );

  fill(255, 210, 75);
  circle(0, 0, size);

  fill(150, 75, 45);
  circle(0, 0, size * 0.7);

  fill(100, 55, 40);

  circle(
    -size * 0.12,
    -size * 0.1,
    size * 0.22
  );

  fill(255, 170, 65, 180);

  arc(
    0, 0,
    size * 0.75,
    size * 0.75,
    0, PI
  );
}

function drawComet(size) {
  noStroke();

  fill(60, 140, 255, 80);

  triangle(
    -size / 2, 0,
    size / 2, 0,
    0, -size * 4
  );

  fill(100, 190, 255, 130);

  triangle(
    -size / 3, 0,
    size / 3, 0,
    0, -size * 3
  );

  fill(190, 230, 255, 190);

  triangle(
    -size / 5, 0,
    size / 5, 0,
    0, -size * 2
  );

  fill(80, 170, 255, 70);
  circle(0, 0, size * 1.5);

  fill(100, 190, 255);
  circle(0, 0, size);

  fill(220, 245, 255);
  circle(0, 0, size * 0.65);

  fill(255);

  circle(
    -size * 0.1,
    -size * 0.1,
    size * 0.25
  );
}

// GAME HUD

function drawHUD() {
  push();

  noStroke();
  textFont("monospace");
  textStyle(BOLD);
  textSize(24);
  fill(255);

  textAlign(LEFT, CENTER);
  text("SCORE: " + score, 25, 35);

  textAlign(CENTER, CENTER);

  text(
    floor(distanceTraveled) + " m",
    width / 2,
    35
  );

  textSize(16);

  if (difficulty === "Easy") {
    fill(120, 230, 160);
  } else if (difficulty === "Hard") {
    fill(255, 90, 100);
  } else {
    fill(255, 210, 100);
  }

  text(
    difficulty.toUpperCase(),
    width / 2,
    62
  );

  for (let i = 0; i < 3; i++) {
    if (i < lives) {
      fill(240, 50, 75);
    } else {
      fill(65, 65, 80);
    }

    drawHeart(width - 115 + i * 40, 32);
  }

  pop();
}

function drawHeart(x, y) {
  push();

  translate(x, y);
  noStroke();

  circle(-7, -5, 17);
  circle(7, -5, 17);
  triangle(-15, -2, 15, -2, 0, 16);

  pop();
}

// ACHIEVEMENT CONDITIONS

function checkAchievements() {
  if (gameEnded) return;

  if (distanceTraveled >= 500) {
    unlockAchievement("liftoff");
  }

  if (distanceTraveled >= 1000) {
    unlockAchievement("leavingEarth");
  }

  if (distanceTraveled >= 2500) {
    unlockAchievement("beyondMoon");
  }

  if (distanceTraveled >= 5000) {
    unlockAchievement("spaceExplorer");
  }

  if (distanceTraveled >= 7500) {
    unlockAchievement("unknown");
  }

  if (distanceTraveled >= 10000) {
    unlockAchievement("amongStars");
  }

  if (distanceTraveled >= 15000) {
    unlockAchievement("beyondInfinity");
  }

  if (distanceTraveled >= 25000) {
    unlockAchievement("cosmicLegend");
  }

  if (
    difficulty === "Easy" &&
    distanceTraveled >= 5000
  ) {
    unlockAchievement("firstFlight");
  }

  if (
    difficulty === "Normal" &&
    distanceTraveled >= 5000
  ) {
    hardUnlocked = true;
    unlockAchievement("breakingBoundaries");
  }

  if (
    difficulty === "Hard" &&
    distanceTraveled >= 5000
  ) {
    unlockAchievement("againstAllOdds");
  }

  if (
    difficulty === "Hard" &&
    distanceTraveled >= 10000
  ) {
    unlockAchievement("masterCosmos");
  }

  if (
    distanceTraveled >= 2500 &&
    !damageTaken &&
    lives === 3
  ) {
    unlockAchievement("untouchable");
  }

  if (
    lives === 1 &&
    lastStandStart !== null &&
    distanceTraveled - lastStandStart >= 1000
  ) {
    unlockAchievement("lastStand");
  }

  if (cometsDodged >= 10) {
    unlockAchievement("closeEncounter");
  }

  if (score >= 50000) {
    unlockAchievement("cosmicFortune");
  }
}

function unlockAchievement(id) {
  let a = achievements.find(item => item.id === id);

  if (!a || a.unlocked) return;

  a.unlocked = true;

  notificationQueue.push({
    id: a.id,
    name: a.name
  });

  saveAchievements();
}

// ACHIEVEMENT NOTIFICATIONS

function updateNotifications() {
  if (
    activeNotification &&
    millis() - notificationStart >= notificationDuration
  ) {
    activeNotification = null;
  }

  if (
    activeNotification === null &&
    notificationQueue.length > 0 &&
    !gameEnded
  ) {
    activeNotification = notificationQueue.shift();
    notificationStart = millis();

    playSoundEffect("achievement");
  }
}

function drawAchievementNotification() {
  if (!activeNotification) return;

  let elapsed = millis() - notificationStart;

  let opacity = 255;
  let slideOffset = 0;

  if (elapsed < 400) {
    let progress = constrain(elapsed / 400, 0, 1);
    let easedProgress = 1 - pow(1 - progress, 3);

    opacity = 255 * progress;
    slideOffset = 275 * (1 - easedProgress);
  }

  if (elapsed >= 2300) {
    opacity = map(
      elapsed,
      2300,
      3000,
      255,
      0
    );
  }

  opacity = constrain(opacity, 0, 255);

  let notificationWidth = 250;
  let notificationHeight = 60;

  let notificationX =
    width - notificationWidth - 24 + slideOffset;

  let notificationY = 78;

  push();

  translate(notificationX, notificationY);

  stroke(230, 190, 90, opacity * 0.8);
  strokeWeight(1);
  fill(20, 30, 50, opacity * 0.85);

  rect(
    0,
    0,
    notificationWidth,
    notificationHeight,
    7
  );

  drawTrophy(23, 28, opacity);

  noStroke();
  textAlign(LEFT, CENTER);
  textFont("monospace");
  textStyle(BOLD);
  textSize(10);

  fill(235, 195, 95, opacity);
  text("ACHIEVEMENT UNLOCKED", 46, 13);

  fill(255, opacity);
  textSize(15);

  while (
    textWidth(activeNotification.name) >
    notificationWidth - 54
  ) {
    textSize(textSize() - 0.5);
  }

  text(activeNotification.name, 46, 30);

  if (activeNotification.id === "breakingBoundaries") {
    textSize(10);
    fill(235, 195, 95, opacity);
    text("Hard difficulty unlocked!", 46, 47);
  }

  pop();
}

function drawTrophy(x, y, opacity) {
  push();

  translate(x, y);

  stroke(235, 190, 70, opacity);
  strokeWeight(2);
  noFill();

  arc(
    -8, -6, 12, 12,
    HALF_PI,
    PI + HALF_PI
  );

  arc(
    8, -6, 12, 12,
    -HALF_PI,
    HALF_PI
  );

  noStroke();
  fill(235, 190, 70, opacity);

  rect(-8, -13, 16, 18, 2, 2, 7, 7);
  rect(-2, 3, 4, 9);
  rect(-8, 11, 16, 4, 1);

  fill(255, 225, 150, opacity);
  rect(-5, -10, 3, 10, 1);

  pop();
}

// SAVE ACHIEVEMENT PROGRESSION

function saveAchievements() {
  let savedData = {
    unlocked: achievements
      .filter(item => item.unlocked)
      .map(item => item.id),

    hardUnlocked: hardUnlocked
  };

  try {
    localStorage.setItem(
      "cosmicRush_achievements",
      JSON.stringify(savedData)
    );
  } catch (error) {
    console.log(
      "Unable to save achievements:",
      error
    );
  }
}

function loadAchievements() {
  try {
    let savedData = localStorage.getItem(
      "cosmicRush_achievements"
    );

    if (!savedData) return;

    let data = JSON.parse(savedData);

    if (!Array.isArray(data.unlocked)) return;

    for (let a of achievements) {
      a.unlocked = data.unlocked.includes(a.id);
    }

    hardUnlocked =
      data.hardUnlocked === true ||
      data.unlocked.includes("breakingBoundaries");

  } catch (error) {
    console.log(
      "Unable to load achievements:",
      error
    );
  }
}

// HIDDEN ACHIEVEMENT RESET

function resetAchievements() {
  for (let a of achievements) {
    a.unlocked = false;
  }

  hardUnlocked = false;
  notificationQueue = [];
  activeNotification = null;

  stopAchievementSound();

  saveAchievements();

  if (difficulty === "Hard") {
    difficulty = "Normal";
  }

  if (selectedDifficulty === "Hard") {
    selectedDifficulty = "Normal";
  }

  resetConfirmationOpen = false;
}

// GAME OVER SCREEN

function drawGameOver() {
  drawMenuBackground();

  noStroke();
  fill(5, 8, 25, 65);
  rect(0, 0, width, height);

  drawMoon(735, 500, 310);
  drawFrontAstronaut(735, 269, 1.6, true);

  push();

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(64);

  fill(230, 235, 255);
  text("GAME", 65, 100);

  fill(255, 120, 145);
  text("OVER", 65, 170);

  pop();

  drawPanel(65, 235, 430, 200);

  push();

  noStroke();
  textAlign(LEFT, CENTER);
  textStyle(NORMAL);
  textSize(13);

  fill(160, 180, 220);
  text("FINAL SCORE", 90, 265);

  textStyle(BOLD);
  textSize(36);
  fill(235, 240, 255);

  text(score.toLocaleString(), 90, 303);

  stroke(90, 110, 160, 120);
  line(90, 335, 470, 335);

  noStroke();
  textStyle(NORMAL);
  textSize(13);
  fill(160, 180, 220);

  text("DISTANCE TRAVELED", 90, 360);

  textStyle(BOLD);
  textSize(29);
  fill(225, 235, 255);

  text(
    floor(distanceTraveled).toLocaleString() + " m",
    90,
    395
  );

  textAlign(RIGHT, CENTER);
  textSize(13);

  if (difficulty === "Easy") {
    fill(120, 230, 160);
  } else if (difficulty === "Hard") {
    fill(255, 90, 100);
  } else {
    fill(255, 210, 100);
  }

  text(difficulty.toUpperCase(), 470, 265);

  pop();

  drawButton(
    65, 465, 430, 58,
    "RESTART",
    () => startGame(difficulty),
    [100, 130, 255],
    false,
    true
  );

  drawButton(
    65, 539, 430, 54,
    "MAIN MENU",
    () => changeScreen("menu"),
    [155, 165, 220]
  );

  push();

  noStroke();
  fill(145, 160, 195);
  textAlign(CENTER, CENTER);
  textSize(12);
  textStyle(NORMAL);

  text(
    "R - Restart     M - Main Menu",
    280,
    625
  );

  pop();
}

// GAME OVER MOON

function drawMoon(x, y, size) {
  push();

  translate(x, y);
  noStroke();

  for (let i = 8; i > 0; i--) {
    fill(150, 175, 230, 4);
    circle(0, 0, size + i * 10);
  }

  stroke(100, 115, 150);
  strokeWeight(2);
  fill(155, 165, 190);

  circle(0, 0, size);

  noStroke();
  fill(185, 195, 215);

  ellipse(
    -size * 0.08,
    -size * 0.1,
    size * 0.78,
    size * 0.76
  );

  drawMoonCrater(
    -size * 0.25,
    -size * 0.15,
    size * 0.19
  );

  drawMoonCrater(
    size * 0.2,
    -size * 0.2,
    size * 0.13
  );

  drawMoonCrater(
    size * 0.16,
    size * 0.23,
    size * 0.22
  );

  drawMoonCrater(
    -size * 0.19,
    size * 0.26,
    size * 0.12
  );

  drawMoonCrater(
    size * 0.34,
    size * 0.04,
    size * 0.09
  );

  drawMoonCrater(
    -size * 0.08,
    size * 0.04,
    size * 0.1
  );

  noStroke();
  fill(65, 75, 110, 110);

  ellipse(
    0,
    -size / 2 + 7,
    90,
    15
  );

  pop();
}

function drawMoonCrater(x, y, size) {
  push();

  noStroke();
  fill(125, 135, 165);

  ellipse(x, y, size, size * 0.7);

  fill(100, 110, 140);

  ellipse(
    x - size * 0.06,
    y - size * 0.07,
    size * 0.8,
    size * 0.5
  );

  noFill();
  stroke(205, 215, 235, 140);
  strokeWeight(2);

  arc(
    x,
    y,
    size,
    size * 0.7,
    0,
    PI
  );

  pop();
}

// KEYBOARD CONTROLS

function keyPressed() {
  activateMusic();

  if (transitionPhase !== "") return false;

  // Hidden achievement reset.

  if (resetConfirmationOpen) {
    if (keyCode === ESCAPE) {
      resetConfirmationOpen = false;
    }

    return false;
  }

  if (key === "t" || key === "T") {
    if (screen === "achievements") {
      resetConfirmationOpen = true;
    }

    return false;
  }

  if (screen === "menu" && keyCode === ENTER) {
    changeScreen("difficulty");
  }

  if (screen === "gameover") {
    if (key === "r" || key === "R") {
      startGame(difficulty);
    }

    if (key === "m" || key === "M") {
      changeScreen("menu");
    }
  }

  if (
    keyCode === ESCAPE &&
    (
      screen === "difficulty" ||
      screen === "controls" ||
      screen === "achievements"
    )
  ) {
    changeScreen("menu");
  }

  if (
    keyCode === LEFT_ARROW ||
    keyCode === RIGHT_ARROW ||
    keyCode === UP_ARROW ||
    keyCode === DOWN_ARROW
  ) {
    return false;
  }
}

// RESTART GAME

function restartGame() {
  score = 0;
  distanceTraveled = 0;
  lives = 3;

  playerX = width / 2;
  playerY = 600;

  playerMoving = false;
  movementX = 0;
  movementY = 0;

  obstacles = [];
  airParticles = [];

  invincibleUntil = 0;
  lastSpawn = millis();

  backgroundY = 0;

  cometsDodged = 0;
  damageTaken = false;
  lastStandStart = null;

  notificationQueue = [];
  activeNotification = null;

  stopAchievementSound();

  updateDifficulty();

  lastCometSpawn = millis() - cometCooldown;

  gameEnded = false;
}
