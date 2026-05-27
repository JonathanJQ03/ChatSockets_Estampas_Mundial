document.addEventListener("DOMContentLoaded", () => {
    const login = document.querySelector("#form");
    const errorMessage = document.querySelector("#error-message");
    const usernameInput = document.querySelector("#username");
    const submitButton = document.querySelector("#btn-submit"); // Aumentado: Captura del botón para controlar el estado de la transacción en red

    if (login) {
        login.addEventListener("submit", async (e) => { // Modificado: Se añade async para soportar la petición asíncrona hacia el backend
            e.preventDefault();
            const user = usernameInput.value.trim();

            if (user !== "") {
                errorMessage.textContent = "";
                errorMessage.style.display = "none"; // Modificado: Se usa inline block/none de acuerdo a la estructura del nuevo CSS
                
                // Aumentado: Deshabilitar el botón para evitar ráfagas de peticiones duplicadas si el emisor hace doble clic
                submitButton.disabled = true;
                submitButton.textContent = "Validando alias...";

                try {
                    // Aumentado: Petición asíncrona (Fetch) para verificar la disponibilidad del alias en el servidor distribuidos antes de dar acceso
                    const response = await fetch("/register", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ username: user })
                    });

                    if (response.ok) {
                        document.cookie = `username=${user}; path=/; max-age=86400; SameSite=Strict`; // Modificado: Añadido SameSite=Strict por seguridad de sesión
                        document.location.href = "/";
                    } else {
                        // Aumentado: Captura de error de lógica de negocio (ej. el alias ya existe en el servidor distribuido)
                        const data = await response.json();
                        throw new Error(data.message || "El alias ya está en uso por otro coleccionista.");
                    }
                } catch (error) {
                    // Aumentado: Manejo de resiliencia ante caídas del servidor o fallos de red durante la validación
                    errorMessage.textContent = `⚠️ Error: ${error.message}`;
                    errorMessage.style.display = "block";
                    usernameInput.style.borderColor = "#d32f2f"; // Modificado: Cambia solo el color del borde manteniendo la estructura del CSS
                    submitButton.disabled = false; // Aumentado: Se rehabilita el botón para permitir un nuevo intento transaccional
                    submitButton.textContent = "Únete al chat ! →";
                }
            } else {
                errorMessage.textContent = "⚠️ Necesitas un alias para entrar.";
                errorMessage.style.display = "block";
                usernameInput.style.borderColor = "#d32f2f"; 
                usernameInput.focus();
            }
        });
    }

    if (usernameInput) {
        usernameInput.addEventListener("input", () => {
            if (usernameInput.value.trim() !== "") {
                errorMessage.textContent = "";
                errorMessage.style.display = "none";
                usernameInput.style.borderColor = "transparent"; // Modificado: Regresa al estado transparente definido en la arquitectura del CSS
            }
        });
    }
});