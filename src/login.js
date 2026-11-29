import { auth } from './js/firebase.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { obtenerUsuarioPorCorreo, crearEmpleado } from './js/services/empleadoService.js';

const vistaLogin = document.getElementById('vistaLogin');
const vistaRegistro = document.getElementById('vistaRegistro');
const loginError = document.getElementById('loginError');

// Alternar entre Iniciar Sesión y Registro
document.getElementById('irARegistro').addEventListener('click', (e) => {
  e.preventDefault();
  loginError.style.display = 'none';
  vistaLogin.style.display = 'none';
  vistaRegistro.style.display = 'block';
});

document.getElementById('irALogin').addEventListener('click', (e) => {
  e.preventDefault();
  loginError.style.display = 'none';
  vistaRegistro.style.display = 'none';
  vistaLogin.style.display = 'block';
});

// ==========================================
// 1. INICIO DE SESIÓN (TODOS LOS ROLES)
// ==========================================
const formLogin = document.getElementById('formLogin');
const btnIngresar = document.getElementById('btnIngresar');

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.style.display = 'none';
  btnIngresar.disabled = true;
  btnIngresar.textContent = 'Verificando...';

  const correo = document.getElementById('correo').value.trim().toLowerCase();
  const password = document.getElementById('password').value;

  try {
    await signInWithEmailAndPassword(auth, correo, password);
    const usuarioDB = await obtenerUsuarioPorCorreo(correo);

    if (!usuarioDB) {
      throw new Error('NO_ENCONTRADO_DB');
    }

    sessionStorage.setItem('usuarioFarmacia', JSON.stringify({
      id: usuarioDB.id,
      nombre: usuarioDB.nombre,
      correo: usuarioDB.correo,
      rol: usuarioDB.rol,
      cargo: usuarioDB.cargo || ''
    }));

    if (usuarioDB.rol === 'admin' || usuarioDB.rol === 'empleado') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'index.html';
    }
  } catch (error) {
    console.error(error);
    loginError.style.display = 'block';
    if (error.message === 'NO_ENCONTRADO_DB') {
      loginError.textContent = 'Tu cuenta existe en Auth, pero falta registrarla en la colección "usuarios" de Firestore.';
    } else {
      loginError.textContent = 'Correo o contraseña incorrectos.';
    }
    btnIngresar.disabled = false;
    btnIngresar.textContent = 'Ingresar';
  }
});

// ==========================================
// 2. REGISTRO DE NUEVO CLIENTE
// ==========================================
const formRegistro = document.getElementById('formRegistro');
const btnRegistrar = document.getElementById('btnRegistrar');

formRegistro.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.style.display = 'none';
  btnRegistrar.disabled = true;
  btnRegistrar.textContent = 'Creando cuenta...';

  const nombre = document.getElementById('regNombre').value.trim();
  const correo = document.getElementById('regCorreo').value.trim().toLowerCase();
  const password = document.getElementById('regPassword').value;

  try {
    // 1. Crear credenciales en Firebase Authentication
    await createUserWithEmailAndPassword(auth, correo, password);

    // 2. Registrar perfil con rol "cliente" en Firestore
    const nuevoCliente = {
      nombre,
      correo,
      cargo: 'Cliente',
      rol: 'cliente'
    };
    const docRef = await crearEmpleado(nuevoCliente);

    // 3. Guardar sesión activa y entrar al catálogo
    sessionStorage.setItem('usuarioFarmacia', JSON.stringify({
      id: docRef.id,
      ...nuevoCliente
    }));

    window.location.href = 'index.html';
  } catch (error) {
    console.error(error);
    loginError.style.display = 'block';
    if (error.code === 'auth/email-already-in-use') {
      loginError.textContent = 'Ese correo ya está registrado. Inicia sesión con tu contraseña.';
    } else if (error.code === 'auth/weak-password') {
      loginError.textContent = 'La contraseña debe tener al menos 6 caracteres.';
    } else if (error.code === 'auth/invalid-email') {
      loginError.textContent = 'Ingresa un correo electrónico válido.';
    } else {
      loginError.textContent = 'No se pudo completar el registro. Inténtalo nuevamente.';
    }
    btnRegistrar.disabled = false;
    btnRegistrar.textContent = 'Registrarme';
  }
});
