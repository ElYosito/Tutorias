/* =========================================
        IMPORTS FIREBASE
========================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import {
    getFirestore,
    doc,
    getDoc,
    collection,
    query,
    where,
    getDocs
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
      OBTENER ALUMNO DESDE LA URL
========================================= */
const params = new URLSearchParams(window.location.search);
const usuarioID = params.get("user");
const tipo = params.get("type");

// Validación
if (tipo !== "alumno" || !usuarioID) {
    alert("Acceso denegado");
    window.location.href = "../index.html";
}

/* =========================================
        CARGAR NOMBRE DEL ALUMNO
========================================= */
async function cargarAlumno() {
    try {
        const ref = doc(db, "usuarios", usuarioID);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
            alert("Alumno no encontrado");
            window.location.href = "../index.html";
            return;
        }

        const alumno = snap.data();
        document.getElementById("nombreCompleto").innerText = alumno.nombre;

    } catch (error) {
        console.error("Error cargando alumno:", error);
    }
}

cargarAlumno();

/* =========================================
      CARGAR MATERIAS DEL ALUMNO
========================================= */
async function cargarMaterias() {
    const tabla = document.getElementById("tablaMateriasBody");

    const q = query(
        collection(db, "materias"),
        where("matricula", "==", usuarioID)
    );

    const snap = await getDocs(q);

    tabla.innerHTML = ""; // limpiamos tabla

    snap.forEach(doc => {
        const data = doc.data();

        const total =
            (data.parcial1 || 0) +
            (data.parcial2 || 0) +
            (data.parcial3 || 0) +
            (data.parcial4 || 0) +
            (data.parcial5 || 0);

        const fila = `
            <tr>
                <td>${data.materia}</td>
                <td>${data.docente}</td>
                <td>${data.parcial1 ?? 0}</td>
                <td>${data.parcial2 ?? 0}</td>
                <td>${data.parcial3 ?? 0}</td>
                <td>${data.parcial4 ?? 0}</td>
                <td>${data.parcial5 ?? 0}</td>
                <td><b>${total}</b></td>
                <td>${data.extra ?? 0}</td>       
                <td>${data.especial ?? 0}</td>    
            </tr>
        `;

        tabla.insertAdjacentHTML("beforeend", fila);
    });
}

cargarMaterias();

/* =========================================
        BOTONES DE NAVEGACIÓN
========================================= */

// 👉 Botón: Agregar Materias
document.getElementById("btnAgregarMaterias").addEventListener("click", () => {
    window.location.href = `agregarm.html?user=${usuarioID}&type=alumno`;
});

// 👉 Botón: Agregar Calificaciones
document.getElementById("btnAgregarCal").addEventListener("click", () => {
    window.location.href = `agregarc.html?user=${usuarioID}&type=alumno`;
});

/* =========================================
        CERRAR SESIÓN
========================================= */
document.getElementById("btnLogout").addEventListener("click", () => {
    Swal.fire({
        title: "¿Cerrar sesión?",
        text: "Volverás al inicio de sesión.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, salir",
        cancelButtonText: "Cancelar"
    }).then(result => {
        if (result.isConfirmed) {
            window.location.href = "../index.html";
        }
    });
});
