const { Server } = require("socket.io");

module.exports = (httpServer) => {
    // Aumentado: Configuración de opciones de Socket.io para habilitar la resiliencia nativa en la red (reconexiones y buffers)
    const io = new Server(httpServer, {
        pingTimeout: 60000, // Aumentado: Tiempo de espera para detectar caídas de red de forma segura
        pingInterval: 25000, // Aumentado: Frecuencia de latidos para validar el estado de la conexión distribuida
        connectionStateRecovery: { // Aumentado: Permite restaurar automáticamente el estado de los mensajes si la red parpadea temporalmente
            maxDisconnectionDuration: 2 * 60 * 1000,
            skipMiddlewares: true,
        }
    });
    
    const activeUsers = new Map(); 

    io.on("connection", (socket) => {
        console.log("¡Alguien se conectó al chat de estampitas! ");

        socket.on("user-connected", (username) => {
            // Aumentado: Sanitización de datos entrantes para proteger la integridad del estado del servidor
            const sanitizedUsername = String(username).trim().substring(0, 25);
            
            activeUsers.set(socket.id, { name: sanitizedUsername, active: true });
            console.log(`${sanitizedUsername} se conectó. Usuarios activos: ${activeUsers.size}`);
            
            const usersList = Array.from(activeUsers.values()).filter(u => u.active);
            io.emit("update-users", usersList);
        });

        socket.on("disconnect", () => {
            const userData = activeUsers.get(socket.id);
            const username = userData?.name || 'Usuario';
            activeUsers.delete(socket.id);
            console.log(`${username} desconectado ❌. Usuarios activos: ${activeUsers.size}`);
            
            const usersList = Array.from(activeUsers.values()).filter(u => u.active);
            io.emit("update-users", usersList);
        });
        
        socket.on("message", (messageText) => {
            const userData = activeUsers.get(socket.id);
            
            // Aumentado: Validación estructural. Si un socket sin usuario registrado intenta enviar datos, se bloquea la transacción
            if (!userData) {
                console.warn(`Petición rechazada: Socket ${socket.id} intentó enviar mensaje sin sesión.`);
                return;
            }

            const username = userData.name;
            
            // Aumentado: Sanitización y límite de longitud del mensaje para mitigar desbordamientos o inyecciones de datos masivos
            const sanitizedMessage = String(messageText).trim().substring(0, 500);
            if (sanitizedMessage.length === 0) return;

            console.log(`Mensaje de ${username}: ${sanitizedMessage}`);
            
            io.emit("message", { 
                user: username, 
                message: sanitizedMessage 
            });
        });

        socket.on("typing", (username) => {
            console.log(`${username} está escribiendo...`);
            socket.broadcast.emit("typing", username);
        });

        socket.on("typing-stopped", (username) => {
            socket.broadcast.emit("typing-stopped", username);
        });
    });
};