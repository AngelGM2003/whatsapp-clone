console.log("✅ chat.js cargado");
// 1) Protección: si no hay usuario logueado, fuera
const raw = sessionStorage.getItem("wa_user");
if (!raw) window.location.href = "/";

const me = JSON.parse(raw);

// 2) Conectar con Socket.IO
const socket = io();

socket.on("connect", () => {
    console.log("✅ Conectado con socket id:", socket.id);
    socket.emit("join", me);
});


// 3) Pintar mensajes cuando llegan (IMPORTANTÍSIMO)
socket.on("chat-message", (data) => {
    const box = document.querySelector("#messages");
    const isMine = data.user.name === me.name;

    const html = `
    <div class="msg ${isMine ? "mine" : ""}">
      <b>${data.user.name}:</b> ${data.text}
    </div>
  `;

    box.insertAdjacentHTML("beforeend", html);
    box.scrollTop = box.scrollHeight;
});

// 4) Enviar mensaje al servidor
document.querySelector("#send").addEventListener("click", sendMessage);

// Enter para enviar
document.querySelector("#msg").addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
});

function sendMessage() {
    stopTypingNow();

    const input = document.querySelector("#msg");
    const text = input.value.trim();
    if (!text) return;

    socket.emit("chat-message", { text, user: me });
    input.value = "";
}

socket.on("chat-history", (history) => {
    const box = document.querySelector("#messages");

    history.forEach((data) => {
        const isMine = data.user.name === me.name;

        const html = `
        <div class="msg ${isMine ? "mine" : ""}">
        <b>${data.user.name}:</b> ${data.text}
        </div>
        `;

        box.insertAdjacentHTML("beforeend", html);
    });

    box.scrollTop = box.scrollHeight;
});

socket.on("users", (users) => {
    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";

    users.forEach((u) => {
        const div = document.createElement("div");
        div.className = "user";

        div.innerHTML = `
        <img class="user-avatar" src="${u.avatar}" alt="avatar">
        <div class="user-info">
        <div class="user-name">${u.name}</div>
        <div class="user-status">${u.status}</div>
        </div>
        `;

        usersEl.appendChild(div);
    });
});

//Avisos entra sale
socket.on("system-message", (data) => {
    const box = document.querySelector("#messages");
    box.insertAdjacentHTML("beforeend", `<div class="sys">${data.text}</div>`);
    box.scrollTop = box.scrollHeight;
});

//Emitir tu Escribiendo...
const typingEl = document.querySelector("#typing");
const msgInput = document.querySelector("#msg");

let typingTimer = null;
let isTyping = false;

msgInput.addEventListener("input", () => {
    const value = msgInput.value.trim();

    // Si el input está vacío, deja de escribir ya
    if (value.length === 0) {
        stopTypingNow();
        return;
    }

    // Si empieza a escribir
    if (!isTyping) {
        isTyping = true;
        socket.emit("typing");
    }

    // Reset del temporizador
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
        stopTypingNow();
    }, 700);
});

//Recibir Escribiendo... de otros usuarios
const typingUsers = new Set();

socket.on("typing", ({ name }) => {
    typingUsers.add(name);
    renderTyping();
});

socket.on("stop-typing", ({ name }) => {
    typingUsers.delete(name);
    renderTyping();
});

function renderTyping() {
    if (typingUsers.size === 0) {
        typingEl.textContent = "";
        return;
    }
    const names = Array.from(typingUsers);
    typingEl.textContent = `${names.join(", ")} está escribiendo...`;
}

function stopTypingNow() {
    if (!isTyping) return;
    isTyping = false;
    clearTimeout(typingTimer);
    socket.emit("stop-typing");
}

msgInput.addEventListener("blur", () => {
  stopTypingNow();
});