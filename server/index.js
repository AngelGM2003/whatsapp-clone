const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const usersBySocket = new Map();
const messages = [];

// Servir archivos estáticos (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Servidor funcionando en http://localhost:${PORT}`);
});


io.on("connection", (socket) => {
console.log("Usuario conectado:", socket.id);

//Enviar historial al conectarse
socket.emit("chat-history", messages);

//1) Cuando el cliente se une
socket.on("join", (user) => {
  usersBySocket.set(socket.id, user);

  //Enviar lista de usuarios a todos
  io.emit("users", Array.from(usersBySocket.values()));

  //Aviso del sistema cuando alguien entra
  io.emit("system-message", { text: `${user.name} ha entrado al chat`});
});

//2) Mensajes normales
socket.on("chat-message", (data) => {
  messages.push(data);
  io.emit("chat-message", data);
});

//Escribiendo...
socket.on("typing", () => {
  const user = usersBySocket.get(socket.id);
  if(!user) return;
  socket.broadcast.emit("typing", {name: user.name});
});

socket.on("stop-typing", () => {
  const user = usersBySocket.get(socket.id);
  if(!user) return;
  socket.broadcast.emit("stop-typing", {name: user.name});
});

//Desconexión
socket.on("disconnect", () => {
  const user = usersBySocket.get(socket.id);
  if(user) {
    usersBySocket.delete(socket.id);

    //Actualizar lista
    io.emit("users", Array.from(usersBySocket.values()));

    //Aviso del sistema (sale)
    io.emit("system-message", { text: `${user.name} ha salido del chat`});
  }

  console.log("Usuario desconectado:", socket.id);

});
});

