/* =========================== FIREBASE IMPORTS =========================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    deleteDoc,
    collection,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

/* =========================== FIREBASE CONFIG =========================== */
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

/* =========================== OBTENER USUARIO =========================== */
const params = new URLSearchParams(window.location.search);
const matricula = params.get("user");

/* =========================== CARGAR ALUMNO =========================== */
async function cargarAlumno() {
    const ref = doc(db, "usuarios", matricula);
    const snap = await getDoc(ref);

    if (snap.exists()) {
        document.getElementById("nombreCompleto").textContent = snap.data().nombre;
    }
}
cargarAlumno();

/* =========================== OPCIONES DE SELECT =========================== */
const LISTA_MATERIAS = [
    "TLR 1",
    "Matematicas",
    "Liderazgo y Emprendimiento",
    "Ingles 1",
    "Desarollo Humano",
    "Desarollo del pensamiento critico",
    "Apreciacion de las artes",
    "Informatica",
    "Ed. Fisica"
];

const LISTA_DOCENTES = [
    "KARLA PIÑON",
    "EDUARDO ARELLANO",
    "MARISELA HERNANDEZ",
    "ELIZABETH SALDIVAR",
    "LUCIA GALVAN",
    "ROGELIO LARA",
    "ALEYDA MUJICA",
    "TANIA LOPEZ",
    "MARIBEL TREVIÑO",
    "JOSUE JONATAN",
    "BLANCA CORTEZ",
    "SOFIA MARTINEZ",
    "ROBERTO MENDEZ",
    "MARCOS ESTRADA",
    "CARLOS ALBERTO"
];

/* =========================== CREAR SELECT =========================== */
function crearSelect(options, clase, valorActual = "") {
    let html = `<select class="form-control ${clase}">
                    <option value="">Seleccionar...</option>`;

    options.forEach(op => {
        html += `<option value="${op}" ${op === valorActual ? "selected" : ""}>${op}</option>`;
    });

    html += `</select>`;
    return html;
}

/* =========================== CONTENEDOR =========================== */
const contenedor = document.getElementById("contenedorMaterias");
const btnAgregar = document.getElementById("btnAgregarMateria");
const btnGuardarTodo = document.getElementById("btnGuardarTodo");

/* =========================== TARJETA =========================== */
function agregarTarjeta(materia = "", docente = "", materiaOriginal = "") {
    const card = document.createElement("div");
    card.className = "card p-3 mb-3";
    card.dataset.original = materiaOriginal;

    card.innerHTML = `
        <div class="row g-3">

            <div class="col-md-5">
                <label class="form-label">Materia</label>
                ${crearSelect(LISTA_MATERIAS, "materia", materia)}
            </div>

            <div class="col-md-5">
                <label class="form-label">Docente</label>
                ${crearSelect(LISTA_DOCENTES, "docente", docente)}
            </div>

            <div class="col-md-2 d-flex align-items-end">
                <button class="btn btn-danger w-100 btnEliminar">
                    <i class="bi bi-trash"></i>
                </button>
            </div>

        </div>
    `;

    // eliminar
    card.querySelector(".btnEliminar").addEventListener("click", async () => {
        const original = card.dataset.original;

        if (original) {
            await deleteDoc(doc(db, "materias", `${matricula}_${original}`));
        }

        card.remove();
    });

    contenedor.appendChild(card);
}

/* =========================== CARGAR MATERIAS =========================== */
async function cargarMaterias() {
    const q = query(collection(db, "materias"), where("matricula", "==", matricula));
    const snap = await getDocs(q);

    snap.forEach(d => {
        const data = d.data();
        agregarTarjeta(data.materia, data.docente, data.materia);
    });
}
cargarMaterias();

/* =========================== AGREGAR TARJETA =========================== */
btnAgregar.addEventListener("click", () => {
    agregarTarjeta();
});

/* =========================== GUARDAR TODO =========================== */
btnGuardarTodo.addEventListener("click", async () => {
    const tarjetas = contenedor.querySelectorAll(".card");

    try {
        for (let card of tarjetas) {

            const materia = card.querySelector(".materia").value;
            const docente = card.querySelector(".docente").value;
            const original = card.dataset.original;

            if (!materia || !docente) {
                return Swal.fire("Campos vacíos", "Selecciona materia y docente.", "error");
            }

            const nuevoID = `${matricula}_${materia}`;
            const idOriginal = original ? `${matricula}_${original}` : null;

            // si cambió la materia → eliminar doc viejo
            if (original && original !== materia) {
                await deleteDoc(doc(db, "materias", idOriginal));
            }

            // datos antiguos (solo si existe el documento)
            let antiguos = {
                parcial1: 0,
                parcial2: 0,
                parcial3: 0,
                parcial4: 0,
                parcial5: 0,
                extra: 0,
                especial: 0
            };

            const refNuevo = doc(db, "materias", nuevoID);
            const snapNuevo = await getDoc(refNuevo);

            if (snapNuevo.exists()) {
                // conservar parciales y extras guardadas
                antiguos = snapNuevo.data();
            }

            // guardar documento final sin borrar calificaciones
            await setDoc(refNuevo, {
                ...antiguos,
                matricula,
                materia,
                docente
            });

            // actualizar referencia interna
            card.dataset.original = materia;
        }

        await Swal.fire("Guardado", "Materias actualizadas correctamente.", "success");

        window.location.href = `./inicio.html?user=${matricula}&type=alumno`;

    } catch (e) {
        console.error(e);
        Swal.fire("Error", "No se pudieron guardar las materias.", "error");
    }
});

/* =========================== BOTÓN REGRESAR =========================== */
document.getElementById("btnRegresar").addEventListener("click", () => {
    window.location.href = `./inicio.html?user=${matricula}&type=alumno`;
});

/* =========================== CERRAR SESIÓN =========================== */
document.getElementById("btnLogout").addEventListener("click", () => {
    window.location.href = "../index.html";
});
