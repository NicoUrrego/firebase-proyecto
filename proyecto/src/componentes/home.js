// home.js
// Muestra el Top 10 de jugadores con nombres reales
// Diseño responsive + medallas + puntaje del usuario actual

import { getTopScores } from "./original.js";
import { getAuth } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebaseConfig.js";
import "../styles/home.css";

export default async function mostrarHome() {
  const app = document.getElementById("app");

  app.innerHTML = `
    <h2>🏆 Top 10 Jugadores</h2>
    <div id="user-score">Cargando tu información...</div>
    <div id="ranking"><p>Cargando datos...</p></div>
  `;

  const rankingContainer = document.getElementById("ranking");
  const userScoreContainer = document.getElementById("user-score");

  const auth = getAuth();
  const user = auth.currentUser;

  // Obtener el top 10
  const scores = await getTopScores(10);

  // Obtener nombre + mejor puntaje del usuario actual
  if (user) {
    try {
      const ref = doc(db, "usuarios", user.uid);
      const snap = await getDoc(ref);

      let nombreActual = "Usuario";

      if (snap.exists()) nombreActual = snap.data().nombre;

      const userBest = scores.find(s => s.uid === user.uid);

      if (userBest) {
        userScoreContainer.innerHTML = `
          🎮 Hola <strong>${nombreActual}</strong> — Tu mejor puntaje: 
          <strong>${userBest.score}</strong>
        `;
      } else {
        userScoreContainer.innerHTML = `
          🎮 Hola <strong>${nombreActual}</strong> — Aún no tienes puntajes.
        `;
      }
    } catch (error) {
      console.error("Error cargando nombre del usuario:", error);
      userScoreContainer.innerHTML = "Error cargando tu información.";
    }
  } else {
    userScoreContainer.innerHTML = "Inicia sesión para ver tu puntaje.";
  }

  // Si no hay puntajes
  if (!scores || scores.length === 0) {
    rankingContainer.innerHTML = `<p>No hay puntuaciones registradas aún.</p>`;
    return;
  }

  // Medallas
  const medallas = ["🥇", "🥈", "🥉"];

  rankingContainer.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Posición</th>
          <th>Jugador</th>
          <th>Puntaje</th>
          <th>Fecha</th>
        </tr>
      </thead>
      <tbody>
        ${scores
          .map((s, i) => `
            <tr>
              <td data-label='Posición'>${medallas[i] || i + 1}</td>
              <td data-label='Jugador'>${s.username}</td>
              <td data-label='Puntaje'>${s.score}</td>
              <td data-label='Fecha'>${new Date(s.date).toLocaleString()}</td>
            </tr>
          `)
          .join("")}
      </tbody>
    </table>
  `;
}