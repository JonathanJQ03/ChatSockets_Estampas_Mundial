# Chat en Tiempo Real con WebSockets

Aplicación web de chat bidireccional desarrollada con Node.js, Express y Socket.IO. Permite la comunicación instantánea entre múltiples usuarios conectados simultáneamente con indicadores de escritura y lista de usuarios activos.

## Descripción del Proyecto

ChatDeberSockets es una plataforma de mensajería en tiempo real que demuestra la implementación de comunicación bidireccional usando WebSockets. El sistema incluye autenticación de usuarios, persistencia de sesiones y una interfaz moderna y responsiva.

## Características

- Comunicación bidireccional en tiempo real mediante Socket.IO
- Sistema de autenticación de usuarios
- Gestión de sesiones con cookies
- Lista actualizada de usuarios activos
- Indicador de estado cuando otros usuarios están escribiendo
- Interfaz responsiva con CSS independiente y modular
- Servidor de desarrollo con nodemon
- Manejo automático de conexiones y desconexiones
- Arquitectura resiliente con tolerancia a fallos de red y validación estructural de datos

## Requisitos Previos

- Node.js (versión 14 o superior)
- npm o yarn

## Instalación

1. Clonar el repositorio:

```bash
git clone <URL-del-repositorio>
cd ChatDeberSockets

    Instalar las dependencias:

Bash

npm install

Configuración

No se requiere configuración adicional. La aplicación utiliza configuración por defecto:

    Puerto: 3000 (puede modificarse con la variable de entorno PORT)

    Host: localhost

Para cambiar el puerto:
Bash

PORT=8080 npm start

Estructura del Proyecto

ChatDeberSockets/
├── src/
│   ├── index.js                 # Punto de entrada principal (Servidor configurado)
│   ├── realTimeServer.js        # Configuración de Socket.IO con estado de recuperación
│   ├── middleware/
│   │   └── isLoggedIn.js        # Middleware de autenticación y limpieza de cookies
│   ├── routes/
│   │   └── index.js             # Definición de rutas con compatibilidad de OS
│   ├── views/
│   │   ├── index.html           # Página del chat (HTML puro)
│   │   └── register.html        # Página de registro (HTML puro)
│   └── public/
│       ├── css/
│       │   ├── register.css     # Estilos aislados de la página de acceso
│       │   └── chat.css         # Estilos aislados de la sala de chat
│       └── js/
│           ├── script.js        # Lógica del cliente y manejo de desconexión
│           └── register.js      # Lógica de registro con validación asíncrona
├── package.json
├── tailwind.config.js           
└── postcss.config.js            

Uso
Iniciar la aplicación

Ejecutar en modo de desarrollo:
Bash

npm start

La aplicación estará disponible en http://localhost:3000

En el navegador:

    Ir a http://localhost:3000/register para crear una nueva cuenta

    Completar el formulario de registro

    Una vez registrado, acceder al chat

    El servidor mostrará mensajes de conexión en la consola

Funcionalidades de la Interfaz

    Ver lista de usuarios conectados en tiempo real

    Enviar mensajes que se entregan instantáneamente a todos los usuarios

    Recibir notificación cuando otros usuarios están escribiendo

    Desconexión automática al cerrar la ventana

    Indicador visual de usuarios activos

    Banner de advertencia visual en caso de degradación o pérdida de conectividad con el nodo

Tecnologías Utilizadas

    Backend: Node.js, Express.js

    Comunicación en tiempo real: Socket.IO

    Frontend: HTML5, CSS3, JavaScript Vanilla

    Desarrollo: Nodemon

    Gestión de sesiones: Cookie-Parser

Dependencias Principales
JSON

{
  "express": "^5.2.1",
  "socket.io": "^4.8.3",
  "cookie-parser": "^1.4.7",
  "nodemon": "^3.1.14"
}

Eventos Socket.IO
Eventos del Cliente al Servidor

    user-connected: Notifica cuando un usuario se conecta (incluye username)

    message: Envía un mensaje de chat

    typing: Notifica que el usuario está escribiendo

    typing-stopped: Notifica que el usuario detuvo la escritura

Eventos del Servidor al Cliente

    update-users: Emite la lista actualizada de usuarios activos

    message: Recibe mensaje nuevo en el chat

    typing: Retransmite qué usuario se encuentra escribiendo

    typing-stopped: Remueve el indicador de escritura activa

API de Rutas
GET /

Página principal del chat. Requiere autenticación (middleware isLoggedIn).
Respuesta: Archivo index.html
GET /register

Página de registro de nuevos usuarios.
Respuesta: Archivo register.html
Registro de Cambios y Decisiones Arquitectónicas

Se realizó una refactorización profunda sobre el código base original para elevar los estándares de mantenibilidad, desacoplamiento y resiliencia transaccional de la aplicación dentro de un entorno distribuidos. A continuación se detallan las modificaciones ejecutadas y sus justificaciones técnicas:
1. Desacoplamiento Frontend (Separación de Preocupaciones)

    Cambio: Se eliminaron por completo todos los estilos embebidos dentro de las etiquetas HTML y las declaraciones en línea de JavaScript. El diseño visual se aisló en archivos CSS independientes (register.css y chat.css).

    Justificación: Cumple con el principio de responsabilidad única. El HTML define únicamente la estructura semántica, facilitando la auditoría del código, reduciendo la transferencia de datos innecesaria en la red y permitiendo la reutilización de hojas de estilo en caché por parte del navegador.

2. Resiliencia de Red y Tolerancia a Fallos en WebSockets

    Cambio: Se introdujo la propiedad connectionStateRecovery en la inicialización del servidor de Socket.IO, junto con los temporizadores pingTimeout (60s) y pingInterval (25s). En el cliente (script.js), se implementaron escuchadores para los eventos nativos connect y disconnect.

    Justificación: En redes propensas a la intermitencia, una pérdida temporal de enlace desconectaba al usuario permanentemente o duplicaba sus eventos. Con la recuperación de estado activa, el servidor retiene el búfer de mensajes y restablece la sesión automáticamente si el cliente se reconecta dentro del tiempo límite. Los escuchadores del cliente bloquean la interfaz de usuario (deshabilitando el botón de envío y mostrando un banner de advertencia) para impedir la ejecución de transacciones huérfanas mientras no haya conexión con el nodo central.

3. Blindaje y Sanitización en la Entrada de Datos

    Cambio: Se configuraron restricciones de longitud (substring(0, 25) para usuarios y substring(0, 500) para mensajes) tanto en el cliente de JavaScript como en el backend de Node.js. Adicionalmente, el middleware isLoggedIn fue modificado para aplicar trim() y verificar una longitud mínima estructural.

    Justificación: Mitiga vectores de vulnerabilidad orientados al desbordamiento de memoria por inyección de cadenas masivas a través de sockets abiertos. La validación rigurosa en el middleware de autenticación previene el acceso al chat con identidades corruptas o compuestas exclusivamente por espacios en blanco.

4. Idempotencia y Control de Flujo Asíncrono

    Cambio: En la interfaz de acceso (register.js), el botón de envío se deshabilita de manera inmediata (submitButton.disabled = true) una vez procesado el evento, reconfigurándose mediante un bloque try/catch asíncrono supeditado a una petición fetch.

    Justificación: Garantiza la idempotencia de la operación de registro. Si un usuario realiza múltiples clics rápidos debido a la latencia de la red.