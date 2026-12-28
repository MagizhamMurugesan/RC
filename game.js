(() => {
  "use strict";

  const WIDTH = 960;
  const HEIGHT = 540;
  const GROUND_Y = 490;
  const TOTAL_FRUIT = 5;

  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const startScreen = document.querySelector("#start-screen");
  const startButton = document.querySelector("#start-button");
  const screenTitle = document.querySelector("#screen-title");
  const screenCopy = document.querySelector("#screen-copy");
  const hud = document.querySelector(".game-hud");
  const fruitCount = document.querySelector("#fruit-count");

  const platforms = [
    { x: 64, y: 390, width: 226 },
    { x: 342, y: 322, width: 198 },
    { x: 613, y: 390, width: 283 },
    { x: 204, y: 252, width: 204 },
    { x: 551, y: 235, width: 199 }
  ];

  const fruitStartPositions = [
    { x: 158, y: GROUND_Y - 28 },
    { x: 263, y: 356 },
    { x: 442, y: 288 },
    { x: 308, y: 218 },
    { x: 648, y: 201 }
  ];

  const player = {
    x: 92,
    y: GROUND_Y - 42,
    width: 38,
    height: 42,
    velocityX: 0,
    velocityY: 0,
    onGround: true,
    facing: 1
  };

  const keys = new Set();
  let fruits = [];
  let collected = 0;
  let state = "ready";
  let lastFrameTime = 0;

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    context.setTransform(
      canvas.width / WIDTH, 0,
      0, canvas.height / HEIGHT,
      0, 0
    );
  }

  function resetGame() {
    player.x = 92;
    player.y = GROUND_Y - player.height;
    player.velocityX = 0;
    player.velocityY = 0;
    player.onGround = true;
    player.facing = 1;
    fruits = fruitStartPositions.map((fruit) => ({ ...fruit, collected: false }));
    collected = 0;
    fruitCount.textContent = `0 / ${TOTAL_FRUIT}`;
    keys.clear();
  }

  function startGame() {
    resetGame();
    state = "playing";
    startScreen.hidden = true;
    hud.hidden = false;
    canvas.focus();
  }

  function finishGame() {
    state = "won";
    hud.hidden = true;
    screenTitle.textContent = "Canopy explorer!";
    screenCopy.textContent = "You found every fruit. The rainforest says thank you!";
    startButton.textContent = "Play Again";
    startScreen.hidden = false;
    startButton.focus();
  }

  function update(deltaTime) {
    if (state !== "playing") return;

    const previousY = player.y;
    const speed = 260;
    player.velocityX = 0;

    if (keys.has("ArrowLeft") || keys.has("KeyA")) {
      player.velocityX = -speed;
      player.facing = -1;
    }
    if (keys.has("ArrowRight") || keys.has("KeyD")) {
      player.velocityX = speed;
      player.facing = 1;
    }
    if ((keys.has("Space") || keys.has("ArrowUp") || keys.has("KeyW")) && player.onGround) {
      player.velocityY = -590;
      player.onGround = false;
    }

    player.x += player.velocityX * deltaTime;
    player.x = Math.max(0, Math.min(WIDTH - player.width, player.x));
    player.y += player.velocityY * deltaTime;
    player.velocityY += 1500 * deltaTime;
    player.onGround = false;

    if (previousY + player.height <= GROUND_Y && player.y + player.height >= GROUND_Y) {
      player.y = GROUND_Y - player.height;
      player.velocityY = 0;
      player.onGround = true;
    }

    for (const platform of platforms) {
      const crossedPlatform = previousY + player.height <= platform.y &&
        player.y + player.height >= platform.y;
      const overlapsPlatform = player.x + player.width > platform.x &&
        player.x < platform.x + platform.width;

      if (player.velocityY >= 0 && crossedPlatform && overlapsPlatform) {
        player.y = platform.y - player.height;
        player.velocityY = 0;
        player.onGround = true;
      }
    }

    for (const fruit of fruits) {
      if (fruit.collected) continue;
      const centerX = player.x + player.width / 2;
      const centerY = player.y + player.height / 2;
      if (Math.hypot(centerX - fruit.x, centerY - fruit.y) < 33) {
        fruit.collected = true;
        collected += 1;
        fruitCount.textContent = `${collected} / ${TOTAL_FRUIT}`;
        if (collected === TOTAL_FRUIT) finishGame();
      }
    }

    if (player.y > HEIGHT) {
      player.x = 92;
      player.y = GROUND_Y - player.height;
      player.velocityY = 0;
      player.onGround = true;
    }
  }

  function drawBackground(time) {
    const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#286b60");
    sky.addColorStop(0.55, "#79a86b");
    sky.addColorStop(1, "#c1c77a");
    context.fillStyle = sky;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.fillStyle = "rgba(242, 221, 133, 0.34)";
    context.beginPath();
    context.arc(710, 115, 72, 0, Math.PI * 2);
    context.fill();

    drawFoliageLayer(330, "#356e50", 0.22, 1);
    drawFoliageLayer(398, "#245b43", 0.18, 2);
    drawFoliageLayer(453, "#174635", 0.14, 3);
    drawTrunks();
    drawVines(time);
    drawGround();
  }

  function drawFoliageLayer(baseY, color, sway, layer) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, HEIGHT);
    context.lineTo(0, baseY);
    for (let x = 0; x <= WIDTH + 60; x += 60) {
      const variation = Math.sin((x + layer * 53) * 0.025) * 27;
      context.quadraticCurveTo(x + 28, baseY - 54 + variation, x + 60, baseY + variation);
    }
    context.lineTo(WIDTH, HEIGHT);
    context.closePath();
    context.fill();

    for (let x = 26; x < WIDTH; x += 86) {
      const y = baseY - 30 + Math.sin(x * 0.03 + layer) * 25;
      const offset = Math.sin(x * 0.02 + layer) * sway * 18;
      drawLeafCluster(x + offset, y, 30, color);
    }
  }

  function drawLeafCluster(x, y, size, color) {
    context.fillStyle = color;
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 4 - 0.5) * Math.PI * 0.82;
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.beginPath();
      context.ellipse(0, -size * 0.45, size * 0.17, size * 0.58, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function drawTrunks() {
    const trunks = [
      { x: 22, width: 73 },
      { x: 841, width: 91 },
      { x: 690, width: 33 }
    ];
    for (const trunk of trunks) {
      const bark = context.createLinearGradient(trunk.x, 0, trunk.x + trunk.width, 0);
      bark.addColorStop(0, "#493d2d");
      bark.addColorStop(0.5, "#765b38");
      bark.addColorStop(1, "#3b4d32");
      context.fillStyle = bark;
      context.fillRect(trunk.x, 0, trunk.width, HEIGHT);
      context.fillStyle = "rgba(210, 184, 112, 0.15)";
      context.fillRect(trunk.x + trunk.width * 0.3, 0, 4, HEIGHT);
    }
  }

  function drawVines(time) {
    context.lineWidth = 5;
    context.strokeStyle = "#45683b";
    for (let index = 0; index < 7; index += 1) {
      const x = 115 + index * 127;
      context.beginPath();
      context.moveTo(x, 0);
      context.bezierCurveTo(
        x + Math.sin(time * 0.001 + index) * 10, 130,
        x - 25, 145,
        x + 12, 245 + (index % 3) * 24
      );
      context.stroke();
      drawLeafCluster(x + 8, 188 + (index % 3) * 20, 18, "#66884a");
    }
  }

  function drawGround() {
    const ground = context.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
    ground.addColorStop(0, "#355f36");
    ground.addColorStop(1, "#183c2c");
    context.fillStyle = ground;
    context.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    context.fillStyle = "#8b9d4b";
    context.fillRect(0, GROUND_Y, WIDTH, 7);
    for (let x = 14; x < WIDTH; x += 32) {
      context.fillStyle = x % 2 ? "#a8b75a" : "#6f9145";
      context.beginPath();
      context.ellipse(x, GROUND_Y + 4, 10, 5, 0, Math.PI, Math.PI * 2);
      context.fill();
    }
  }

  function drawPlatforms() {
    for (const platform of platforms) {
      context.fillStyle = "#765536";
      roundedRect(platform.x, platform.y, platform.width, 15, 7);
      context.fill();
      context.fillStyle = "#a0a753";
      roundedRect(platform.x - 3, platform.y - 5, platform.width + 6, 9, 5);
      context.fill();
      context.fillStyle = "rgba(230, 210, 143, 0.45)";
      context.fillRect(platform.x + 14, platform.y + 4, platform.width - 28, 2);
    }
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  }

  function drawFruit(fruit, time) {
    if (fruit.collected) return;
    const bob = Math.sin(time * 0.004 + fruit.x) * 4;
    const y = fruit.y + bob;
    context.save();
    context.translate(fruit.x, y);
    context.fillStyle = "rgba(255, 237, 139, 0.17)";
    context.beginPath();
    context.arc(0, 0, 19, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ef8d42";
    context.beginPath();
    context.arc(0, 2, 10, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f5b74d";
    context.beginPath();
    context.arc(-3, -1, 4, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#476b39";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, -7);
    context.lineTo(2, -13);
    context.stroke();
    context.fillStyle = "#8ab45b";
    context.beginPath();
    context.ellipse(7, -11, 6, 3, -0.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawPlayer() {
    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;
    context.save();
    context.translate(centerX, centerY);
    context.scale(player.facing, 1);

    context.fillStyle = "rgba(17, 47, 33, 0.25)";
    context.beginPath();
    context.ellipse(0, player.height / 2 + 4, 25, 6, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#73b84e";
    context.beginPath();
    context.ellipse(0, 5, 19, 17, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#a6d968";
    context.beginPath();
    context.ellipse(2, 10, 11, 9, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#83c958";
    context.beginPath();
    context.arc(-9, -8, 9, 0, Math.PI * 2);
    context.arc(9, -8, 9, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fff7d7";
    context.beginPath();
    context.arc(-9, -8, 5, 0, Math.PI * 2);
    context.arc(9, -8, 5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#263c2d";
    context.beginPath();
    context.arc(-8, -7, 2, 0, Math.PI * 2);
    context.arc(10, -7, 2, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = "#315c39";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 2, 6, 0.2, Math.PI - 0.2);
    context.stroke();
    context.restore();
  }

  function render(time) {
    drawBackground(time);
    drawPlatforms();
    for (const fruit of fruits) drawFruit(fruit, time);
    drawPlayer();
  }

  function frame(time) {
    const deltaTime = Math.min((time - lastFrameTime) / 1000 || 0, 0.033);
    lastFrameTime = time;
    update(deltaTime);
    render(time);
    window.requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    keys.add(event.code);
  });

  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("blur", () => keys.clear());
  window.addEventListener("resize", resizeCanvas);
  startButton.addEventListener("click", startGame);

  resizeCanvas();
  resetGame();
  window.requestAnimationFrame(frame);
})();
