// crear sockets de comunicación
const socket = io();

const send = document.querySelector("#send-message");
const allMessage = document.querySelector("#all-messages");
const messageInput = document.querySelector("#message");
const activeUsersList = document.querySelector("#active-users");
const typingIndicator = document.querySelector("#typing-indicator");
const typingUser = document.querySelector("#typing-user");

let currentUsername = "";
let typingTimeout;
let isTyping = false;

// Obtener el nombre de usuario desde las cookies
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

// Inicializar nombre de usuario
currentUsername = getUsernameFromCookie();

// Emitir usuario actual al conectar
socket.emit("user-connected", currentUsername);

// Enviar mensaje al hacer click
send.addEventListener("click", () => {
    sendMessage();
});

// Enviar mensaje al presionar Enter
messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter" && messageInput.value.trim() !== "") {
        sendMessage();
    }
});

// Detectar cuando el usuario escribe
messageInput.addEventListener("input", () => {
    // Solo emitir typing una vez
    if (!isTyping) {
        socket.emit("typing", currentUsername);
        isTyping = true;
    }
    
    // Limpiar timeout anterior
    clearTimeout(typingTimeout);
    
    // Después de 1 segundo sin escribir, emitir que dejó de escribir
    typingTimeout = setTimeout(() => {
        socket.emit("typing-stopped", currentUsername);
        isTyping = false;
    }, 1000);
});

// Función para enviar mensaje
function sendMessage() {
    if (messageInput.value.trim() !== "") {
        socket.emit("message", messageInput.value);
        messageInput.value = "";
        socket.emit("typing-stopped", currentUsername);
        isTyping = false;
        clearTimeout(typingTimeout);
        messageInput.blur(); // Perder el foco para dejar de escribir
    }
}

// Escuchar los mensajes que llegan del servidor
// socket.on("message", ({ user, message }) => {
//     const timestamp = new Date().toLocaleTimeString([], { 
//         hour: "2-digit", 
//         minute: "2-digit" 
//     });

//     const isCurrentUser = user === currentUsername;
//     const alignment = isCurrentUser ? "chat-end" : "chat-start";
//     const bubbleColor = isCurrentUser ? "bg-blue-600 text-white" : "bg-white text-gray-800 border-l-4 border-green-700";
    
//     // Usamos componentes de "Chat" de daisyUI
//     const msg = document.createRange().createContextualFragment(`
//         <div class="chat ${alignment} mb-4">
//             <div class="chat-image avatar">
//                 <div class="w-10 h-10 rounded-full ring ring-offset-base-100 ring-offset-2 ring-primary">
//                     <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(user)}&background=random&color=fff" alt="Perfil de ${user}" />
//                 </div>
//             </div>
//             <div class="chat-header opacity-70 mb-1">
//                 <span class="font-bold text-gray-800">${user}</span>
//                 <time class="text-xs ml-2">${timestamp}</time>
//             </div>
//             <div class="chat-bubble ${bubbleColor} shadow-md font-medium">
//                 ${message}
//             </div>
//         </div>
//     `);

//     allMessage.append(msg);
    
//     // Auto-scroll hacia abajo para ver el último mensaje
//     allMessage.scrollTop = allMessage.scrollHeight;
// });
socket.on("message", ({ user, message }) => {
    const timestamp = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    const isCurrentUser = user === currentUsername;
    
    // Clases CSS puras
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

// Escuchar cuando alguien está escribiendo
socket.on("typing", (user) => {
    if (user !== currentUsername) {
        typingUser.textContent = user;
        typingIndicator.classList.remove("hidden");
        
        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            typingIndicator.classList.add("hidden");
        }, 3000);
    }
});

// Escuchar cuando alguien dejó de escribir
socket.on("typing-stopped", () => {
    typingIndicator.classList.add("hidden");
    clearTimeout(typingTimeout);
});

// Escuchar la lista de usuarios activos
// ... (Mantén todo lo anterior igual hasta la parte de update-users)

// Escuchar la lista de usuarios activos
socket.on("update-users", (usersData) => {
    activeUsersList.innerHTML = "";
    
    // Actualizar los contadores en el Header y el Chat Header
    const count = usersData.length;
    const headerCount = document.querySelector("#header-count");
    const onlineCount = document.querySelector("#online-count");
    
    if(headerCount) headerCount.textContent = `${count} conectados`;
    if(onlineCount) onlineCount.textContent = `${count} cracks conectados`;

    usersData.forEach((userData) => {
        const userElement = document.createElement("div");
        userElement.className = "user-item";
        
        // Verificamos si está activo (en tu caso, si está en la lista está activo)
        const statusClass = userData.active !== false ? "status-online" : "status-offline";
        
        userElement.innerHTML = `
            <div class="status-dot ${statusClass}"></div>
            <div style="display: flex; flex-direction: column;">
                <span class="text-sm font-bold text-gray-800">
                    ${userData.name === currentUsername ? userData.name + ' (Tú)' : userData.name}
                </span>
                <span style="font-size: 9px; color: #888;">${userData.active !== false ? 'Activo ahora' : 'Desconectado'}</span>
            </div>
        `;
        
        activeUsersList.appendChild(userElement);
    });
});

// Corregir el indicador de escribiendo
socket.on("typing", (user) => {
    if (user !== currentUsername) {
        typingUser.textContent = user;
        typingIndicator.style.display = "block"; // Usamos display block en lugar de quitar clase para asegurar
        typingIndicator.classList.remove("hidden");
    }
});

socket.on("typing-stopped", () => {
    typingIndicator.style.display = "none";
    typingIndicator.classList.add("hidden");
});