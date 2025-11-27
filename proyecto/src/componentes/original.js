// original.js
// Juego de trivia con temporizador, 3 vidas y reinicio usando la Open Trivia API
// Guarda la mejor puntuación del usuario en Firebase

import { db } from "../firebaseConfig.js"; // ya tienes tu conexión configurada
import { collection, addDoc, getDocs, query, orderBy, limit } from "firebase/firestore";
import "../styles/original.css";

const API_URL = "https://opentdb.com/api.php?amount=10&type=multiple";

let questions = [];
let currentIndex = 0;
let score = 0;
let lives = 3;
let timer = 15;
let interval = null;

// Cargar preguntas desde la API
export async function loadQuestions() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    questions = data.results;
    currentIndex = 0;
    score = 0;
    return questions;
  } catch (error) {
    console.error("Error cargando las preguntas:", error);
  }
}

// Iniciar temporizador
export function startTimer(onTick, onTimeUp) {
  clearInterval(interval);
  timer = 15;
  interval = setInterval(() => {
    timer--;
    onTick(timer);
    if (timer <= 0) {
      clearInterval(interval);
      onTimeUp();
    }
  }, 1000);
}

export function stopTimer() {
  clearInterval(interval);
}

// Obtener una pregunta actual
export function getCurrentQuestion() {
  return questions[currentIndex];
}

// Verifica la respuesta seleccionada
export function checkAnswer(selected) {
  const correct = questions[currentIndex].correct_answer;
  const isCorrect = selected === correct;
  if (isCorrect) score++;
  if (!isCorrect) {
    lives--;
  }
  currentIndex++;
  return { isCorrect, correct };
}

// Saber si ya acabó el juego
export function isGameFinished() {
  return currentIndex >= questions.length || lives <= 0;
}

// Reiniciar el juego
export function restartGame() {
  currentIndex = 0;
  score = 0;
  lives = 3;
  timer = 15;
  clearInterval(interval);
}

// Guardar puntuación en Firebase
import { getAuth } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export async function saveScore() {
  try {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      console.warn("No hay usuario autenticado. No se puede guardar puntaje.");
      return;
    }

    // Obtener nombre del usuario desde la colección "usuarios"
    const refUsuario = doc(db, "usuarios", user.uid);
    const snap = await getDoc(refUsuario);

    let nombre = "Jugador";

    if (snap.exists()) {
      nombre = snap.data().nombre; // ← Nombre real registrado
    }

    await addDoc(collection(db, "scores"), {
      uid: user.uid,
      username: nombre,
      score,
      date: new Date().toISOString(),
    });

    console.log("Puntuación guardada");
  } catch (error) {
    console.error("Error al guardar la puntuación:", error);
  }
}


// Obtener el top 5 de puntuaciones
export async function getTopScores(limitNumber = 10) {
  try {
    const q = query(
      collection(db, "scores"),
      orderBy("score", "desc"),
      limit(limitNumber)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error("Error obteniendo top de puntuaciones:", error);
  }
}


// Export default para integrarse con main.js
export default function mostrarOriginal() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <h2>Juego de Trivia</h2>
    <div id="trivia-container"></div>
    <button id="btnStart">Iniciar Juego</button>
  `;

  document.getElementById("btnStart").addEventListener("click", async () => {
    await loadQuestions();
    showQuestionUI();
  });
}

// Renderizado de la UI
function showQuestionUI() {
  const cont = document.getElementById("trivia-container");
  const q = getCurrentQuestion();

  if (!q) return;

  const answers = [...q.incorrect_answers, q.correct_answer].sort(() => Math.random() - 0.5);

  cont.innerHTML = `
    <h3>${q.question}</h3>
    <div>Tiempo restante: <span id="timerDisplay">15</span>s</div>
    <div>Vidas: ${lives}</div>
    <div>Puntaje: ${score}</div>
    <ul>
      ${answers.map(a => `<li><button class='answer'>${a}</button></li>`).join('')}
    </ul>
  `;

  const timerDisplay = document.getElementById("timerDisplay");
  startTimer((t) => timerDisplay.textContent = t, finishGame);

  document.querySelectorAll('.answer').forEach(btn => {
    btn.addEventListener('click', () => {
      stopTimer();
      const res = checkAnswer(btn.textContent);
      if (isGameFinished()) {
        finishGame();
      } else {
        showQuestionUI();
      }
    });
  });
}

// Finalización del juego
async function finishGame() {
  stopTimer();
  await saveScore();

  const cont = document.getElementById("trivia-container");
  cont.innerHTML = `
    <h2>Juego finalizado</h2>
    <p>Puntaje final: ${score}</p>
    <button id='btnRetry'>Reintentar</button>
  `;

  document.getElementById("btnRetry").addEventListener("click", async () => {
    restartGame();
    await loadQuestions();
    showQuestionUI();
  });
}
