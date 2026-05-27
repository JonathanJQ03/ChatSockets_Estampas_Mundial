const express = require("express");
const { createServer } = require('http');
const path = require('path');
const cookieParser = require("cookie-parser");
const realTimeServer = require("./realTimeServer");

const app = express();
const httpServer = createServer(app);

app.set('port', process.env.PORT || 3000);
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public'))); // Movido aquí para optimizar la carga de archivos estáticos antes de las rutas
app.use(express.json()); // Aumentado para poder procesar datos JSON en las peticiones del cuerpo
app.use(express.urlencoded({ extended: true })); // Aumentado para parsear los datos de formularios HTML POST
app.use(cookieParser());
app.use(require('./routes'));

// Aumentado para evitar que errores asíncronos imprevistos tumben el proceso del servidor
process.on('uncaughtException', (error) => {
    console.error('Excepción no controlada:', error.message);
});

// Aumentado para capturar promesas rechazadas que no tengan un bloque catch
process.on('unhandledRejection', (reason, promise) => {
    console.error('Promesa rechazada no controlada en:', promise, 'razón:', reason);
});

realTimeServer(httpServer);

const server = httpServer.listen(app.get('port'), () => { 
    console.log('La aplicación esta corriendo en el puerto', app.get('port'));
});

// Aumentado para cerrar las conexiones de red limpiamente si el sistema operativo detiene el servicio
process.on('SIGTERM', () => {
    server.close(() => {
        process.exit(0);
    });
});