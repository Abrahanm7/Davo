// Variables globales
let peer = null;
let connection = null;
let isHost = false;
let playerName = "";
let opponentName = "";
let gameState = "menu"; // menu, waiting, ready, countdown, button, result

// Referencias a elementos del DOM
const menuScreen = document.getElementById("menuScreen");
const joinScreen = document.getElementById("joinScreen");
const waitingScreen = document.getElementById("waitingScreen");
const gameScreen = document.getElementById("gameScreen");

const playerNameInput = document.getElementById("playerName");
const createGameBtn = document.getElementById("createGameBtn");
const joinGameBtn = document.getElementById("joinGameBtn");
const gameCodeInput = document.getElementById("gameCode");
const confirmJoinBtn = document.getElementById("confirmJoinBtn");
const backFromJoinBtn = document.getElementById("backFromJoinBtn");
const displayCode = document.getElementById("displayCode");
const copyCodeBtn = document.getElementById("copyCodeBtn");
const cancelWaitBtn = document.getElementById("cancelWaitBtn");
const statusText = document.getElementById("statusText");

const yourName = document.getElementById("yourName");
const opponentNameEl = document.getElementById("opponentName");
const countdown = document.getElementById("countdown");
const countdownArea = document.getElementById("countdownArea");
const buttonArea = document.getElementById("buttonArea");
const actionBtn = document.getElementById("actionBtn");
const resultArea = document.getElementById("resultArea");
const resultText = document.getElementById("resultText");
const resultDetail = document.getElementById("resultDetail");
const playAgainBtn = document.getElementById("playAgainBtn");
const leaveGameBtn = document.getElementById("leaveGameBtn");

// Event listeners
createGameBtn.addEventListener("click", createGame);
joinGameBtn.addEventListener("click", showJoinScreen);
confirmJoinBtn.addEventListener("click", joinGame);
backFromJoinBtn.addEventListener("click", showMenuScreen);
copyCodeBtn.addEventListener("click", copyCode);
cancelWaitBtn.addEventListener("click", cancelGame);
actionBtn.addEventListener("click", handleButtonPress);
playAgainBtn.addEventListener("click", playAgain);
leaveGameBtn.addEventListener("click", leaveGame);

// Funciones de navegación
function showScreen(screen) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));
  screen.classList.add("active");
}

function showMenuScreen() {
  showScreen(menuScreen);
  gameState = "menu";
}

function showJoinScreen() {
  if (!playerNameInput.value.trim()) {
    showMessage("Por favor, ingresa tu nombre", "error");
    return;
  }
  playerName = playerNameInput.value.trim();
  showScreen(joinScreen);
}

function showWaitingScreen() {
  showScreen(waitingScreen);
  gameState = "waiting";
}

function showGameScreen() {
  showScreen(gameScreen);
  yourName.textContent = playerName;
  opponentNameEl.textContent = opponentName;
}

// Crear partida
function createGame() {
  if (!playerNameInput.value.trim()) {
    showMessage("Por favor, ingresa tu nombre", "error");
    return;
  }

  playerName = playerNameInput.value.trim();
  isHost = true;

  // Generar ID único para la partida
  const peerId = "game-" + Math.random().toString(36).substr(2, 9);

  peer = new Peer(peerId, {
    debug: 2,
  });

  peer.on("open", (id) => {
    console.log("Peer ID:", id);
    displayCode.textContent = id;
    statusText.textContent = "Esperando al otro jugador...";
    showWaitingScreen();
    showMessage("Partida creada", "success");
  });

  peer.on("connection", (conn) => {
    connection = conn;
    setupConnection();
  });

  peer.on("error", (err) => {
    console.error("Error de peer:", err);
    showMessage("Error al crear la partida: " + err.type, "error");
    resetGame();
  });
}

// Unirse a partida
function joinGame() {
  if (!gameCodeInput.value.trim()) {
    showMessage("Por favor, ingresa el código", "error");
    return;
  }

  const peerId = gameCodeInput.value.trim();
  isHost = false;

  displayCode.textContent = peerId;
  statusText.textContent = "Conectando...";
  showWaitingScreen();

  peer = new Peer();

  peer.on("open", () => {
    connection = peer.connect(peerId);
    setupConnection();
  });

  peer.on("error", (err) => {
    console.error("Error de peer:", err);
    showMessage("Error al unirse a la partida: " + err.type, "error");
    resetGame();
  });
}

// Configurar conexión
function setupConnection() {
  connection.on("open", () => {
    console.log("Conexión establecida");
    statusText.textContent = "Conectado! Intercambiando información...";
    showMessage("Conectado", "success");

    // Enviar nombre
    connection.send({
      type: "playerName",
      name: playerName,
    });
  });

  connection.on("data", (data) => {
    handleMessage(data);
  });

  connection.on("close", () => {
    showMessage("El otro jugador se desconectó", "error");
    setTimeout(() => resetGame(), 2000);
  });

  connection.on("error", (err) => {
    console.error("Error de conexión:", err);
    showMessage("Error de conexión", "error");
  });
}

// Manejar mensajes
function handleMessage(data) {
  console.log("Mensaje recibido:", data);

  switch (data.type) {
    case "playerName":
      opponentName = data.name;
      statusText.textContent = `${opponentName} se ha unido!`;
      // Si ambos tienen nombres, comenzar el juego
      if (isHost) {
        setTimeout(() => startGame(), 2000);
      }
      break;

    case "startGame":
      opponentName = data.opponentName;
      showGameScreen();
      gameState = "ready";
      setTimeout(() => startCountdown(), 1000);
      break;

    case "countdown":
      updateCountdown(data.count);
      break;

    case "showButton":
      showButton();
      break;

    case "buttonPressed":
      handleOpponentPress(data.timestamp);
      break;

    case "playAgain":
      resetForNewRound();
      break;
  }
}

// Iniciar juego
function startGame() {
  showGameScreen();
  gameState = "ready";

  // Enviar señal de inicio
  connection.send({
    type: "startGame",
    opponentName: playerName,
  });

  setTimeout(() => startCountdown(), 1000);
}

// Cuenta regresiva sincronizada
function startCountdown() {
  let count = 3;
  countdownArea.style.display = "block";
  buttonArea.classList.add("hidden");
  resultArea.classList.add("hidden");

  countdown.classList.remove("go");
  countdown.textContent = count;

  const interval = setInterval(() => {
    count--;

    if (count > 0) {
      countdown.textContent = count;
      countdown.style.animation = "none";
      setTimeout(
        () => (countdown.style.animation = "pulse 1s ease-in-out"),
        10,
      );

      // Solo el host sincroniza
      if (isHost) {
        connection.send({
          type: "countdown",
          count: count,
        });
      }
    } else {
      countdown.textContent = "¡YA!";
      countdown.classList.add("go");

      if (isHost) {
        connection.send({
          type: "countdown",
          count: 0,
        });
      }

      setTimeout(() => {
        showButton();
        if (isHost) {
          connection.send({
            type: "showButton",
          });
        }
      }, 500);

      clearInterval(interval);
    }
  }, 1000);
}

function updateCountdown(count) {
  if (count > 0) {
    countdown.textContent = count;
    countdown.style.animation = "none";
    setTimeout(() => (countdown.style.animation = "pulse 1s ease-in-out"), 10);
  } else {
    countdown.textContent = "¡YA!";
    countdown.classList.add("go");
  }
}

// Mostrar botón
function showButton() {
  countdownArea.style.display = "none";
  buttonArea.classList.remove("hidden");
  gameState = "button";
}

// Manejar presión de botón
let buttonPressTime = null;
let opponentPressTime = null;

function handleButtonPress() {
  if (gameState !== "button") return;

  buttonPressTime = Date.now();
  actionBtn.disabled = true;
  actionBtn.textContent = "¡Presionado!";
  actionBtn.style.background =
    "linear-gradient(135deg, #4caf50 0%, #45a049 100%)";

  // Enviar timestamp al oponente
  connection.send({
    type: "buttonPressed",
    timestamp: buttonPressTime,
  });

  // Si el oponente ya presionó, mostrar resultado
  if (opponentPressTime !== null) {
    showResult();
  }
}

function handleOpponentPress(timestamp) {
  opponentPressTime = timestamp;

  // Si ya presionamos, mostrar resultado
  if (buttonPressTime !== null) {
    showResult();
  }
}

// Mostrar resultado
function showResult() {
  gameState = "result";
  buttonArea.classList.add("hidden");
  resultArea.classList.remove("hidden");

  const diff = Math.abs(buttonPressTime - opponentPressTime);

  if (buttonPressTime < opponentPressTime) {
    resultText.textContent = "¡GANASTE!";
    resultText.className = "winner";
    resultDetail.textContent = `Fuiste ${diff}ms más rápido que ${opponentName}`;
  } else if (buttonPressTime > opponentPressTime) {
    resultText.textContent = "¡PERDISTE!";
    resultText.className = "loser";
    resultDetail.textContent = `${opponentName} fue ${diff}ms más rápido que tú`;
  } else {
    resultText.textContent = "¡EMPATE!";
    resultText.className = "";
    resultDetail.textContent = "¡Ambos presionaron al mismo tiempo!";
  }
}

// Jugar de nuevo
function playAgain() {
  connection.send({
    type: "playAgain",
  });
  resetForNewRound();
}

function resetForNewRound() {
  buttonPressTime = null;
  opponentPressTime = null;
  actionBtn.disabled = false;
  actionBtn.textContent = "¡AHORA!";
  actionBtn.style.background =
    "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)";

  resultArea.classList.add("hidden");
  countdownArea.style.display = "block";

  setTimeout(() => startCountdown(), 1000);
}

// Cancelar y salir
function cancelGame() {
  resetGame();
}

function leaveGame() {
  if (connection) {
    connection.close();
  }
  resetGame();
}

function resetGame() {
  if (connection) {
    connection.close();
    connection = null;
  }

  if (peer) {
    peer.destroy();
    peer = null;
  }

  isHost = false;
  playerName = "";
  opponentName = "";
  gameState = "menu";
  buttonPressTime = null;
  opponentPressTime = null;

  playerNameInput.value = "";
  gameCodeInput.value = "";

  showMenuScreen();
}

// Copiar código
function copyCode() {
  const code = displayCode.textContent;
  navigator.clipboard
    .writeText(code)
    .then(() => {
      showMessage("Código copiado al portapapeles", "success");
    })
    .catch(() => {
      showMessage("Error al copiar el código", "error");
    });
}

// Mostrar mensajes
function showMessage(message, type) {
  const statusEl = document.getElementById("connectionStatus");
  statusEl.textContent = message;
  statusEl.className = "connection-status show";

  if (type === "error") {
    statusEl.classList.add("error");
  }

  setTimeout(() => {
    statusEl.classList.remove("show");
  }, 3000);
}
