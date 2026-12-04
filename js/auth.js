import { supabase } from './supabase.js';

const CLAVE_ULTIMA_ACTIVIDAD = 'camila_admin_ultima_actividad_v1';
const TIEMPO_INACTIVIDAD_MS = 20 * 60 * 1000; // 20 minutos

let temporizadorInactividad = null;
let vigilanteIniciado = false;

function registrarActividad() {
  try {
    sessionStorage.setItem(CLAVE_ULTIMA_ACTIVIDAD, String(Date.now()));
  } catch (_) {}
}

function leerUltimaActividad() {
  try {
    const raw = sessionStorage.getItem(CLAVE_ULTIMA_ACTIVIDAD);
    const ts = Number(raw);
    return Number.isFinite(ts) && ts > 0 ? ts : null;
  } catch (_) {
    return null;
  }
}

function limpiarMarcaActividad() {
  try {
    sessionStorage.removeItem(CLAVE_ULTIMA_ACTIVIDAD);
  } catch (_) {}
}

function reiniciarTemporizadorInactividad() {
  registrarActividad();

  if (temporizadorInactividad) {
    clearTimeout(temporizadorInactividad);
  }

  temporizadorInactividad = setTimeout(async () => {
    await logout();
  }, TIEMPO_INACTIVIDAD_MS);
}

export function iniciarVigilanciaInactividad() {
  const ultima = leerUltimaActividad();
  if (ultima && Date.now() - ultima >= TIEMPO_INACTIVIDAD_MS) {
    logout();
    return;
  }

  reiniciarTemporizadorInactividad();

  if (vigilanteIniciado) return;
  vigilanteIniciado = true;

  const eventos = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
  eventos.forEach((evt) => {
    window.addEventListener(evt, reiniciarTemporizadorInactividad, { passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const tsActual = leerUltimaActividad();
      if (tsActual && Date.now() - tsActual >= TIEMPO_INACTIVIDAD_MS) {
        logout();
      } else {
        reiniciarTemporizadorInactividad();
      }
    }
  });
}

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  registrarActividad();
  return data;
}

export async function cerrarSesionSilenciosa() {
  if (temporizadorInactividad) {
    clearTimeout(temporizadorInactividad);
    temporizadorInactividad = null;
  }
  limpiarMarcaActividad();
  try {
    await supabase.auth.signOut();
  } catch (_) {}
}

export async function logout() {
  await cerrarSesionSilenciosa();
  window.location.href = '/login.html';
}

export async function requerirSesionActiva() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    limpiarMarcaActividad();
    window.location.href = '/login.html';
    return null;
  }

  const ultima = leerUltimaActividad();
  if (ultima && Date.now() - ultima >= TIEMPO_INACTIVIDAD_MS) {
    await logout();
    return null;
  }

  const { data: perfil, error } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (error || !perfil || !perfil.activo) {
    await logout();
    return null;
  }

  iniciarVigilanciaInactividad();
  return perfil;
}