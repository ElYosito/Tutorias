/* ====================== FIREBASE IMPORTS ====================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    collection,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

/* ====================== FIREBASE CONFIG ====================== */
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

/* ====================== OBTENER USUARIO ====================== */
const params = new URLSearchParams(window.location.search);
const matricula = params.get("user");

/* ====================== CARGAR NOMBRE ====================== */
async function cargarAlumno() {
    const ref = doc(db, "usuarios", matricula);
    const snap = await getDoc(ref);

    if (snap.exists()) {
        document.getElementById("nombreCompleto").innerText = snap.data().nombre;
    }
}
cargarAlumno();

/* ====================== CONTENEDOR ====================== */
const contenedor = document.getElementById("contenedorCalificaciones");

/* ====================== TARJETA DE CALIFICACIONES ====================== */
function crearInput(label, clase, valor = 0) {
    return `
        <div class="col-md-3">
            <label class="form-label">${label}</label>
            <input type="number" class="form-control ${clase}" value="${valor}">
        </div>
    `;
}

function agregarTarjeta(data) {
    const card = document.createElement("div");
    card.className = "card p-3 mb-3";

    card.innerHTML = `
        <h5 class="fw-bold mb-2">${data.materia}</h5>
        <p class="text-muted mb-3">Docente: ${data.docente}</p>

        <div class="row g-3">
            ${crearInput("Parcial 1", "p1", data.parcial1)}
            ${crearInput("Parcial 2", "p2", data.parcial2)}
            ${crearInput("Parcial 3", "p3", data.parcial3)}
            ${crearInput("Parcial 4", "p4", data.parcial4)}
            ${crearInput("Parcial 5", "p5", data.parcial5)}

            <div class="col-md-3">
                <label class="form-label fw-bold">TOTAL</label>
                <input type="number" class="form-control total" value="0" disabled>
            </div>

            ${crearInput("Examen Extra", "extra", data.extra)}
            ${crearInput("Examen Especial", "especial", data.especial)}
        </div>
    `;

    calcularTotal(card);

    const inputs = card.querySelectorAll("input");
    inputs.forEach(inp => {
        inp.addEventListener("input", () => calcularTotal(card));
    });

    contenedor.appendChild(card);
}

/* ====================== CALCULAR TOTAL ====================== */
function calcularTotal(card) {
    let p1 = Number(card.querySelector(".p1").value) || 0;
    let p2 = Number(card.querySelector(".p2").value) || 0;
    let p3 = Number(card.querySelector(".p3").value) || 0;
    let p4 = Number(card.querySelector(".p4").value) || 0;
    let p5 = Number(card.querySelector(".p5").value) || 0;

    let total = p1 + p2 + p3 + p4 + p5;

    card.querySelector(".total").value = total;
}

/* ====================== CARGAR MATERIAS ====================== */
async function cargarMaterias() {
    const q = query(collection(db, "materias"), where("matricula", "==", matricula));
    const snap = await getDocs(q);

    snap.forEach(d => agregarTarjeta(d.data()));
}
cargarMaterias();

/* ====================== GUARDAR CALIFICACIONES ====================== */
document.getElementById("btnGuardarTodo").addEventListener("click", async () => {
    const tarjetas = contenedor.querySelectorAll(".card");

    try {
        for (let card of tarjetas) {
            const materia = card.querySelector("h5").innerText;
            const p1 = Number(card.querySelector(".p1").value);
            const p2 = Number(card.querySelector(".p2").value);
            const p3 = Number(card.querySelector(".p3").value);
            const p4 = Number(card.querySelector(".p4").value);
            const p5 = Number(card.querySelector(".p5").value);
            const extra = Number(card.querySelector(".extra").value);
            const especial = Number(card.querySelector(".especial").value);

            const ref = doc(db, "materias", `${matricula}_${materia}`);

            await setDoc(ref, {
                matricula,
                materia,
                docente: card.querySelector("p").innerText.replace("Docente: ", ""),
                parcial1: p1,
                parcial2: p2,
                parcial3: p3,
                parcial4: p4,
                parcial5: p5,
                extra,
                especial
            });
        }

        Swal.fire("Guardado", "Calificaciones registradas correctamente.", "success");

        window.location.href = `./inicio.html?user=${matricula}&type=alumno`;

    } catch (e) {
        console.error(e);
        Swal.fire("Error", "No se pudieron guardar las calificaciones.", "error");
    }
});

/* ====================== BOTÓN REGRESAR ====================== */
document.getElementById("btnRegresar").addEventListener("click", () => {
    window.location.href = `inicio.html?user=${matricula}&type=alumno`;
});

/* ====================== CERRAR SESIÓN ====================== */
document.getElementById("btnLogout").addEventListener("click", () => {
    window.location.href = "../index.html";
});
