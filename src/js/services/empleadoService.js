import { db } from '../firebase.js';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query, where } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const coleccion = collection(db, "usuarios");

// Lista solo al personal interno (admin y empleado), excluyendo clientes
export async function listarEmpleados() {
    const snapshot = await getDocs(coleccion);
    return snapshot.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(u => u.rol === 'admin' || u.rol === 'empleado');
}

// Busca un usuario por correo para saber su rol al hacer login
export async function obtenerUsuarioPorCorreo(correo) {
    const q = query(coleccion, where("correo", "==", correo.toLowerCase().trim()));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const documento = snapshot.docs[0];
    return { id: documento.id, ...documento.data() };
}

export async function crearEmpleado(usuario) {
    return await addDoc(coleccion, usuario);
}

export async function actualizarEmpleado(id, usuario) {
    const ref = doc(db, "usuarios", id);
    return await updateDoc(ref, usuario);
}

export async function eliminarEmpleado(id) {
    const ref = doc(db, "usuarios", id);
    return await deleteDoc(ref);
}
