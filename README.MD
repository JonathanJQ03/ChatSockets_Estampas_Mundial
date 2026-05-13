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
- Interfaz responsiva con Tailwind CSS y DaisyUI
- Servidor de desarrollo con nodemon
- Manejo automático de conexiones y desconexiones

## Requisitos Previos

- Node.js (versión 14 o superior)
- npm o yarn

## Instalación

1. Clonar el repositorio:

```bash
git clone <URL-del-repositorio>
cd ChatDeberSockets
```

2. Instalar las dependencias:

```bash
npm install
```

## Configuración

No se requiere configuración adicional. La aplicación utiliza configuración por defecto:

- Puerto: 3000 (puede modificarse con la variable de entorno PORT)
- Host: localhost

Para cambiar el puerto:

```bash
PORT=8080 npm start
```

## Estructura del Proyecto

```
ChatDeberSockets/
├── src/
│   ├── index.js                 # Punto de entrada principal
│   ├── realTimeServer.js        # Configuración de Socket.IO
│   ├── middleware/
│   │   └── isLoggedIn.js        # Middleware de autenticación
│   ├── routes/
│   │   └── index.js             # Definición de rutas
│   ├── views/
│   │   ├── index.html           # Página del chat (requiere login)
│   │   └── register.html        # Página de registro
│   └── public/
│       ├── css/
│       │   ├── input.css        # Estilos base
│       │   └── style.css        # Estilos compilados
│       ├── js/
│       │   ├── script.js        # Lógica del cliente
│       │   └── register.js      # Lógica de registro
│       └── img/                 # Recursos de imagen
├── package.json
├── tailwind.config.js           # Configuración de Tailwind CSS
└── postcss.config.js            # Configuración de PostCSS
```

## Uso

### Iniciar la aplicación

Ejecutar en modo de desarrollo:

```bash
npm start
```

La aplicación estará disponible en http://localhost:3000

En el navegador:
1. Ir a http://localhost:3000/register para crear una nueva cuenta
2. Completar el formulario de registro
3. Una vez registrado, acceder al chat
4. El servidor mostrará mensajes de conexión en la consola

### Funcionalidades de la Interfaz

- Ver lista de usuarios conectados en tiempo real
- Enviar mensajes que se entregan instantáneamente a todos los usuarios
- Recibir notificación cuando otros usuarios están escribiendo
- Desconexión automática al cerrar la ventana
- Indicador visual de usuarios activos

## Tecnologías Utilizadas

- **Backend**: Node.js, Express.js
- **Comunicación en tiempo real**: Socket.IO
- **Frontend**: HTML5, CSS3, JavaScript Vanilla
- **Estilos**: Tailwind CSS, DaisyUI
- **Desarrollo**: Nodemon
- **Gestión de sesiones**: Cookie-Parser

## Dependencias Principales

```json
{
  "express": "^5.2.1",
  "socket.io": "^4.8.3",
  "cookie-parser": "^1.4.7",
  "nodemon": "^3.1.14",
  "tailwindcss": "^3.4.17",
  "daisyui": "^5.5.19"
}
```

## Eventos Socket.IO

### Eventos del Cliente al Servidor

- `user-connected`: Notifica cuando un usuario se conecta (incluye username)
- `message`: Envía un mensaje de chat
- `typing`: Notifica que el usuario está escribiendo

### Eventos del Servidor al Cliente

- `update-users`: Emite la lista actualizada de usuarios activos
- `message`: Recibe mensaje nuevo en el chat

## API de Rutas

### GET /
Página principal del chat. Requiere autenticación (middleware isLoggedIn).

Respuesta: Archivo index.html

### GET /register
Página de registro de nuevos usuarios.

Respuesta: Archivo register.html

## Gestion de Usuarios

El servidor mantiene un mapa de usuarios activos con la siguiente estructura:

```
{
  socketId: {
    name: "nombre_usuario",
    active: true
  }
}
```

Cuando un usuario se conecta, se agrega a la lista. Cuando se desconecta, se remueve automáticamente.

## Desarrollo

### Scripts Disponibles

- `npm start`: Inicia el servidor en modo desarrollo con nodemon
- `npm test`: Placeholder para pruebas (no implementado)

### Modo de Desarrollo

El proyecto utiliza nodemon para reiniciar automáticamente el servidor cuando hay cambios en los archivos.

## Notas de Seguridad

Esta es una aplicación de demostración educativa. Para uso en producción, se recomienda:

- Implementar validación de entrada en todos los campos
- Usar HTTPS en lugar de HTTP
- Implementar cifrado de contraseñas robustos
- Agregar protección contra CSRF
- Implementar rate limiting
- Agregar autenticación segura con JWT o sesiones seguras
- Sanitizar mensajes para prevenir inyección XSS

## Posibles Mejoras

- Agregar base de datos para persistencia de mensajes y usuarios
- Implementar salas de chat privadas
- Agregar autenticación robusta con hashing de contraseñas
- Crear historial de mensajes
- Agregar soporte para multimedia
- Implementar notificaciones de escritura más detalladas
- Agregar búsqueda de mensajes
- Implementar reacciones a mensajes

## Licencia

ISC

## Autor

Jonathan Jaguaco

## Soporte

Para reportar problemas o sugerencias, contacta al autor del proyecto.