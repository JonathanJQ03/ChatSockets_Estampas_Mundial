document.addEventListener("DOMContentLoaded", () => {
    const login = document.querySelector("#form");
    const errorMessage = document.querySelector("#error-message");
    const usernameInput = document.querySelector("#username");

    if (login) {
        login.addEventListener("submit", (e) => {
            e.preventDefault();
            const user = usernameInput.value.trim();

            if (user !== "") {
                // ESTO ES LO QUE FALTABA:
                errorMessage.textContent = "";
                errorMessage.classList.add("hidden");
                
                // Guardamos el usuario en la cookie para que el servidor lo reconozca
                document.cookie = `username=${user}; path=/; max-age=86400`;
                
                // Redirigimos al index (el chat)
                document.location.href = "/";
            } else {
                // Esto es lo que ya tenías para el error
                errorMessage.textContent = "⚠️ Necesitas un alias para entrar.";
                errorMessage.classList.remove("hidden");
                usernameInput.style.border = "4px solid #ef5350";
                usernameInput.focus();
            }
        });
    }

    if (usernameInput) {
        usernameInput.addEventListener("input", () => {
            if (usernameInput.value.trim() !== "") {
                errorMessage.textContent = "";
                errorMessage.classList.add("hidden");
                usernameInput.style.border = "none"; // Limpia el borde rojo
            }
        });
    }
});