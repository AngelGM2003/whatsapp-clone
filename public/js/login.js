const AVATARS = [
  "avatars/avatar1.png",
  "avatars/avatar2.png",
  "avatars/avatar3.png",
  "avatars/avatar4.png"
];

const avatarsEl = document.querySelector("#avatars");
const nameEl = document.querySelector("#name");
const statusEl = document.querySelector("#status");
const btnEl = document.querySelector("#btn");
const errorEl = document.querySelector("#error");

let selectedAvatar = AVATARS[0];

function renderAvatars() {
  avatarsEl.innerHTML = "";

  AVATARS.forEach((src) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "avatar";
    img.className = "avatar" + (src === selectedAvatar ? " selected" : "");

    img.addEventListener("click", () => {
      selectedAvatar = src;
      renderAvatars();
    });

    avatarsEl.appendChild(img);
  });
}

renderAvatars();

btnEl.addEventListener("click", () => {
  const name = nameEl.value.trim();
  const status = statusEl.value.trim();

  if (!name || !status || !selectedAvatar) {
    errorEl.textContent = "Completa todos los campos.";
    return;
  }

  const user = { name, status, avatar: selectedAvatar };
  sessionStorage.setItem("wa_user", JSON.stringify(user));
  window.location.href = "/chat.html";
});