import { auth } from './js/firebase.js';
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { obtenerUsuarioPorCorreo } from './js/services/empleadoService.js';

const formLogin = document.getElementById('formLogin');
const loginError = document.getElementById('loginError');
const btnIngresar = document.getElementById('btnIngresar');

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.style.display = 'none';
  btnIngresar.disabled = true;
  btnIngresar.textContent = 'Verificando...';

  const correo = document.getElementById('correo').value.trim();
  const password = document.getElementById('password').value;

  try {
    // 1. Validar credenciales en Firebase Authentication
    await signInWithEmailAndPassword(auth, correo, password);

    // 2. Consultar datos y rol en la colección "usuarios" de Firestore
    const usuarioDB = await obtenerUsuarioPorCorreo(correo);

    if (!usuarioDB) {
      throw new Error('NO_ENCONTRADO_DB');
    }

    // 3. Guardar datos de sesión para usarlos en index.html o admin.html
    sessionStorage.setItem('usuarioFarmacia', JSON.stringify({
      id: usuarioDB.id,
      nombre: usuarioDB.nombre,
      correo: usuarioDB.correo,
      rol: usuarioDB.rol,
      cargo: usuarioDB.cargo || ''
    }));

    // 4. Redirigir según el rol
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
