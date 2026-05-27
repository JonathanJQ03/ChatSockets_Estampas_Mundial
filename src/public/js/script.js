const socket = io();

const send = document.querySelector("#send-message");
const allMessage = document.querySelector("#all-messages");
const messageInput = document.querySelector("#message");
const activeUsersList = document.querySelector("#active-users");
const typingIndicator = document.querySelector("#typing-indicator");
const typingUser = document.querySelector("#typing-user");
const connectionBanner = document.querySelector("#connection-banner"); // Aumentado: Captura del banner de resiliencia de red

let currentUsername = "";
let typingTimeout;
let isTyping = false;

// Aumentado: Manejo de resiliencia visual ante desconexiones del nodo central
socket.on("disconnect", () => {
    if (connectionBanner) connectionBanner.style.display = "block";
    if (send) send.disabled = true;
});

// Aumentado: Restauración del estado transaccional una vez recuperado el enlace
socket.on("connect", () => {
    if (connectionBanner) connectionBanner.style.display = "none";
    if (send) send.disabled = false;
    if (currentUsername) socket.emit("user-connected", currentUsername);
});

function getUsernameFromCookie() {
    const name = "username=";
    const decodedCookie = decodeURIComponent(document.cookie);
    const cookieArray = decodedCookie.split(';');
    for (let cookie of cookieArray) {
        cookie = cookie.trim();
        if (cookie.indexOf(name) === 0) {
            return cookie.substring(name.length, cookie.length);
        }
    }
    return "Usuario Anónimo";
}

currentUsername = getUsernameFromCookie();

send.addEventListener("click", () => {
    sendMessage();
});

messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter" && messageInput.value.trim() !== "") {
        sendMessage();
    }
});

messageInput.addEventListener("input", () => {
    if (!isTyping) {
        socket.emit("typing", currentUsername);
        isTyping = true;
    }
    
    clearTimeout(typingTimeout);
    
    typingTimeout = setTimeout(() => {
        socket.emit("typing-stopped", currentUsername);
        isTyping = false;
    }, 1000);
});

function sendMessage() {
    const text = messageInput.value.trim(); // Modificado: Sanitización básica de espacios en blanco en la transacción de envío
    if (text !== "") {
        socket.emit("message", text);
        messageInput.value = "";
        socket.emit("typing-stopped", currentUsername);
        isTyping = false;
        clearTimeout(typingTimeout);
        messageInput.blur(); 
    }
}

socket.on("message", ({ user, message }) => {
    const timestamp = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    const isCurrentUser = user === currentUsername;
    const messageType  = isCurrentUser ? "sent" : "received";
    const avatarUrl = isCurrentUser 
        ? `https://ui-avatars.com/api/?name=${encodeURIComponent(user)}&background=1565c0&color=fff`
        : `https://ui-avatars.com/api/?name=${encodeURIComponent(user)}&background=1b5e20&color=fff`;

    const msgHTML = `
        <div class="message-row ${messageType}">
            <div class="avatar-wrapper">
                <img src="${avatarUrl}" alt="${user}" class="avatar-img">
            </div>
            <div class="message-content">
                <div class="message-meta">
                    <span class="user-name">${user}</span>
                    <time class="time-stamp">${timestamp}</time>
                </div>
                <div class="bubble">
                    ${message}
                </div>
            </div>
        </div>
    `;

    const frag = document.createRange().createContextualFragment(msgHTML);
    allMessage.append(frag);
    allMessage.scrollTop = allMessage.scrollHeight;
});

// Modificado: Consolidación de eventos de escritura para eliminar la duplicación de código que estaba al final
socket.on("typing", (user) => {
    if (user !== currentUsername) {
        typingUser.textContent = user;
        if (typingIndicator) typingIndicator.style.display = "block"; // Modificado: Control directo sobre las propiedades de bloque del CSS unificado
    }
});

socket.on("typing-stopped", () => {
    if (typingIndicator) typingIndicator.style.display = "none"; // Modificado: Ocultación controlada que evita choques estructurales
});

socket.on("update-users", (usersData) => {
    activeUsersList.innerHTML = "";
    
    const count = usersData.length;
    const headerCount = document.querySelector("#header-count");
    const onlineCount = document.querySelector("#online-count");
    
    if(headerCount) headerCount.textContent = `${count} conectados`;
    if(onlineCount) onlineCount.textContent = `${count} cracks conectados`;

    usersData.forEach((userData) => {
        const userElement = document.createElement("div");
        userElement.className = "user-item";
        
        const statusClass = userData.active !== false ? "status-online" : "status-offline";
        
        // Modificado: Estilos en línea eliminados en favor de las clases limpias heredadas de la arquitectura de estilos
        userElement.innerHTML = `
            <div class="status-dot ${statusClass}"></div>
            <div class="user-info-wrapper">
                <span class="user-item-name">
                    ${userData.name === currentUsername ? userData.name + ' (Tú)' : userData.name}
                </span>
                <span class="user-item-status">${userData.active !== false ? 'Activo ahora' : 'Desconectado'}</span>
            </div>
        `;
        
        activeUsersList.appendChild(userElement);
    });
});