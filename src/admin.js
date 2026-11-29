// ==========================================
// 1. IMPORTACIÓN DE SERVICIOS Y PROTECCIÓN DE ACCESO
// ==========================================
import { auth, registrarUsuarioAuth } from './js/firebase.js';
import { signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { listarEmpleados, crearEmpleado, actualizarEmpleado, eliminarEmpleado } from './js/services/empleadoService.js';
import { listarProductos, obtenerProducto, crearProducto, actualizarProducto, eliminarProducto } from './js/services/productoService.js';
import { listarCategorias, obtenerCategoria, crearCategoria, actualizarCategoria, eliminarCategoria } from './js/services/categoriaService.js';
import { listarLaboratorios, obtenerLaboratorio, crearLaboratorio, actualizarLaboratorio, eliminarLaboratorio } from './js/services/laboratorioService.js';
import { listarPromociones, obtenerPromocion, crearPromocion, actualizarPromocion, eliminarPromocion } from './js/services/promocionService.js';

// Verificar sesión y rol antes de mostrar el panel
const sesionGuardada = sessionStorage.getItem('usuarioFarmacia');
const usuarioActual = sesionGuardada ? JSON.parse(sesionGuardada) : null;

if (!usuarioActual) {
    window.location.href = 'login.html';
} else if (usuarioActual.rol === 'cliente') {
    window.location.href = 'index.html';
}

// Variables globales para saber qué estamos editando
let recursoActual = '';
let idEdicion = null;
let listaEmpleadosCache = [];

// ==========================================
// 2. INICIALIZACIÓN AL CARGAR LA PÁGINA
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    // Si el rol es "empleado", ocultamos la pestaña de gestión de usuarios/personal
    if (usuarioActual && usuarioActual.rol === 'empleado') {
        const navEmpleados = document.getElementById('nav-empleados');
        const secEmpleados = document.getElementById('sec-empleados');
        if (navEmpleados) navEmpleados.style.display = 'none';
        if (secEmpleados) secEmpleados.style.display = 'none';
    } else {
        await cargarTablaEmpleados();
    }

    // Botón cerrar sesión
    const btnCerrarSesion = document.getElementById('btnCerrarSesion');
    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener('click', async (e) => {
            e.preventDefault();
            try {
                await signOut(auth);
            } catch (err) {
                console.error(err);
            }
            sessionStorage.removeItem('usuarioFarmacia');
            window.location.href = 'login.html';
        });
    }

    await cargarTablaProductos();
    await cargarTablaCategorias();
    await cargarTablaLaboratorios();
    await cargarTablaPromociones();
});

// ==========================================
// 3. FUNCIONES PARA DIBUJAR LAS TABLAS
// ==========================================

async function cargarTablaEmpleados() {
    const tbody = document.getElementById('tbody-empleados');
    try {
        const empleados = await listarEmpleados();
        listaEmpleadosCache = empleados;
        tbody.innerHTML = '';
        empleados.forEach(e => {
            tbody.innerHTML += `
                <tr>
                    <td>${e.id}</td>
                    <td>${e.nombre} <br><small style="color:#666;">${e.correo || ''}</small></td>
                    <td>${e.cargo || ''} (${e.rol || 'empleado'})</td>
                    <td>
                        <button class="btn-accion" onclick="abrirModalEditar('empleado', '${e.id}')">✏️</button>
                        <button class="btn-accion" style="color:red;" onclick="borrarRegistro('empleado', '${e.id}')">🗑️</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="4">Error al cargar Firebase.</td></tr>';
    }
}

async function cargarTablaProductos() {
    const tbody = document.getElementById('tbody-productos');
    tbody.innerHTML = '<tr><td colspan="6">Cargando...</td></tr>';
    
    try {
        const productos = await listarProductos();
        tbody.innerHTML = '';
        
        productos.forEach(p => {
            tbody.innerHTML += `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.nombre}</td>
                    <td>${p.categoria}</td>
                    <td>S/ ${p.precio.toFixed(2)}</td>
                    <td>${p.stock}</td>
                    <td>
                        <button class="btn-accion" onclick="abrirModalEditar('producto', ${p.id})">✏️</button>
                        <button class="btn-accion" style="color:red;" onclick="borrarRegistro('producto', ${p.id})">🗑️</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="6">Error al cargar los productos.</td></tr>';
        console.error(error);
    }
}

async function cargarTablaCategorias() {
    const tbody = document.getElementById('tbody-categorias');
    try {
        const categorias = await listarCategorias();
        tbody.innerHTML = '';
        
        categorias.forEach(c => {
            tbody.innerHTML += `
                <tr>
                    <td>${c.id}</td>
                    <td>${c.nombre}</td>
                    <td>${c.descripcion}</td>
                    <td>
                        <button class="btn-accion" onclick="abrirModalEditar('categoria', ${c.id})">✏️</button>
                        <button class="btn-accion" style="color:red;" onclick="borrarRegistro('categoria', ${c.id})">🗑️</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="4">Error al cargar.</td></tr>';
    }
}

async function cargarTablaLaboratorios() {
    const tbody = document.getElementById('tbody-laboratorios');
    try {
        const laboratorios = await listarLaboratorios();
        tbody.innerHTML = '';
        
        laboratorios.forEach(l => {
            tbody.innerHTML += `
                <tr>
                    <td>${l.id}</td>
                    <td>${l.nombre}</td>
                    <td>
                        <button class="btn-accion" onclick="abrirModalEditar('laboratorio', ${l.id})">✏️</button>
                        <button class="btn-accion" style="color:red;" onclick="borrarRegistro('laboratorio', ${l.id})">🗑️</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="3">Error al cargar.</td></tr>';
    }
}

async function cargarTablaPromociones() {
    const tbody = document.getElementById('tbody-promociones');
    try {
        const promociones = await listarPromociones();
        tbody.innerHTML = '';
        
        promociones.forEach(p => {
            const estado = p.activa ? '🟢 Activa' : '🔴 Inactiva';
            tbody.innerHTML += `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.nombre}</td>
                    <td>${p.descuento}%</td>
                    <td>${estado}</td>
                    <td>
                        <button class="btn-accion" onclick="abrirModalEditar('promocion', ${p.id})">✏️</button>
                        <button class="btn-accion" style="color:red;" onclick="borrarRegistro('promocion', ${p.id})">🗑️</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5">Error al cargar.</td></tr>';
    }
}

// ==========================================
// 4. ELIMINACIÓN Y EDICIÓN
// ==========================================

window.borrarRegistro = async function(tipoRecurso, id) {
    const confirmar = confirm(`¿Estás seguro de que deseas eliminar este registro de ${tipoRecurso}?`);
    if (!confirmar) return;

    try {
        if (tipoRecurso === 'producto') await eliminarProducto(id);
        if (tipoRecurso === 'categoria') await eliminarCategoria(id);
        if (tipoRecurso === 'laboratorio') await eliminarLaboratorio(id);
        if (tipoRecurso === 'promocion') await eliminarPromocion(id);
        if (tipoRecurso === 'empleado') await eliminarEmpleado(id);

        if (tipoRecurso === 'producto') await cargarTablaProductos();
        if (tipoRecurso === 'categoria') await cargarTablaCategorias();
        if (tipoRecurso === 'laboratorio') await cargarTablaLaboratorios();
        if (tipoRecurso === 'promocion') await cargarTablaPromociones();
        if (tipoRecurso === 'empleado') await cargarTablaEmpleados();

        alert("Registro eliminado con éxito.");
    } catch (error) {
        alert("Ocurrió un error al intentar eliminar el registro.");
        console.error(error);
    }
};

const modal = document.getElementById('modalAdmin');
const modalTitulo = document.getElementById('modalTitulo');
const modalContenido = document.getElementById('modalFormularioContenido');

document.getElementById('btnCerrarModalAdmin').addEventListener('click', () => modal.hidden = true);

document.getElementById('btnNuevoProducto').addEventListener('click', () => abrirModal('producto'));
document.getElementById('btnNuevaCategoria').addEventListener('click', () => abrirModal('categoria'));
document.getElementById('btnNuevoLaboratorio').addEventListener('click', () => abrirModal('laboratorio'));
document.getElementById('btnNuevaPromocion').addEventListener('click', () => abrirModal('promocion'));
document.getElementById('btnNuevoEmpleado').addEventListener('click', () => abrirModal('empleado'));

window.abrirModalEditar = async function(tipo, id) {
    let data = null;
    try {
        if (tipo === 'producto') data = await obtenerProducto(id);
        if (tipo === 'categoria') data = await obtenerCategoria(id);
        if (tipo === 'laboratorio') data = await obtenerLaboratorio(id);
        if (tipo === 'promocion') data = await obtenerPromocion(id);
        if (tipo === 'empleado') data = listaEmpleadosCache.find(e => e.id === id) || null;
        
        await abrirModal(tipo, data);
    } catch (error) {
        alert("Error al cargar los datos para editar.");
        console.error(error);
    }
};

async function abrirModal(tipo, data = null) {
    recursoActual = tipo;
    idEdicion = data ? data.id : null;
    
    let listas = {};
    if (tipo === 'producto') {
        try {
            listas.categorias = await listarCategorias();
            listas.laboratorios = await listarLaboratorios();
        } catch (error) {
            console.error("No se pudieron cargar las listas para los selects", error);
        }
    }

    modalTitulo.innerText = data ? `Editar ${tipo.toUpperCase()}` : `Nuevo ${tipo.toUpperCase()}`;
    modalContenido.innerHTML = generarFormularioHTML(tipo, data, listas);
    modal.hidden = false;
}

// ==========================================
// 5. GENERACIÓN DINÁMICA DE FORMULARIOS (DISEÑO GRID)
// ==========================================
function generarFormularioHTML(tipo, data, listas = {}) {
    const d = data || {};
    let html = '<div class="form-grid">';

    if (tipo === 'producto') {
        let opcionesCategoria = '<option value="">Seleccionar...</option>';
        if (listas.categorias) {
            listas.categorias.forEach(c => {
                const selected = (d.categoria === c.nombre) ? 'selected' : '';
                opcionesCategoria += `<option value="${c.nombre}" ${selected}>${c.nombre}</option>`;
            });
        }

        let opcionesLaboratorio = '<option value="">Seleccionar...</option>';
        if (listas.laboratorios) {
            listas.laboratorios.forEach(l => {
                const selected = (d.laboratorio === l.nombre) ? 'selected' : '';
                opcionesLaboratorio += `<option value="${l.nombre}" ${selected}>${l.nombre}</option>`;
            });
        }

        html += `
            <div class="form-group">
                <label>Código</label>
                <input type="text" id="form-codigo" placeholder="Ej. MED001" value="${d.codigo || ''}">
            </div>
            <div class="form-group form-span-2">
                <label>Nombre del medicamento</label>
                <input type="text" id="form-nombre" placeholder="Ej. Paracetamol" value="${d.nombre || ''}">
            </div>
            <div class="form-group">
                <label>Categoría</label>
                <select id="form-categoria">
                    ${opcionesCategoria}
                </select>
            </div>
            
            <div class="form-group">
                <label>Principio activo</label>
                <input type="text" id="form-principio" placeholder="Ej. Paracetamol" value="${d.principioActivo || ''}">
            </div>
            <div class="form-group">
                <label>Concentración</label>
                <input type="text" id="form-concentracion" placeholder="Ej. 500 mg" value="${d.concentracion || ''}">
            </div>
            <div class="form-group">
                <label>Presentación</label>
                <input type="text" id="form-presentacion" placeholder="Ej. Caja x 20 tabletas" value="${d.presentacion || ''}">
            </div>
            <div class="form-group">
                <label>Laboratorio</label>
                <select id="form-laboratorio">
                    ${opcionesLaboratorio}
                </select>
            </div>

            <div class="form-group">
                <label>Precio (S/)</label>
                <input type="number" step="0.10" id="form-precio" placeholder="0.00" value="${d.precio || ''}">
            </div>
            <div class="form-group">
                <label>Stock</label>
                <input type="number" id="form-stock" placeholder="0" value="${d.stock || ''}">
            </div>
            <div class="form-group">
                <label>Fecha de vencimiento</label>
                <input type="date" id="form-vencimiento" value="${d.fechaVencimiento || ''}">
            </div>
            <div class="form-group">
                <label>Descuento (%)</label>
                <input type="number" id="form-descuento" placeholder="0" value="${d.descuento || ''}">
            </div>

            <div class="form-group form-span-4">
                <label>URL de imagen</label>
                <input type="text" id="form-imagen" placeholder="https://..." value="${d.imagen || ''}">
            </div>

            <div class="form-group form-span-4">
                <label>Descripción</label>
                <textarea id="form-descripcion" rows="3" placeholder="Descripción del medicamento">${d.descripcion || ''}</textarea>
            </div>
        `;
    } else if (tipo === 'categoria') {
        html += `
            <div class="form-group form-span-4">
                <label>Nombre de Categoría</label>
                <input type="text" id="form-nombre" placeholder="Ej. Analgésico" value="${d.nombre || ''}">
            </div>
            <div class="form-group form-span-4">
                <label>Descripción</label>
                <textarea id="form-descripcion" rows="3" placeholder="Descripción de la categoría...">${d.descripcion || ''}</textarea>
            </div>
        `;
    } else if (tipo === 'laboratorio') {
        html += `
            <div class="form-group form-span-4">
                <label>Nombre del Laboratorio</label>
                <input type="text" id="form-nombre" placeholder="Ej. Bayer" value="${d.nombre || ''}">
            </div>
        `;
    } else if (tipo === 'promocion') {
        html += `
            <div class="form-group form-span-2">
                <label>Nombre de la Promoción</label>
                <input type="text" id="form-nombre" placeholder="Ej. Descuento de Verano" value="${d.nombre || ''}">
            </div>
            <div class="form-group">
                <label>Descuento (%)</label>
                <input type="number" id="form-descuento" placeholder="10" value="${d.descuento || ''}">
            </div>
            <div class="form-group" style="flex-direction: row; align-items: flex-end; padding-bottom: 10px;">
                <input type="checkbox" id="form-activa" ${d.activa !== false ? 'checked' : ''} style="width: auto; margin-right: 10px;">
                <label for="form-activa" style="margin-bottom: 0;">Promoción Activa</label>
            </div>
            <div class="form-group form-span-4">
                <label>Descripción</label>
                <textarea id="form-descripcion" rows="3" placeholder="Detalles de la promoción...">${d.descripcion || ''}</textarea>
            </div>
        `;
    } else if (tipo === 'empleado') {
        const esNuevo = !data;
        html += `
            <div class="form-group form-span-2">
                <label>Nombre Completo</label>
                <input type="text" id="form-nombre" placeholder="Ej. Valeria Ríos" value="${d.nombre || ''}">
            </div>
            <div class="form-group form-span-2">
                <label>Correo Electrónico</label>
                <input type="email" id="form-correo" placeholder="empleado@farmacia.com" value="${d.correo || ''}" ${esNuevo ? '' : 'readonly'}>
            </div>
            ${esNuevo ? `
            <div class="form-group form-span-2">
                <label>Contraseña de acceso</label>
                <input type="password" id="form-password" placeholder="Mínimo 6 caracteres">
            </div>
            ` : ''}
            <div class="form-group ${esNuevo ? '' : 'form-span-2'}">
                <label>Cargo</label>
                <input type="text" id="form-cargo" placeholder="Ej. Químico Farmacéutico" value="${d.cargo || ''}">
            </div>
            <div class="form-group ${esNuevo ? '' : 'form-span-2'}">
                <label>Rol en el Sistema</label>
                <select id="form-rol">
                    <option value="empleado" ${d.rol === 'empleado' ? 'selected' : ''}>Empleado</option>
                    <option value="admin" ${d.rol === 'admin' ? 'selected' : ''}>Administrador</option>
                </select>
            </div>
        `;
    }

    html += '</div>';
    return html;
}

// ==========================================
// 6. GUARDAR DATOS (POST Y PUT)
// ==========================================
document.getElementById('btnGuardar').addEventListener('click', async () => {
    let payload = {};

    if (recursoActual === 'categoria') {
        payload = {
            nombre: document.getElementById('form-nombre').value,
            descripcion: document.getElementById('form-descripcion').value
        };
    } else if (recursoActual === 'laboratorio') {
        payload = { 
            nombre: document.getElementById('form-nombre').value 
        };
    } else if (recursoActual === 'promocion') {
        payload = {
            nombre: document.getElementById('form-nombre').value,
            descripcion: document.getElementById('form-descripcion').value,
            descuento: parseInt(document.getElementById('form-descuento').value) || 0,
            activa: document.getElementById('form-activa').checked
        };
    } else if (recursoActual === 'producto') {
        payload = {
            codigo: document.getElementById('form-codigo').value,
            nombre: document.getElementById('form-nombre').value,
            categoria: document.getElementById('form-categoria').value,
            principioActivo: document.getElementById('form-principio').value,
            concentracion: document.getElementById('form-concentracion').value,
            presentacion: document.getElementById('form-presentacion').value,
            laboratorio: document.getElementById('form-laboratorio').value,
            precio: parseFloat(document.getElementById('form-precio').value) || 0,
            stock: parseInt(document.getElementById('form-stock').value) || 0,
            fechaVencimiento: document.getElementById('form-vencimiento').value,
            descuento: parseInt(document.getElementById('form-descuento').value) || 0,
            imagen: document.getElementById('form-imagen').value,
            descripcion: document.getElementById('form-descripcion').value
        };
    } else if (recursoActual === 'empleado') {
        payload = {
            nombre: document.getElementById('form-nombre').value.trim(),
            correo: document.getElementById('form-correo').value.toLowerCase().trim(),
            cargo: document.getElementById('form-cargo').value.trim(),
            rol: document.getElementById('form-rol').value
        };
    }

    try {
        if (idEdicion) {
            if (recursoActual !== 'empleado') payload.id = idEdicion;
            if (recursoActual === 'producto') await actualizarProducto(idEdicion, payload);
            if (recursoActual === 'categoria') await actualizarCategoria(idEdicion, payload);
            if (recursoActual === 'laboratorio') await actualizarLaboratorio(idEdicion, payload);
            if (recursoActual === 'promocion') await actualizarPromocion(idEdicion, payload);
            if (recursoActual === 'empleado') await actualizarEmpleado(idEdicion, payload);
            alert("Registro actualizado con éxito");
        } else {
            if (recursoActual === 'empleado') {
                const password = document.getElementById('form-password').value;
                if (!payload.nombre || !payload.correo || !password) {
                    alert("Completa el nombre, el correo y la contraseña.");
                    return;
                }
                if (password.length < 6) {
                    alert("La contraseña debe tener al menos 6 caracteres.");
                    return;
                }
                await registrarUsuarioAuth(payload.correo, password);
                await crearEmpleado(payload);
            }
            if (recursoActual === 'producto') await crearProducto(payload);
            if (recursoActual === 'categoria') await crearCategoria(payload);
            if (recursoActual === 'laboratorio') await crearLaboratorio(payload);
            if (recursoActual === 'promocion') await crearPromocion(payload);
            alert("Registro creado con éxito");
        }
        
        document.getElementById('modalAdmin').hidden = true;
        
        if (recursoActual === 'producto') await cargarTablaProductos();
        if (recursoActual === 'categoria') await cargarTablaCategorias();
        if (recursoActual === 'laboratorio') await cargarTablaLaboratorios();
        if (recursoActual === 'promocion') await cargarTablaPromociones();
        if (recursoActual === 'empleado') await cargarTablaEmpleados();

    } catch (error) {
        if (error.code === 'auth/email-already-in-use') {
            alert("Ese correo ya está registrado en Firebase Authentication.");
        } else if (error.code === 'auth/invalid-email') {
            alert("El formato del correo electrónico no es válido.");
        } else if (error.code === 'auth/weak-password') {
            alert("La contraseña es muy débil (usa mínimo 6 caracteres).");
        } else {
            alert("Ocurrió un error al guardar.");
        }
        console.error(error);
    }
});

// ==========================================
// REGISTRO DEL SERVICE WORKER (INSTALADOR PWA)
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/service-worker.js');
      console.log('Service Worker registrado con éxito.');
    } catch (error) {
      console.error('Error al registrar el Service Worker:', error);
    }
  });
}
