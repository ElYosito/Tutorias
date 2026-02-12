/* =========================================
        IMPORTS FIREBASE
========================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import {
    getFirestore,
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

/* =========================================
        CONFIG FIREBASE
========================================= */
const firebaseConfig = {
    apiKey: "AIzaSyB0oPolFNsfLteiSw_FCsnoAAyqWZ7Rgag",
    authDomain: "tutorias-d3692.firebaseapp.com",
    projectId: "tutorias-d3692",
    storageBucket: "tutorias-d3692.firebasestorage.app",
    messagingSenderId: "126031496313",
    appId: "1:126031496313:web:dba019e1034f7db9bac0a8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* =========================================
        CARTEL MENSAJES
========================================= */
function showMessage(msg, type = "error") {
    const box = document.getElementById("msgBox");

    box.innerText = msg;
    box.classList.remove("success");
    box.style.display = "block";

    if (type === "success") {
        box.classList.add("success");
    }

    setTimeout(() => {
        box.style.display = "none";
    }, 3500);
}

/* =========================================
        CAMBIO LOGIN <-> REGISTRO
========================================= */
document.getElementById("showRegister").onclick = () => {
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("registerForm").style.display = "block";
    document.getElementById("msgBox").style.display = "none";
};

document.getElementById("showLogin").onclick = () => {
    document.getElementById("registerForm").style.display = "none";
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("msgBox").style.display = "none";
};

/* =========================================
                LOGIN
========================================= */
document.getElementById("btnLogin").addEventListener("click", async () => {
    const matricula = document.getElementById("txtUsuario").value.trim().toLowerCase();
    const password = document.getElementById("txtPassword").value.trim();

    if (!matricula || !password) {
        showMessage("Ingresa matrícula y contraseña");
        return;
    }

    try {
        /* ================================
                LOGIN ADMIN
        ================================= */
        if (matricula === "admin") {
            const ref = doc(db, "admins", "admin");
            const snap = await getDoc(ref);

            if (!snap.exists()) {
                showMessage("Administrador no configurado");
                return;
            }

            const admin = snap.data();

            if (admin.password !== password) {
                showMessage("Contraseña incorrecta");
                return;
            }

            // Redirigir con parámetros en URL
            window.location.href = "../html/padmin.html?user=admin&type=admin";
            return;
        }

        /* ================================
                LOGIN ALUMNO
        ================================= */
        const ref = doc(db, "usuarios", matricula);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
            showMessage("La matrícula no existe");
            return;
        }

        const usuario = snap.data();

        if (usuario.password !== password) {
            showMessage("Contraseña incorrecta");
            return;
        }

        // Redirigir con matrícula en URL
        window.location.href = "../html/inicio.html?user=" + matricula + "&type=alumno";

    } catch (error) {
        showMessage("Error en la conexión");
        console.error(error);
    }
});

/* =========================================
                REGISTRO
========================================= */
document.getElementById("btnRegistrar").addEventListener("click", async () => {
    const nombre = document.getElementById("regNombre").value.trim();
    const apellido = document.getElementById("regApellido").value.trim();
    const matricula = document.getElementById("regMatricula").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value.trim();

    if (!nombre || !apellido || !matricula || !password) {
        showMessage("Todos los campos son obligatorios");
        return;
    }

    /* VALIDACIONES */
    const soloLetras = /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/;
    const soloNumeros = /^[0-9]+$/;

    if (!soloLetras.test(nombre)) {
        showMessage("El nombre solo puede contener letras");
        return;
    }

    if (!soloLetras.test(apellido)) {
        showMessage("El apellido solo puede contener letras");
        return;
    }

    if (!soloNumeros.test(matricula)) {
        showMessage("La matrícula solo puede contener números");
        return;
    }

    if (matricula === "admin") {
        showMessage("No puedes registrar el usuario admin");
        return;
    }

    try {
        const ref = doc(db, "usuarios", matricula);
        const snap = await getDoc(ref);

        if (snap.exists()) {
            showMessage("Esta matrícula ya está registrada");
            return;
        }

        await setDoc(ref, {
            nombre,
            apellido,
            matricula,
            password,
            calificaciones: {}
        });

        showMessage("Cuenta creada correctamente. Redirigiendo...", "success");

        setTimeout(() => {
            // Redirigir con matrícula directamente
            window.location.href = "../html/inicio.html?user=" + matricula + "&type=alumno";
        }, 2000);

    } catch (error) {
        showMessage("Error al registrar");
        console.error(error);
    }
});
