const { Server } = require("socket.io");

// ESTA LÍNEA ES LA CLAVE: Exportar la función
module.exports = (httpServer) => {
    const io = new Server(httpServer);
    
    // Mantener registro de usuarios activos
    const activeUsers = new Map(); // Map de socketId -> { name: username, active: true }

    io.on("connection", (socket) => {
        console.log("¡Alguien se conectó al chat de estampitas! 🏆");

        // Escuchar cuando un usuario se conecta
        socket.on("user-connected", (username) => {
            activeUsers.set(socket.id, { name: username, active: true });
            console.log(`${username} se conectó. Usuarios activos: ${activeUsers.size}`);
            
            // Emitir lista actualizada de usuarios a todos los clientes
            const usersList = Array.from(activeUsers.values()).filter(u => u.active);
            io.emit("update-users", usersList);
        });

        socket.on("disconnect", () => {
            const userData = activeUsers.get(socket.id);
            const username = userData?.name || 'Usuario';
            activeUsers.delete(socket.id);
            console.log(`${username} desconectado ❌. Usuarios activos: ${activeUsers.size}`);
            
            // Emitir lista actualizada de usuarios a todos los clientes (solo activos)
            const usersList = Array.from(activeUsers.values()).filter(u => u.active);
            io.emit("update-users", usersList);
        });
        
        // Manejador para recibir mensajes de los clientes
        socket.on("message", (messageText) => {
            const userData = activeUsers.get(socket.id);
            const username = userData?.name || "Usuario Anónimo";
            console.log(`Mensaje de ${username}: ${messageText}`);
            
            // Broadcast a todos los clientes conectados
            io.emit("message", { 
                user: username, 
                message: messageText 
            });
        });

        // Escuchar evento de escribiendo
        socket.on("typing", (username) => {
            console.log(`${username} está escribiendo...`);
            
            // Emitir a todos excepto al que está escribiendo
            socket.broadcast.emit("typing", username);
        });

        // Escuchar evento de dejó de escribir
        socket.on("typing-stopped", (username) => {
            socket.broadcast.emit("typing-stopped", username);
        });
    });
};