//EL CODIGO HA SIDO REFACTORIZADO POR LA IA

class Tarea {
    constructor(nombre, descripcion, id = Date.now(), estado = "pendiente", creador = "Anónimo") {
        this.id = id;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.estado = estado;
        this.creador = creador;
    }

    cambiarEstado() {
        this.estado = this.estado === "pendiente" ? "completada" : "pendiente";
    }
}

class GestorTareas {
    constructor() {
        this.tareas = [];
    }

    agregar(tarea) {
        this.tareas.push(tarea);
    }

    eliminar(id) {
        this.tareas = this.tareas.filter(t => t.id !== id);
    }

    obtenerPorId(id) {
        return this.tareas.find(t => t.id === id);
    }

    obtenerTodas() {
        return this.tareas;
    }

    guardar() {
        localStorage.setItem("misTareas", JSON.stringify(this.tareas));
    }

    cargar() {
        const data = JSON.parse(localStorage.getItem("misTareas")) || [];
        this.tareas = data.map(t => new Tarea(t.nombre, t.descripcion, t.id, t.estado, t.creador));
    }
}

// --------------------
// DOM
// --------------------

function esperar(milisegundos) {
    return new Promise(resolve => setTimeout(resolve, milisegundos));
}


let usuariosApi = [];

async function ObtenerUsuarios() {
    try {
        console.log("obteniendo usuarios");

        const respuesta = await fetch(`https://jsonplaceholder.typicode.com/users`);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const usuarios = await respuesta.json();

        usuariosApi = usuarios;


        console.log("Usuarios cargados:", usuarios.length, "usuarios");
        console.log("Usuarios disponibles:", usuarios);


    } catch (error) {
        console.error("Error al obtener el usuario", error);
    }
}


function obtenerUsuarioAleatorio() {


    if (usuariosApi.length === 0) {

        return "Anónimo";
    }

    const indiceAleatorio = Math.floor(Math.random() * usuariosApi.length);

    const usuarioSeleccionado = usuariosApi[indiceAleatorio];

    return usuarioSeleccionado.username;

}



const gestor = new GestorTareas();
gestor.cargar();

const formulario = document.getElementById("formulario");
const inputNombre = document.getElementById("input-nombre");
const inputDescripcion = document.getElementById("input-descripcion");
const listaTareas = document.getElementById("lista-tareas");

// --------------------
// Eventos
// --------------------

formulario.addEventListener("submit", async e => {
    e.preventDefault();

    const nombre = inputNombre.value.trim();
    const descripcion = inputDescripcion.value.trim();

    if (!nombre || !descripcion) {
        alert("Por favor completa ambos campos");
        return;
    }

    const botonSubmint = formulario.querySelector(`button[type="submit"]`);
    const textoOriginal = botonSubmint.textContent;

    botonSubmint.disabled = false;
    botonSubmint.textContent = `Cargando tarea:"${nombre}", por favor espere.`;

    await esperar(1500);

    const creadorAleatorio = obtenerUsuarioAleatorio();

    const nuevaTarea = new Tarea(nombre, descripcion);

    nuevaTarea.creador = creadorAleatorio;

    gestor.agregar(nuevaTarea);
    gestor.guardar();
    render();

    formulario.reset();

    botonSubmint.disabled = false;
    botonSubmint.textContent = textoOriginal;

    console.log("tarea agregada existosamente")
});


listaTareas.addEventListener("click", e => {
    const id = Number(e.target.dataset.id);
    if (!id) return;

    if (e.target.classList.contains("btn-eliminar")) {
        gestor.eliminar(id);
    }

    if (e.target.classList.contains("btn-estado")) {
        const tarea = gestor.obtenerPorId(id);
        tarea?.cambiarEstado();
    }

    gestor.guardar();
    render();
});

// --------------------
// Render
// --------------------

function render() {
    listaTareas.innerHTML = "";

    const tareas = gestor.obtenerTodas();

    if (!tareas.length) {
        listaTareas.innerHTML = "<p>No hay tareas. ¡Agrega una!</p>";
        return;
    }

    tareas.forEach(tarea => {
        const div = document.createElement("div");
        div.className = "text-tarea";

        const claseEstado = tarea.estado === "completada"
            ? "tarea-estado tarea-estado--completada"
            : "tarea-estado";

        div.innerHTML = `
            <h3 class="tarea-titulo">${tarea.nombre}</h3>
           <p class="${claseEstado}">Estado: ${tarea.estado}</p>
             <p class="tarea-creador">Creado por: @${tarea.creador}</p>
            <p class="tarea-descrip">${tarea.descripcion}</p>
        <div class="botones-tarea">
            <button class="btn-eliminar" data-id="${tarea.id}">Eliminar</button>
            <button class="btn-estado" data-id="${tarea.id}">
             ${tarea.estado === "pendiente" ? "Completar" : "Descompletar"}
             </button>
        </div>
        `;

        listaTareas.appendChild(div);
    });
}

ObtenerUsuarios();
render();


