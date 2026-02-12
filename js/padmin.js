/* =========================================
        IMPORTS FIREBASE
========================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import {
    getFirestore,
    doc,
    getDoc,
    getDocs,
    collection,
    query,
    where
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
       VALIDAR ADMIN
========================================= */

const params = new URLSearchParams(window.location.search);
const usuarioID = params.get("user");
const tipo = params.get("type");

if (tipo !== "admin" || usuarioID !== "admin") {
    alert("Acceso denegado");
    window.location.href = "../index.html";
}

/* =========================================
       CARGAR ADMIN
========================================= */

async function cargarAdmin() {
    const ref = doc(db, "admins", "admin");
    const snap = await getDoc(ref);

    if (!snap.exists()) {
        document.getElementById("adminName").textContent = "Bienvenido, Administrador";
        return;
    }

    const admin = snap.data();
    document.getElementById("adminName").textContent =
        "Bienvenido, " + (admin.nombre || "Administrador");
}

cargarAdmin();

/* =========================================
       CARGAR ALUMNOS CON EXPANDIBLE
========================================= */

async function cargarAlumnos() {
    const tbody = document.getElementById("tbodyAlumnos");
    tbody.innerHTML = "";

    const usuariosSnap = await getDocs(collection(db, "usuarios"));

    for (let docu of usuariosSnap.docs) {
        const user = docu.data();
        const matricula = user.matricula || docu.id;

        // Fila principal
        const fila = document.createElement("tr");
        fila.style.cursor = "pointer";
        fila.innerHTML = `
            <td><strong>${user.nombre}</strong></td>
            <td>${user.apellido}</td>
            <td class="text-center text-primary">
                <i class="bi bi-caret-down-fill"></i> Ver materias
            </td>
        `;
        tbody.appendChild(fila);

        // Subfila oculta
        const subFila = document.createElement("tr");
        subFila.style.display = "none";

        const subCelda = document.createElement("td");
        subCelda.colSpan = 3;

        // Obtener materias del alumno
        const materias = await getDocs(
            query(collection(db, "materias"), where("matricula", "==", matricula))
        );

        let tablaMaterias = `
            <div class="mt-3 mb-3">
                <table class="table table-bordered table-hover bg-light">
                    <thead class="table-secondary">
                        <tr>
                            <th>Materia</th>
                            <th>Docente</th>
                            <th>P1</th>
                            <th>P2</th>
                            <th>P3</th>
                            <th>P4</th>
                            <th>P5</th>
                            <th>Total</th>
                            <th>Extra</th>
                            <th>Especial</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        materias.forEach(m => {
            const md = m.data();

            const total = 
                (parseFloat(md.parcial1) || 0) +
                (parseFloat(md.parcial2) || 0) +
                (parseFloat(md.parcial3) || 0) +
                (parseFloat(md.parcial4) || 0) +
                (parseFloat(md.parcial5) || 0);

            tablaMaterias += `
                <tr>
                    <td>${md.materia}</td>
                    <td>${md.docente}</td>
                    <td>${md.parcial1}</td>
                    <td>${md.parcial2}</td>
                    <td>${md.parcial3}</td>
                    <td>${md.parcial4}</td>
                    <td>${md.parcial5}</td>
                    <td>${total}</td>
                    <td>${md.extra}</td>
                    <td>${md.especial}</td>
                </tr>
            `;
        });

        tablaMaterias += `
                    </tbody>
                </table>
            </div>
        `;

        subCelda.innerHTML = tablaMaterias;
        subFila.appendChild(subCelda);
        tbody.appendChild(subFila);

        // Expandir / contraer
        fila.addEventListener("click", () => {
            subFila.style.display =
                subFila.style.display === "none" ? "table-row" : "none";
        });
    }
}

cargarAlumnos();

/* =========================================
       BUSCADOR DINÁMICO
========================================= */

document.getElementById("buscador").addEventListener("keyup", () => {
    const filtro = document.getElementById("buscador").value.toLowerCase();
    const filas = document.querySelectorAll("#tbodyAlumnos > tr");

    filas.forEach((fila, index) => {
        if (index % 2 === 0) { // solo filas principales
            const texto = fila.textContent.toLowerCase();
            const visible = texto.includes(filtro);

            fila.style.display = visible ? "" : "none";
            filas[index + 1].style.display = "none"; // siempre ocultar subfila en búsqueda
        }
    });
});

/* =========================================
       LOGOUT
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
