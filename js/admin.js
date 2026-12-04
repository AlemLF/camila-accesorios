import { supabase } from './supabase.js';
import { requerirSesionActiva, logout } from './auth.js';

const BUCKET_MEDIA = 'camila-media';
const PLACEHOLDER_PREVIEW = 'https://via.placeholder.com/400x400/fdf2f7/7a1252?text=Vista+previa';
const STORAGE_COTIZACIONES = 'camila_admin_cotizaciones_v1';

let perfilActual = null;
let categoriasCache = [];
let productosCache = [];
let usuariosCache = [];
let cotizacionesCache = [];
let toastAdminTimer = null;
let edicionRapidaActiva = false;
let monedaSimboloCache = 'S/';
let nombreMarcaCache = 'Camila Accesorios';
let lemaMarcaCache = '';
let whatsappMarcaCache = '';
let logoUrlCache = '';
let previewObjectUrl = null;
const itemsCotizacionSeleccionados = new Map();
let detalleEditadoManualmente = false;
let montoEditadoManualmente = false;

function normalizarEstadoProducto(estadoRaw = '') {
  const limpio = String(estadoRaw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_')
    .trim();

  if (limpio === 'agotado') return 'agotado';
  if (limpio === 'a_pedido' || limpio === 'apedido' || limpio === 'pedido') return 'a_pedido';
  return 'disponible';
}

function obtenerInfoEstadoProducto(estadoRaw = '') {
  const normalizado = normalizarEstadoProducto(estadoRaw);
  if (normalizado === 'agotado') {
    return {
      valor: 'agotado',
      etiqueta: 'Agotado',
      clase: 'is-agotado',
      siguiente: 'disponible'
    };
  }
  if (normalizado === 'a_pedido') {
    return {
      valor: 'a_pedido',
      etiqueta: 'A Pedido',
      clase: 'is-a-pedido',
      siguiente: 'agotado'
    };
  }
  return {
    valor: 'disponible',
    etiqueta: 'Disponible',
    clase: 'is-disponible',
    siguiente: 'a_pedido'
  };
}

function convertirDetalleATextarea() {
  const actual = document.getElementById('cot-detalle');
  if (!actual || actual.tagName === 'TEXTAREA') return actual;

  const textarea = document.createElement('textarea');
  textarea.id = actual.id;
  textarea.name = actual.name || actual.id;
  textarea.className = actual.className;
  textarea.placeholder = actual.placeholder || '';
  textarea.rows = 3;
  textarea.value = actual.value || '';
  if (actual.required) textarea.required = true;
  if (actual.getAttribute('aria-label')) {
    textarea.setAttribute('aria-label', actual.getAttribute('aria-label'));
  }

  actual.replaceWith(textarea);
  return textarea;
}

document.addEventListener('DOMContentLoaded', async () => {
  convertirDetalleATextarea();

  registrarEventosPestanas();
  registrarEventosBuscador();
  registrarEventoEdicionRapida();
  registrarEventosVistaPrevia();
  registrarEventosCotizaciones();

  renderTablaCotizaciones();

  perfilActual = await requerirSesionActiva();
  if (!perfilActual) return;

  const infoUsuario = document.getElementById('info-usuario-activo');
  if (infoUsuario) {
    infoUsuario.textContent = `${perfilActual.nombre} (${perfilActual.email}) · Rol: ${perfilActual.rol}`;
  }

  const tabUsuarios = document.getElementById('tab-usuarios');
  if (tabUsuarios && perfilActual.rol !== 'admin') {
    tabUsuarios.style.display = 'none';
  }

  document.getElementById('btn-logout')?.addEventListener('click', logout);

  registrarEventosFormularios();
  await cargarTodo();
  actualizarVistaPreviaProducto();
});

// ==========================================
// VISTA PREVIA EN VIVO DE LA TARJETA
// ==========================================
function liberarPreviewArchivo() {
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
}

function actualizarVistaPreviaProducto() {
  const imgEl = document.getElementById('preview-prod-img');
  const badgeEl = document.getElementById('preview-badge-novedad');
  const catEl = document.getElementById('preview-prod-cat');
  const nombreEl = document.getElementById('preview-prod-nombre');
  const precioEl = document.getElementById('preview-prod-precio');
  const colorEl = document.getElementById('preview-prod-color');
  const estadoPillEl = document.getElementById('preview-estado-pill');
  const cardEl = document.querySelector('.preview-product-card');

  if (!imgEl || !nombreEl || !precioEl) return;

  const nombreVal = (document.getElementById('prod-nombre')?.value || '').trim();
  const catSelect = document.getElementById('prod-categoria');
  const catTexto = catSelect && catSelect.value
    ? catSelect.options[catSelect.selectedIndex]?.text || 'Accesorios'
    : 'Sin categoría';

  const precioNum = Number(document.getElementById('prod-precio')?.value || 0);
  const esDesde = Boolean(document.getElementById('prod-es-desde')?.checked);
  const esNovedad = Boolean(document.getElementById('prod-destacado')?.checked);
  const estadoInfo = obtenerInfoEstadoProducto(document.getElementById('prod-estado')?.value);
  const colorVal = (document.getElementById('prod-color')?.value || '').trim();
  const presentacionVal = (document.getElementById('prod-presentacion')?.value || '').trim();

  const archivo = document.getElementById('prod-archivo')?.files?.[0];
  const urlDirecta = (document.getElementById('prod-imagen-url')?.value || '').trim();

  if (archivo) {
    liberarPreviewArchivo();
    previewObjectUrl = URL.createObjectURL(archivo);
    imgEl.src = previewObjectUrl;
  } else if (urlDirecta) {
    liberarPreviewArchivo();
    imgEl.src = urlDirecta;
  } else {
    liberarPreviewArchivo();
    imgEl.src = PLACEHOLDER_PREVIEW;
  }

  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = PLACEHOLDER_PREVIEW;
  };

  const nombreMostrar = nombreVal || 'Nombre del accesorio';
  nombreEl.textContent = nombreMostrar;
  imgEl.alt = nombreMostrar;

  if (catEl) catEl.textContent = catTexto;
  if (badgeEl) badgeEl.hidden = !esNovedad;

  const precioFmt = `${monedaSimboloCache} ${Number.isNaN(precioNum) ? '0.00' : precioNum.toFixed(2)}`;
  const prefijoDesde = esDesde ? 'Desde ' : '';
  const sufijoPres = presentacionVal ? ` x ${presentacionVal}` : '';
  precioEl.textContent = `${prefijoDesde}${precioFmt}${sufijoPres}`;

  if (colorEl) {
    colorEl.textContent = colorVal ? `Color: ${colorVal}` : '';
    colorEl.hidden = !colorVal;
  }

  const esAgotado = estadoInfo.valor === 'agotado';
  const esAPedido = estadoInfo.valor === 'a_pedido';
  const esDisponible = estadoInfo.valor === 'disponible';

  if (estadoPillEl) {
    estadoPillEl.textContent = estadoInfo.etiqueta;
    estadoPillEl.classList.toggle('is-agotado', esAgotado);
    estadoPillEl.classList.toggle('is-a-pedido', esAPedido);
    estadoPillEl.classList.toggle('is-disponible', esDisponible);
  }

  if (cardEl) {
    cardEl.classList.toggle('is-agotado', esAgotado);
    cardEl.classList.toggle('is-a-pedido', esAPedido);
    cardEl.classList.toggle('is-disponible', esDisponible);
  }
}

function registrarEventosVistaPrevia() {
  const camposTexto = [
    'prod-nombre',
    'prod-precio',
    'prod-orden',
    'prod-color',
    'prod-presentacion',
    'prod-descripcion',
    'prod-imagen-url'
  ];

  camposTexto.forEach((id) => {
    const el = document.getElementById(id);
    el?.addEventListener('input', actualizarVistaPreviaProducto);
    el?.addEventListener('change', actualizarVistaPreviaProducto);
  });

  ['prod-categoria', 'prod-estado', 'prod-es-desde', 'prod-destacado', 'prod-archivo'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', actualizarVistaPreviaProducto);
  });
}

// ==========================================
// HISTORIAL / REGISTRO RÁPIDO DE COTIZACIONES (SUPABASE)
// ==========================================
function normalizarCotizacionBD(row) {
  return {
    id: row.id,
    fecha: row.fecha || row.creado_en || new Date().toISOString(),
    cliente: row.cliente || 'Cliente WhatsApp',
    detalle: row.detalle || '',
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total ?? 0),
    estado: row.estado || 'cotizado'
  };
}

async function migrarCotizacionesLocalesASupabase() {
  let locales = [];
  try {
    const raw = localStorage.getItem(STORAGE_COTIZACIONES);
    const parsed = raw ? JSON.parse(raw) : [];
    locales = Array.isArray(parsed) ? parsed : [];
  } catch {
    locales = [];
  }

  if (!locales.length) return false;

  const registros = locales
    .filter((it) => String(it?.detalle || '').trim())
    .slice()
    .reverse()
    .map((it) => ({
      fecha: it.fecha || new Date().toISOString(),
      cliente: String(it.cliente || 'Cliente WhatsApp').trim() || 'Cliente WhatsApp',
      detalle: String(it.detalle || '').trim(),
      items: Array.isArray(it.items) ? it.items : [],
      total: Number.isNaN(Number(it.total)) ? 0 : Number(it.total),
      estado: ['cotizado', 'confirmado', 'cancelado'].includes(it.estado) ? it.estado : 'cotizado',
      creado_por: perfilActual?.id || null
    }));

  if (!registros.length) {
    localStorage.removeItem(STORAGE_COTIZACIONES);
    return false;
  }

  const { error } = await supabase.from('cotizaciones').insert(registros);
  if (error) {
    console.error('No se pudieron migrar cotizaciones locales a Supabase:', error);
    return false;
  }

  localStorage.removeItem(STORAGE_COTIZACIONES);
  return true;
}

async function cargarCotizaciones() {
  const { data, error } = await supabase
    .from('cotizaciones')
    .select('*')
    .order('fecha', { ascending: false })
    .order('id', { ascending: false });

  if (error) {
    console.error('Error cargando cotizaciones desde Supabase:', error);
    mostrarToastAdmin('Error al cargar cotizaciones: ' + error.message, true);
    renderTablaCotizaciones();
    return;
  }

  if (!data || data.length === 0) {
    const migro = await migrarCotizacionesLocalesASupabase();
    if (migro) {
      await cargarCotizaciones();
      return;
    }
  }

  cotizacionesCache = (data || []).map(normalizarCotizacionBD);
  renderTablaCotizaciones();
}

function formatearNombreAccesorio(nombre = '') {
  const limpio = String(nombre || '').trim().replace(/\s+/g, ' ');
  if (!limpio) return '';
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
}

function formatearUnidadAccesorio(presentacion = '') {
  const limpio = String(presentacion || '').trim().replace(/\s+/g, ' ');
  return limpio ? limpio.toLowerCase() : 'unidad';
}

function normalizarNombreSinParentesis(nombre = '') {
  return obtenerTextoBusqueda(String(nombre || '').replace(/\s*\([^)]*\)\s*/g, ' '));
}

function buscarProductoPorNombre(nombre = '') {
  const claveCompleta = obtenerTextoBusqueda(nombre);
  const claveBase = normalizarNombreSinParentesis(nombre);
  if (!claveCompleta && !claveBase) return null;

  return (
    productosCache.find((p) => obtenerTextoBusqueda(p.nombre) === claveCompleta) ||
    productosCache.find((p) => normalizarNombreSinParentesis(p.nombre) === claveBase) ||
    productosCache.find((p) => {
      const prodBase = normalizarNombreSinParentesis(p.nombre);
      return prodBase && claveBase && (prodBase.includes(claveBase) || claveBase.includes(prodBase));
    }) ||
    null
  );
}

function esMontoValidoTexto(valor = '') {
  const limpio = String(valor || '').trim();
  if (!limpio) return false;
  const sinSimbolo = limpio.replace(/^(S\/|\$|€|PEN|USD)\s*/i, '').trim();
  return /^\d+(?:[.,]\d+)?$/.test(sinSimbolo);
}

function parsearNumeroMonto(valor = '') {
  if (typeof valor === 'number') return Number.isNaN(valor) ? null : valor;
  const limpio = String(valor || '').trim();
  if (!limpio || !esMontoValidoTexto(limpio)) return null;
  const sinSimbolo = limpio.replace(/^(S\/|\$|€|PEN|USD)\s*/i, '').replace(',', '.').trim();
  const num = Number(sinSimbolo);
  return Number.isNaN(num) ? null : num;
}

function formatearMontoTexto(valor = '') {
  const limpio = String(valor || '').trim();
  if (/^(S\/|\$|€|PEN|USD)/i.test(limpio)) {
    const num = Number(limpio.replace(/^(S\/|\$|€|PEN|USD)\s*/i, '').replace(',', '.'));
    const prefijo = limpio.match(/^(S\/|\$|€|PEN|USD)/i)?.[1] || monedaSimboloCache;
    return Number.isNaN(num) ? limpio : `${prefijo} ${num.toFixed(2)}`;
  }
  const num = Number(limpio.replace(',', '.'));
  return Number.isNaN(num) ? limpio : `${monedaSimboloCache} ${num.toFixed(2)}`;
}

function obtenerSeleccionDetallada() {
  const lista = [];
  let sumaTotal = 0;

  itemsCotizacionSeleccionados.forEach((cantidad, prodId) => {
    const prod = productosCache.find((p) => Number(p.id) === Number(prodId));
    if (!prod) return;
    const cantNum = Math.max(1, Number(cantidad) || 1);
    const precioUnit = Number(prod.precio || 0);
    const subtotal = cantNum * precioUnit;
    sumaTotal += subtotal;
    lista.push({
      id: prodId,
      nombre: formatearNombreAccesorio(prod.nombre),
      unidad: formatearUnidadAccesorio(prod.presentacion),
      cantidad: cantNum,
      precioUnit,
      subtotal
    });
  });

  return { lista, sumaTotal };
}

function sincronizarDetalleYTotalDesdeSeleccion({ forzar = false } = {}) {
  const detalleInput = convertirDetalleATextarea();
  const totalInput = document.getElementById('cot-total');
  const resumenEl = document.getElementById('cot-seleccion-resumen');

  const { lista, sumaTotal } = obtenerSeleccionDetallada();

  if (resumenEl) {
    const totalItems = lista.length;
    resumenEl.textContent = `${totalItems} ${totalItems === 1 ? 'accesorio seleccionado' : 'accesorios seleccionados'}`;
  }

  if (lista.length > 0) {
    if (detalleInput && (forzar || !detalleEditadoManualmente)) {
      detalleInput.value = lista
        .map((it) => `${it.nombre} (${it.cantidad} x ${it.unidad}) · ${monedaSimboloCache} ${it.subtotal.toFixed(2)}`)
        .join('\n');
    }
    if (totalInput && (forzar || !montoEditadoManualmente)) {
      totalInput.value = sumaTotal.toFixed(2);
    }
  } else if (forzar) {
    if (detalleInput) detalleInput.value = '';
    if (totalInput) totalInput.value = '';
    detalleEditadoManualmente = false;
    montoEditadoManualmente = false;
  }
}

function renderListaAccesoriosCotizacion() {
  const contenedor = document.getElementById('cot-lista-accesorios');
  if (!contenedor) return;

  const termino = obtenerTextoBusqueda(document.getElementById('cot-buscar-accesorio')?.value || '');

  const filtrados = productosCache.filter((p) => {
    if (!termino) return true;
    const catNombre = p.categorias?.nombre || p.categoria || '';
    const texto = obtenerTextoBusqueda(`${p.nombre} ${p.presentacion || ''} ${catNombre}`);
    return texto.includes(termino);
  });

  if (!filtrados.length) {
    contenedor.innerHTML = '<p class="cot-picker-empty">No se encontraron accesorios con ese texto.</p>';
    return;
  }

  contenedor.innerHTML = filtrados.map((p) => {
    const prodId = Number(p.id);
    const estaMarcado = itemsCotizacionSeleccionados.has(prodId);
    const cantActual = estaMarcado ? itemsCotizacionSeleccionados.get(prodId) : 1;
    const nombreFmt = formatearNombreAccesorio(p.nombre);
    const precioFmt = `${monedaSimboloCache} ${Number(p.precio || 0).toFixed(2)}`;
    const unidadFmt = formatearUnidadAccesorio(p.presentacion);
    const etiquetaLinea = `${nombreFmt} - ${precioFmt} x ${unidadFmt}`;

    return `
      <div class="cot-picker-row ${estaMarcado ? 'is-selected' : ''}">
        <label class="cot-picker-check">
          <input type="checkbox" data-cot-check="${prodId}" ${estaMarcado ? 'checked' : ''} />
          <span class="cot-picker-line" title="${escapeHtml(etiquetaLinea)}">${escapeHtml(etiquetaLinea)}</span>
        </label>
        <input
          type="number"
          min="1"
          step="1"
          class="cot-picker-qty"
          data-cot-qty="${prodId}"
          value="${cantActual}"
          aria-label="Cantidad de ${escapeHtml(nombreFmt)}"
          ${estaMarcado ? '' : 'disabled'}
        />
      </div>
    `;
  }).join('');

  contenedor.querySelectorAll('[data-cot-check]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const prodId = Number(chk.dataset.cotCheck);
      const qtyInput = contenedor.querySelector(`[data-cot-qty="${prodId}"]`);

      if (chk.checked) {
        const cant = Math.max(1, Number(qtyInput?.value) || 1);
        itemsCotizacionSeleccionados.set(prodId, cant);
        if (qtyInput) {
          qtyInput.disabled = false;
          qtyInput.value = String(cant);
        }
      } else {
        itemsCotizacionSeleccionados.delete(prodId);
        if (qtyInput) {
          qtyInput.disabled = true;
          qtyInput.value = '1';
        }
      }

      detalleEditadoManualmente = false;
      montoEditadoManualmente = false;
      renderListaAccesoriosCotizacion();
      sincronizarDetalleYTotalDesdeSeleccion();
    });
  });

  contenedor.querySelectorAll('[data-cot-qty]').forEach((qtyInput) => {
    qtyInput.addEventListener('input', () => {
      const prodId = Number(qtyInput.dataset.cotQty);
      if (!itemsCotizacionSeleccionados.has(prodId)) return;
      const cant = Math.max(1, Number(qtyInput.value) || 1);
      itemsCotizacionSeleccionados.set(prodId, cant);
      detalleEditadoManualmente = false;
      montoEditadoManualmente = false;
      sincronizarDetalleYTotalDesdeSeleccion();
    });
  });
}

function formatearFechaCorta(isoStr) {
  const fecha = isoStr ? new Date(isoStr) : new Date();
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatearFechaCompleta(isoStr) {
  const fecha = isoStr ? new Date(isoStr) : new Date();
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function construirLineasDetalle(item) {
  const totalCotizacion = Number(item.total);
  const tieneTotalValido = !Number.isNaN(totalCotizacion) && totalCotizacion > 0;

  if (Array.isArray(item.items) && item.items.length > 0) {
    return item.items.map((it) => {
      const cant = Number(it.cantidad || 1);
      const prodMatch = productosCache.find((p) => Number(p.id) === Number(it.id)) || buscarProductoPorNombre(it.nombre);
      const unidad = formatearUnidadAccesorio(it.unidad || prodMatch?.presentacion || 'unidad');
      const nombre = formatearNombreAccesorio(it.nombre || prodMatch?.nombre || 'Accesorio');
      const sub = Number(it.subtotal ?? (cant * Number(it.precioUnit ?? prodMatch?.precio ?? 0)));
      return {
        accesorio: nombre,
        cantidadUnidad: `${cant} x ${unidad}`,
        montoItem: `${monedaSimboloCache} ${sub.toFixed(2)}`
      };
    });
  }

  const rawDetalle = String(item.detalle || '').trim();
  const partes = rawDetalle
    .split(/\s*\r?\n\s*|\s*\|\s*|\s*,\s*(?=\d+\s*x\s+|[^,|]+\s*\(\d+\s*x\s+)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (!partes.length) {
    return [{
      accesorio: rawDetalle || '—',
      cantidadUnidad: '—',
      montoItem: `${monedaSimboloCache} ${(tieneTotalValido ? totalCotizacion : 0).toFixed(2)}`
    }];
  }

  const lineas = partes.map((parte) => {
    const matchFormatoNuevo = parte.match(/^(.+?)\s*\((\d+(?:[.,]\d+)?)\s*x\s*([^)]+)\)(?:\s*[·-]\s*(.+))?$/i);
    if (matchFormatoNuevo) {
      const accesorio = formatearNombreAccesorio(matchFormatoNuevo[1]);
      const cant = Number(matchFormatoNuevo[2].replace(',', '.'));
      const unidad = formatearUnidadAccesorio(matchFormatoNuevo[3]);
      const candidatoMonto = (matchFormatoNuevo[4] || '').trim();
      const prodMatch = buscarProductoPorNombre(accesorio);

      let montoNum = null;
      let montoItem = '—';
      if (candidatoMonto && esMontoValidoTexto(candidatoMonto)) {
        montoNum = parsearNumeroMonto(candidatoMonto);
        montoItem = formatearMontoTexto(candidatoMonto);
      } else if (prodMatch && !Number.isNaN(cant)) {
        montoNum = cant * Number(prodMatch.precio || 0);
        montoItem = `${monedaSimboloCache} ${montoNum.toFixed(2)}`;
      }

      return {
        accesorio,
        cantidadUnidad: `${cant} x ${unidad}`,
        montoItem,
        montoNum
      };
    }

    const matchParen = parte.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
    const cuerpoSinParen = matchParen ? matchParen[1].trim() : parte;
    const textoParen = matchParen ? matchParen[2].trim() : '';

    const matchCantProd = cuerpoSinParen.match(/^(\d+(?:[.,]\d+)?)\s*x\s+(.+)$/i);
    if (matchCantProd) {
      const cant = Number(matchCantProd[1].replace(',', '.'));
      const nombreBruto = matchCantProd[2].trim();
      const prodMatch = buscarProductoPorNombre(nombreBruto);
      const unidad = formatearUnidadAccesorio(prodMatch?.presentacion || 'unidad');

      let montoNum = null;
      let montoItem = '—';
      if (textoParen && esMontoValidoTexto(textoParen)) {
        montoNum = parsearNumeroMonto(textoParen);
        montoItem = formatearMontoTexto(textoParen);
      } else if (prodMatch && !Number.isNaN(cant)) {
        montoNum = cant * Number(prodMatch.precio || 0);
        montoItem = `${monedaSimboloCache} ${montoNum.toFixed(2)}`;
      }

      return {
        accesorio: formatearNombreAccesorio(nombreBruto),
        cantidadUnidad: `${cant} x ${unidad}`,
        montoItem,
        montoNum
      };
    }

    return {
      accesorio: parte,
      cantidadUnidad: '—',
      montoItem: '—',
      montoNum: null
    };
  });

  const faltantes = lineas.filter((l) => l.montoNum === null);
  if (faltantes.length > 0 && tieneTotalValido) {
    const sumaConocida = lineas.reduce(
      (acc, l) => (l.montoNum !== null ? acc + l.montoNum : acc),
      0
    );
    const restante = Math.max(0, totalCotizacion - sumaConocida);
    const porFaltante = restante / faltantes.length;

    lineas.forEach((l) => {
      if (l.montoNum === null) {
        l.montoNum = porFaltante;
        l.montoItem = `${monedaSimboloCache} ${porFaltante.toFixed(2)}`;
      }
    });
  }

  return lineas;
}

function obtenerLogoCandidato() {
  const candidates = [
    'img/logo.jpeg',
    logoUrlCache,
    document.querySelector('img.brand-logo, img.logo, .navbar-brand img, .topbar img, header img')?.src,
    'img/logo.jpg',
    'img/logo.png',
    'assets/logo.jpeg',
    'assets/logo.jpg',
    'assets/logo.png',
    'images/logo.jpeg',
    'images/logo.jpg',
    'images/logo.png',
    'logo.jpeg',
    'logo.jpg',
    'logo.png'
  ].filter(Boolean);

  return [...new Set(candidates)];
}

function intentarCargarImagen(url, usarCors) {
  return new Promise((resolve) => {
    const img = new Image();
    if (usarCors) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const w = img.naturalWidth || 200;
        const h = img.naturalHeight || 200;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function cargarImagenComoDataUrl(urls) {
  const lista = Array.isArray(urls) ? urls : [urls];
  for (const url of lista) {
    if (!url) continue;
    const conCors = await intentarCargarImagen(url, true);
    if (conCors) return conCors;

    const sinCors = await intentarCargarImagen(url, false);
    if (sinCors) return sinCors;
  }
  return null;
}

async function generarPdfCotizacionIndividual(cotizacion) {
  const jsPDFClass = window.jspdf?.jsPDF;
  if (!jsPDFClass) {
    alert('No se cargó la librería jsPDF. Verifica el script en admin.html.');
    return;
  }

  const doc = new jsPDFClass({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  doc.setFillColor(253, 242, 247);
  doc.setDrawColor(246, 200, 224);
  doc.roundedRect(margin, y, contentWidth, 30, 3, 3, 'FD');

  const logoDataUrl = await cargarImagenComoDataUrl(obtenerLogoCandidato());

  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', margin + 4, y + 4, 22, 22);
    } catch {
      doc.setFillColor(228, 24, 120);
      doc.circle(margin + 15, y + 15, 9, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('CA', margin + 15, y + 16.5, { align: 'center' });
    }
  } else {
    doc.setFillColor(228, 24, 120);
    doc.circle(margin + 15, y + 15, 9, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('CA', margin + 15, y + 16.5, { align: 'center' });
  }

  const textX = margin + 30;
  doc.setTextColor(31, 27, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(nombreMarcaCache || 'Camila Accesorios', textX, y + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(110, 102, 120);
  const subInfo = lemaMarcaCache || 'Catálogo y pedidos cotizados';
  doc.text(subInfo, textX, y + 18);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(228, 24, 120);
  doc.text('COTIZACIÓN INDIVIDUAL', pageWidth - margin - 4, y + 11, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 74, 88);
  doc.text(`Fecha: ${formatearFechaCompleta(cotizacion.fecha)}`, pageWidth - margin - 4, y + 18, { align: 'right' });

  y += 38;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(31, 27, 36);
  doc.text(`Cliente / Referencia: ${cotizacion.cliente || 'Cliente WhatsApp'}`, margin, y);

  const estadoTxt = String(cotizacion.estado || 'cotizado').toUpperCase();
  doc.text(`Estado: ${estadoTxt}`, pageWidth - margin, y, { align: 'right' });

  y += 8;

  doc.setFillColor(228, 24, 120);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Accesorio', margin + 3, y + 5.2);
  doc.text('Cantidad', margin + contentWidth * 0.58, y + 5.2);
  doc.text('Subtotal', pageWidth - margin - 3, y + 5.2, { align: 'right' });

  y += 8;

  const lineas = construirLineasDetalle(cotizacion);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  lineas.forEach((ln, idx) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }

    if (idx % 2 === 1) {
      doc.setFillColor(255, 248, 252);
      doc.rect(margin, y, contentWidth, 7.5, 'F');
    }

    doc.setTextColor(31, 27, 36);
    const nombreCorto = doc.splitTextToSize(ln.accesorio || '—', contentWidth * 0.54)[0] || '—';
    doc.text(nombreCorto, margin + 3, y + 5);

    doc.setTextColor(100, 94, 110);
    doc.text(ln.cantidadUnidad || '—', margin + contentWidth * 0.58, y + 5);

    doc.setTextColor(31, 27, 36);
    doc.setFont('helvetica', 'bold');
    doc.text(ln.montoItem || '—', pageWidth - margin - 3, y + 5, { align: 'right' });
    doc.setFont('helvetica', 'normal');

    doc.setDrawColor(242, 232, 238);
    doc.line(margin, y + 7.5, pageWidth - margin, y + 7.5);
    y += 7.5;
  });

  y += 5;

  const totalNum = Number(cotizacion.total || 0);
  doc.setFillColor(253, 242, 247);
  doc.setDrawColor(228, 24, 120);
  doc.roundedRect(pageWidth - margin - 72, y, 72, 11, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(228, 24, 120);
  doc.text(`Total: ${monedaSimboloCache} ${totalNum.toFixed(2)}`, pageWidth - margin - 4, y + 7.2, { align: 'right' });

  const nombreClienteSlug = generarSlug(cotizacion.cliente || 'cliente') || 'cliente';
  const idCorto = String(cotizacion.id || '').slice(-4) || 'item';
  doc.save(`cotizacion-${nombreClienteSlug}-${idCorto}.pdf`);
  mostrarToastAdmin(`PDF generado para ${cotizacion.cliente || 'cotización'}.`);
}

function renderTablaCotizaciones() {
  const tbody = document.getElementById('tbody-cotizaciones');
  const contador = document.getElementById('cot-contador-total');
  const filtro = obtenerTextoBusqueda(document.getElementById('cot-buscar')?.value || '');

  if (contador) {
    const total = cotizacionesCache.length;
    contador.textContent = `${total} ${total === 1 ? 'cotización' : 'cotizaciones'}`;
  }

  if (!tbody) return;

  const filtradas = cotizacionesCache.filter((item) => {
    if (!filtro) return true;
    const texto = obtenerTextoBusqueda(`${item.cliente || ''} ${item.detalle || ''} ${item.estado || ''}`);
    return texto.includes(filtro);
  });

  if (!filtradas.length) {
    tbody.innerHTML = `<tr><td colspan="6">${
      cotizacionesCache.length
        ? 'No hay cotizaciones que coincidan con el filtro.'
        : 'Aún no hay pedidos cotizados registrados.'
    }</td></tr>`;
    return;
  }

  tbody.innerHTML = filtradas.map((item) => {
    const estado = item.estado || 'cotizado';
    const lineas = construirLineasDetalle(item);
    const totalFmt = `${monedaSimboloCache} ${Number(item.total || 0).toFixed(2)}`;

    const detalleHtml = lineas.map((ln) => `
      <div class="cot-linea-item">
        <span class="cot-linea-accesorio">${escapeHtml(ln.accesorio)}</span>
        <span class="cot-linea-cant-unidad">${escapeHtml(ln.cantidadUnidad)}</span>
        <span class="cot-linea-subtotal">${escapeHtml(ln.montoItem)}</span>
      </div>
    `).join('');

    return `
      <tr>
        <td><small>${escapeHtml(formatearFechaCorta(item.fecha))}</small></td>
        <td>${escapeHtml(item.cliente || 'Cliente WhatsApp')}</td>
        <td class="cot-detalle-col">${detalleHtml}</td>
        <td class="cot-monto-total-col"><strong>${escapeHtml(totalFmt)}</strong></td>
        <td>
          <select class="cot-estado-inline" data-cot-estado="${escapeHtml(item.id)}" aria-label="Estado de cotización">
            <option value="cotizado" ${estado === 'cotizado' ? 'selected' : ''}>Cotizado</option>
            <option value="confirmado" ${estado === 'confirmado' ? 'selected' : ''}>Confirmado</option>
            <option value="cancelado" ${estado === 'cancelado' ? 'selected' : ''}>Cancelado</option>
          </select>
        </td>
        <td>
          <button type="button" class="btn btn-outline btn-sm cot-btn-pdf" data-cot-pdf="${escapeHtml(item.id)}">Generar PDF</button>
          <button type="button" class="btn btn-danger btn-sm" data-cot-del="${escapeHtml(item.id)}">Eliminar</button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-cot-pdf]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.cotPdf;
      const cot = cotizacionesCache.find((c) => String(c.id) === String(id));
      if (!cot) return;
      btn.disabled = true;
      try {
        await generarPdfCotizacionIndividual(cot);
      } finally {
        btn.disabled = false;
      }
    });
  });

  tbody.querySelectorAll('[data-cot-estado]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.dataset.cotEstado;
      const nuevoEstado = sel.value;
      const idx = cotizacionesCache.findIndex((c) => String(c.id) === String(id));
      if (idx === -1) return;

      const estadoAnterior = cotizacionesCache[idx].estado;
      cotizacionesCache[idx].estado = nuevoEstado;
      sel.disabled = true;

      const { error } = await supabase
        .from('cotizaciones')
        .update({
          estado: nuevoEstado,
          actualizado_en: new Date().toISOString()
        })
        .eq('id', id);

      sel.disabled = false;

      if (error) {
        cotizacionesCache[idx].estado = estadoAnterior;
        sel.value = estadoAnterior;
        mostrarToastAdmin('Error al actualizar estado: ' + error.message, true);
        return;
      }

      mostrarToastAdmin(`Estado actualizado a: ${nuevoEstado}`);
    });
  });

  tbody.querySelectorAll('[data-cot-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.cotDel;
      btn.disabled = true;

      const { error } = await supabase
        .from('cotizaciones')
        .delete()
        .eq('id', id);

      if (error) {
        btn.disabled = false;
        mostrarToastAdmin('Error al eliminar cotización: ' + error.message, true);
        return;
      }

      cotizacionesCache = cotizacionesCache.filter((c) => String(c.id) !== String(id));
      renderTablaCotizaciones();
      mostrarToastAdmin('Cotización eliminada.');
    });
  });

  aplicarFiltroBuscador();
}

function registrarEventosCotizaciones() {
  const buscarAccesorioInput = document.getElementById('cot-buscar-accesorio');
  const detalleInput = convertirDetalleATextarea();
  const totalInput = document.getElementById('cot-total');

  buscarAccesorioInput?.addEventListener('input', renderListaAccesoriosCotizacion);

  detalleInput?.addEventListener('input', () => {
    detalleEditadoManualmente = true;
  });

  totalInput?.addEventListener('input', () => {
    montoEditadoManualmente = true;
  });

  document.getElementById('btn-cot-limpiar-items')?.addEventListener('click', () => {
    itemsCotizacionSeleccionados.clear();
    renderListaAccesoriosCotizacion();
    sincronizarDetalleYTotalDesdeSeleccion({ forzar: true });
  });

  document.getElementById('form-cotizacion-rapida')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const campoDetalle = convertirDetalleATextarea();
    const cliente = (document.getElementById('cot-cliente')?.value || '').trim() || 'Cliente WhatsApp';
    const detalle = (campoDetalle?.value || '').trim();
    const total = Number(totalInput?.value || 0);
    const estado = document.getElementById('cot-estado')?.value || 'cotizado';

    if (!detalle || Number.isNaN(total) || total < 0) {
      alert('Completa el detalle y un monto válido.');
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    try {
      const { lista } = obtenerSeleccionDetallada();

      const payload = {
        fecha: new Date().toISOString(),
        cliente,
        detalle,
        items: lista,
        total,
        estado,
        creado_por: perfilActual?.id || null
      };

      const { data, error } = await supabase
        .from('cotizaciones')
        .insert([payload])
        .select('*')
        .single();

      if (error) throw error;

      cotizacionesCache.unshift(normalizarCotizacionBD(data));
      renderTablaCotizaciones();

      itemsCotizacionSeleccionados.clear();
      detalleEditadoManualmente = false;
      montoEditadoManualmente = false;
      e.target.reset();
      if (campoDetalle) campoDetalle.value = '';
      document.getElementById('cot-estado').value = 'cotizado';
      renderListaAccesoriosCotizacion();
      sincronizarDetalleYTotalDesdeSeleccion({ forzar: true });
      mostrarToastAdmin('Cotización registrada.');
    } catch (err) {
      alert('Error al registrar cotización: ' + err.message);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.getElementById('cot-buscar')?.addEventListener('input', renderTablaCotizaciones);

  document.getElementById('btn-cot-limpiar-todo')?.addEventListener('click', async () => {
    if (!cotizacionesCache.length) return;
    if (!confirm('¿Borrar todo el historial de pedidos cotizados?')) return;

    const btnLimpiar = document.getElementById('btn-cot-limpiar-todo');
    if (btnLimpiar) btnLimpiar.disabled = true;

    const ids = cotizacionesCache.map((c) => c.id).filter((id) => id !== undefined && id !== null);
    const { error } = await supabase
      .from('cotizaciones')
      .delete()
      .in('id', ids);

    if (btnLimpiar) btnLimpiar.disabled = false;

    if (error) {
      mostrarToastAdmin('Error al limpiar historial: ' + error.message, true);
      return;
    }

    cotizacionesCache = [];
    renderTablaCotizaciones();
    mostrarToastAdmin('Historial de cotizaciones limpiado.');
  });
}

// ==========================================
// EDICIÓN RÁPIDA Y NOTIFICACIONES
// ==========================================
function actualizarEstadoUIEdicionRapida() {
  const btn = document.getElementById('btn-toggle-edicion-rapida');
  const hint = document.getElementById('texto-estado-edicion-rapida');

  if (btn) {
    btn.classList.toggle('is-active', edicionRapidaActiva);
    btn.setAttribute('aria-pressed', String(edicionRapidaActiva));
    btn.textContent = edicionRapidaActiva ? 'Bloquear edición' : 'Edición rápida';
  }

  if (hint) {
    hint.textContent = edicionRapidaActiva
      ? 'Edición activa: Enter o clic fuera guarda precio'
      : 'Campos bloqueados';
  }
}

function registrarEventoEdicionRapida() {
  const btn = document.getElementById('btn-toggle-edicion-rapida');
  actualizarEstadoUIEdicionRapida();

  btn?.addEventListener('click', () => {
    edicionRapidaActiva = !edicionRapidaActiva;
    actualizarEstadoUIEdicionRapida();
    renderTablaProductos();
    mostrarToastAdmin(
      edicionRapidaActiva ? 'Edición rápida activada' : 'Edición rápida bloqueada'
    );
  });
}

function mostrarToastAdmin(mensaje, esError = false) {
  let toast = document.getElementById('admin-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'admin-toast';
    toast.className = 'admin-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  toast.textContent = mensaje;
  toast.classList.toggle('is-error', Boolean(esError));
  toast.classList.add('is-visible');

  if (toastAdminTimer) clearTimeout(toastAdminTimer);
  toastAdminTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2200);
}

// ==========================================
// NAVEGACIÓN POR PESTAÑAS DEL PANEL
// ==========================================
function resolverPanelPestana(targetId) {
  if (!targetId) return null;
  return (
    document.getElementById(targetId) ||
    document.querySelector(`[data-panel="${targetId}"]`) ||
    document.querySelector(`.tab-panel[data-tab="${targetId}"]`)
  );
}

function activarPestana(targetId) {
  const botones = document.querySelectorAll('.tab-btn[data-tab]');
  if (!botones.length) return;

  const paneles = Array.from(botones)
    .map((b) => resolverPanelPestana(b.dataset.tab))
    .filter(Boolean);

  botones.forEach((btn) => {
    const esActiva = btn.dataset.tab === targetId;
    btn.classList.toggle('active', esActiva);
    btn.setAttribute('aria-selected', String(esActiva));
  });

  paneles.forEach((panel) => {
    const coincide =
      panel.id === targetId ||
      panel.dataset.panel === targetId ||
      panel.dataset.tab === targetId;
    panel.classList.toggle('active', coincide);
    panel.hidden = !coincide;
  });

  actualizarPlaceholderBuscador(targetId);
  aplicarFiltroBuscador();
}

function registrarEventosPestanas() {
  const botones = document.querySelectorAll('.tab-btn[data-tab]');
  if (!botones.length) return;

  botones.forEach((btn) => {
    btn.addEventListener('click', () => {
      activarPestana(btn.dataset.tab);
    });
  });

  const inicial =
    document.querySelector('.tab-btn.active[data-tab]')?.dataset.tab ||
    botones[0].dataset.tab;
  activarPestana(inicial);
}

// ==========================================
// CUADRO DE BÚSQUEDA POR PESTAÑA ACTIVA
// ==========================================
function actualizarPlaceholderBuscador(targetId = '') {
  const input = document.getElementById('admin-buscador');
  if (!input) return;

  const placeholders = {
    'sec-productos': 'Buscar accesorios...',
    'sec-cotizaciones': 'Buscar cotizaciones...',
    'sec-categorias': 'Buscar categorías...',
    'sec-config': 'Buscar configuración...',
    'sec-usuarios': 'Buscar usuarios...'
  };

  input.placeholder = placeholders[targetId] || 'Buscar accesorios...';
}

function obtenerTextoBusqueda(termino) {
  return String(termino || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function aplicarFiltroBuscador() {
  const input = document.getElementById('admin-buscador');
  const btnLimpiar = document.getElementById('admin-limpiar-busqueda');
  if (!input) return;

  const termino = obtenerTextoBusqueda(input.value);
  if (btnLimpiar) {
    btnLimpiar.hidden = termino.length === 0;
  }

  const panelActivo =
    document.querySelector('.tab-panel.active') ||
    document.querySelector('.tab-panel:not([hidden])');

  if (!panelActivo) return;

  const filas = panelActivo.querySelectorAll(
    '#tbody-productos tr, #tbody-cotizaciones tr, #sec-categorias tbody tr, #sec-usuarios tbody tr'
  );
  filas.forEach((tr) => {
    const esFilaEstado =
      tr.children.length === 1 && tr.children[0].hasAttribute('colspan');
    if (esFilaEstado) return;

    const textoFila = obtenerTextoBusqueda(tr.textContent);
    tr.style.display = !termino || textoFila.includes(termino) ? '' : 'none';
  });
}

function registrarEventosBuscador() {
  const input = document.getElementById('admin-buscador');
  const btnLimpiar = document.getElementById('admin-limpiar-busqueda');
  if (!input) return;

  input.addEventListener('input', aplicarFiltroBuscador);

  btnLimpiar?.addEventListener('click', () => {
    input.value = '';
    aplicarFiltroBuscador();
    input.focus();
  });
}

async function cargarTodo() {
  await Promise.all([
    cargarCategorias(),
    cargarProductos(),
    cargarConfiguracion(),
    cargarCotizaciones(),
    perfilActual.rol === 'admin' ? cargarUsuarios() : Promise.resolve()
  ]);
  aplicarFiltroBuscador();
  actualizarVistaPreviaProducto();
  renderListaAccesoriosCotizacion();
  renderTablaCotizaciones();
}

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function generarSlug(texto = '') {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatearTextoCapitalizado(valor = '') {
  const limpio = String(valor || '').trim().replace(/\s+/g, ' ');
  if (!limpio) return null;
  return limpio
    .split(/(\s+|\/|-|,)/)
    .map((parte) => {
      if (/^[a-záéíóúñü]+$/i.test(parte)) {
        return parte.charAt(0).toUpperCase() + parte.slice(1).toLowerCase();
      }
      return parte;
    })
    .join('');
}

// ==========================================
// SUBIDA DE IMÁGENES A SUPABASE STORAGE
// ==========================================
export async function subirImagenMedia(file, carpeta = 'productos') {
  if (!file) return null;

  const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!tiposPermitidos.includes(file.type)) {
    throw new Error('Solo se permiten imágenes JPG, PNG, WEBP o GIF.');
  }

  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('La imagen no debe superar los 5 MB.');
  }

  const extension = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const nombreArchivo = `${carpeta}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_MEDIA)
    .upload(nombreArchivo, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(BUCKET_MEDIA).getPublicUrl(nombreArchivo);
  return data.publicUrl;
}

// ==========================================
// 1. PRODUCTOS + EDICIÓN RÁPIDA INLINE
// ==========================================
async function cargarProductos() {
  const { data, error } = await supabase
    .from('productos')
    .select('*, categorias(nombre)')
    .order('orden', { ascending: true })
    .order('id', { ascending: false });

  if (error) {
    console.error('Error cargando productos:', error);
    return;
  }

  productosCache = data || [];
  const idsValidos = new Set(productosCache.map((p) => Number(p.id)));
  Array.from(itemsCotizacionSeleccionados.keys()).forEach((id) => {
    if (!idsValidos.has(Number(id))) {
      itemsCotizacionSeleccionados.delete(id);
    }
  });

  renderTablaProductos();
  renderListaAccesoriosCotizacion();
  sincronizarDetalleYTotalDesdeSeleccion();
  renderTablaCotizaciones();
}

async function actualizarCampoRapidoProducto(id, payload, mensajeExito) {
  const { error } = await supabase
    .from('productos')
    .update(payload)
    .eq('id', id);

  if (error) {
    mostrarToastAdmin('Error al actualizar: ' + error.message, true);
    await cargarProductos();
    return false;
  }

  const idx = productosCache.findIndex((item) => item.id === id);
  if (idx !== -1) {
    productosCache[idx] = { ...productosCache[idx], ...payload };
  }

  const editandoId = Number(document.getElementById('prod-id')?.value || 0);
  if (editandoId === id) {
    if (payload.precio !== undefined) {
      document.getElementById('prod-precio').value = payload.precio;
    }
    if (payload.estado !== undefined) {
      document.getElementById('prod-estado').value = normalizarEstadoProducto(payload.estado);
    }
    if (payload.destacado !== undefined) {
      document.getElementById('prod-destacado').checked = Boolean(payload.destacado);
    }
    actualizarVistaPreviaProducto();
  }

  renderTablaProductos();
  renderListaAccesoriosCotizacion();
  sincronizarDetalleYTotalDesdeSeleccion();
  mostrarToastAdmin(mensajeExito);
  return true;
}

function renderTablaProductos() {
  const tbody = document.getElementById('tbody-productos');
  if (!tbody) return;

  if (!productosCache.length) {
    tbody.innerHTML = '<tr><td colspan="6">No hay productos registrados.</td></tr>';
    return;
  }

  const bloqueadoAttr = edicionRapidaActiva ? '' : 'disabled';
  const claseBloqueado = edicionRapidaActiva ? '' : 'is-locked';

  tbody.innerHTML = productosCache.map((p) => {
    const presentacionTxt = p.presentacion ? ` · ${escapeHtml(p.presentacion)}` : '';
    const catNombre = p.categorias?.nombre || p.categoria || 'Sin categoría';
    const esNovedad = Boolean(p.destacado || p.novedad || p.es_novedad);
    const estadoInfo = obtenerInfoEstadoProducto(p.estado);

    return `
      <tr>
        <td>
          ${p.imagen_url
            ? `<img src="${escapeHtml(p.imagen_url)}" alt="${escapeHtml(p.nombre)}" />`
            : '<span>—</span>'}
        </td>
        <td>
          <strong>${escapeHtml(p.nombre)}</strong>
          ${p.color ? `<br><small>Color: ${escapeHtml(p.color)}</small>` : ''}
          <div class="inline-meta-row">
            <button
              type="button"
              class="inline-pill-btn inline-pill-novedad ${esNovedad ? 'is-on' : 'is-off'} ${claseBloqueado}"
              data-toggle-novedad="${p.id}"
              ${bloqueadoAttr}
              title="${edicionRapidaActiva ? 'Cambiar estado Novedad / Destacado' : 'Activa Edición rápida para modificar'}"
            >
              ${esNovedad ? '★ Novedad' : '☆ Normal'}
            </button>
          </div>
        </td>
        <td>${escapeHtml(catNombre)}</td>
        <td>
          <div class="inline-price-wrap">
            ${p.es_desde ? '<span class="inline-price-prefix">Desde</span>' : ''}
            <input
              type="number"
              class="inline-price-input ${claseBloqueado}"
              data-inline-precio="${p.id}"
              min="0"
              step="0.50"
              value="${Number(p.precio || 0).toFixed(2)}"
              ${bloqueadoAttr}
              aria-label="Precio de ${escapeHtml(p.nombre)}"
              title="${edicionRapidaActiva ? 'Editar precio y presionar Enter' : 'Activa Edición rápida para modificar precio'}"
            />
          </div>
          ${presentacionTxt ? `<small class="inline-pres-text">${presentacionTxt}</small>` : ''}
        </td>
        <td>
          <button
            type="button"
            class="inline-pill-btn inline-pill-estado ${estadoInfo.clase} ${claseBloqueado}"
            data-toggle-estado="${p.id}"
            ${bloqueadoAttr}
            title="${edicionRapidaActiva ? 'Cambiar estado (Disponible / A Pedido / Agotado)' : 'Activa Edición rápida para modificar estado'}"
          >
            ${estadoInfo.etiqueta}
          </button>
        </td>
        <td>
          <button type="button" class="btn btn-outline btn-sm" data-edit-prod="${p.id}">Editar</button>
          <button type="button" class="btn btn-outline btn-sm" data-clone-prod="${p.id}">Clonar</button>
          <button type="button" class="btn btn-danger btn-sm" data-del-prod="${p.id}">Eliminar</button>
        </td>
      </tr>
    `;
  }).join('');

  if (edicionRapidaActiva) {
    tbody.querySelectorAll('[data-toggle-novedad]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.toggleNovedad);
        const prod = productosCache.find((item) => item.id === id);
        if (!prod) return;

        btn.disabled = true;
        const nuevoValor = !Boolean(prod.destacado || prod.novedad || prod.es_novedad);
        await actualizarCampoRapidoProducto(
          id,
          {
            destacado: nuevoValor,
            novedad: nuevoValor,
            es_novedad: nuevoValor
          },
          nuevoValor ? 'Marcado como Novedad' : 'Quitado de Novedad'
        );
      });
    });

    tbody.querySelectorAll('[data-toggle-estado]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.toggleEstado);
        const prod = productosCache.find((item) => item.id === id);
        if (!prod) return;

        btn.disabled = true;
        const actualInfo = obtenerInfoEstadoProducto(prod.estado);
        const siguienteInfo = obtenerInfoEstadoProducto(actualInfo.siguiente);

        await actualizarCampoRapidoProducto(
          id,
          { estado: siguienteInfo.valor },
          `Estado: ${siguienteInfo.etiqueta}`
        );
      });
    });

    tbody.querySelectorAll('[data-inline-precio]').forEach((input) => {
      const guardarPrecioInline = async () => {
        const id = Number(input.dataset.inlinePrecio);
        const prod = productosCache.find((item) => item.id === id);
        if (!prod) return;

        const nuevoPrecio = Number(input.value);
        if (Number.isNaN(nuevoPrecio) || nuevoPrecio < 0) {
          input.value = Number(prod.precio || 0).toFixed(2);
          return;
        }

        if (Math.abs(nuevoPrecio - Number(prod.precio || 0)) < 0.001) {
          input.value = Number(prod.precio || 0).toFixed(2);
          return;
        }

        input.disabled = true;
        await actualizarCampoRapidoProducto(
          id,
          { precio: nuevoPrecio },
          `Precio actualizado a ${nuevoPrecio.toFixed(2)}`
        );
      };

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          input.blur();
        } else if (e.key === 'Escape') {
          const id = Number(input.dataset.inlinePrecio);
          const prod = productosCache.find((item) => item.id === id);
          if (prod) input.value = Number(prod.precio || 0).toFixed(2);
          input.blur();
        }
      });

      input.addEventListener('blur', guardarPrecioInline);
    });
  }

  tbody.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => editarProducto(Number(btn.dataset.editProd)));
  });

  tbody.querySelectorAll('[data-clone-prod]').forEach((btn) => {
    btn.addEventListener('click', () => clonarProducto(Number(btn.dataset.cloneProd)));
  });

  tbody.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', () => eliminarProducto(Number(btn.dataset.delProd)));
  });

  aplicarFiltroBuscador();
}

function rellenarFormularioProducto(prod, { modoClon = false } = {}) {
  const tituloEl = document.getElementById('titulo-form-producto');
  if (tituloEl) {
    tituloEl.textContent = modoClon ? 'Clonar producto' : 'Editar producto';
  }

  document.getElementById('prod-id').value = modoClon ? '' : prod.id;

  const nombreInput = document.getElementById('prod-nombre');
  const nombreBase = prod.nombre || '';
  nombreInput.value = modoClon
    ? (nombreBase.endsWith('(copia)') ? nombreBase : `${nombreBase} (copia)`)
    : nombreBase;

  document.getElementById('prod-categoria').value = prod.categoria_id || '';
  document.getElementById('prod-precio').value = prod.precio ?? 0;
  document.getElementById('prod-estado').value = normalizarEstadoProducto(prod.estado);
  document.getElementById('prod-orden').value = prod.orden ?? 0;
  document.getElementById('prod-es-desde').checked = Boolean(prod.es_desde || prod.mostrar_desde);
  document.getElementById('prod-destacado').checked = Boolean(prod.destacado || prod.novedad || prod.es_novedad);
  document.getElementById('prod-descripcion').value = prod.descripcion || '';
  document.getElementById('prod-imagen-url').value = prod.imagen_url || '';
  document.getElementById('prod-archivo').value = '';

  const colorInput = document.getElementById('prod-color');
  if (colorInput) colorInput.value = prod.color || '';

  const presentacionInput = document.getElementById('prod-presentacion');
  if (presentacionInput) presentacionInput.value = prod.presentacion || '';

  activarPestana('sec-productos');
  actualizarVistaPreviaProducto();

  if (modoClon) {
    const formEl = document.getElementById('form-producto');
    formEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    nombreInput.focus();
    nombreInput.select();
  }
}

function editarProducto(id) {
  const prod = productosCache.find((item) => item.id === id);
  if (!prod) return;
  rellenarFormularioProducto(prod, { modoClon: false });
}

function clonarProducto(id) {
  const prod = productosCache.find((item) => item.id === id);
  if (!prod) return;
  rellenarFormularioProducto(prod, { modoClon: true });
}

function resetFormProducto() {
  const tituloEl = document.getElementById('titulo-form-producto');
  if (tituloEl) tituloEl.textContent = 'Agregar producto';
  document.getElementById('form-producto')?.reset();
  document.getElementById('prod-id').value = '';

  const colorInput = document.getElementById('prod-color');
  if (colorInput) colorInput.value = '';

  const presentacionInput = document.getElementById('prod-presentacion');
  if (presentacionInput) presentacionInput.value = '';

  actualizarVistaPreviaProducto();
}

async function eliminarProducto(id) {
  if (!confirm('¿Seguro que deseas eliminar este producto?')) return;
  const { error } = await supabase.from('productos').delete().eq('id', id);
  if (error) {
    alert('Error al eliminar producto: ' + error.message);
    return;
  }
  await cargarProductos();
}

// ==========================================
// 2. CATEGORÍAS
// ==========================================
async function cargarCategorias() {
  const { data, error } = await supabase
    .from('categorias')
    .select('*')
    .order('orden', { ascending: true })
    .order('id', { ascending: true });

  if (error) {
    console.error('Error cargando categorías:', error);
    return;
  }

  categoriasCache = data || [];
  poblarSelectCategorias();
  renderTablaCategorias();
}

function poblarSelectCategorias() {
  const select = document.getElementById('prod-categoria');
  if (!select) return;

  const valorActual = select.value;
  select.innerHTML = '<option value="">Sin categoría</option>' +
    categoriasCache.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');
  if (valorActual) select.value = valorActual;
  actualizarVistaPreviaProducto();
}

function renderTablaCategorias() {
  const tbody = document.getElementById('tbody-categorias');
  if (!tbody) return;

  if (!categoriasCache.length) {
    tbody.innerHTML = '<tr><td colspan="5">No hay categorías registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = categoriasCache.map((c) => `
    <tr>
      <td>${escapeHtml(c.nombre)}</td>
      <td><code>${escapeHtml(c.slug)}</code></td>
      <td>${c.orden}</td>
      <td>${c.activa ? 'Activa' : 'Inactiva'}</td>
      <td>
        <button type="button" class="btn btn-outline btn-sm" data-edit-cat="${c.id}">Editar</button>
        <button type="button" class="btn btn-danger btn-sm" data-del-cat="${c.id}">Eliminar</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('[data-edit-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = categoriasCache.find((item) => item.id === Number(btn.dataset.editCat));
      if (!cat) return;
      document.getElementById('cat-id').value = cat.id;
      document.getElementById('cat-nombre').value = cat.nombre;
      document.getElementById('cat-slug').value = cat.slug;
      document.getElementById('cat-orden').value = cat.orden;
      document.getElementById('cat-activa').value = String(cat.activa);
    });
  });

  tbody.querySelectorAll('[data-del-cat]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('¿Eliminar esta categoría?')) return;
      const { error } = await supabase.from('categorias').delete().eq('id', Number(btn.dataset.delCat));
      if (error) {
        alert('Error al eliminar categoría: ' + error.message);
        return;
      }
      await cargarCategorias();
    });
  });

  aplicarFiltroBuscador();
}

// ==========================================
// 3. CONFIGURACIÓN DEL SITIO
// ==========================================
async function cargarConfiguracion() {
  const { data, error } = await supabase
    .from('configuracion_sitio')
    .select('*')
    .eq('id', 1)
    .single();

  if (error || !data) return;

  monedaSimboloCache = (data.moneda_simbolo || 'S/').trim() || 'S/';
  nombreMarcaCache = (data.nombre_marca || 'Camila Accesorios').trim() || 'Camila Accesorios';
  lemaMarcaCache = (data.lema || '').trim();
  whatsappMarcaCache = (data.whatsapp_numero || '').trim();
  logoUrlCache = (data.logo_url || data.imagen_logo || '').trim();

  document.getElementById('cfg-marca').value = nombreMarcaCache;
  document.getElementById('cfg-lema').value = lemaMarcaCache;
  document.getElementById('cfg-wa').value = whatsappMarcaCache;
  document.getElementById('cfg-moneda').value = monedaSimboloCache;
  document.getElementById('cfg-mensaje-wa').value = data.mensaje_base_wa || '';
  document.getElementById('cfg-fb').value = data.url_facebook || '';
  document.getElementById('cfg-ig').value = data.url_instagram || '';
  document.getElementById('cfg-tt').value = data.url_tiktok || '';
}

// ==========================================
// 4. USUARIOS Y ROLES (SOLO ADMIN)
// ==========================================
async function cargarUsuarios() {
  const { data, error } = await supabase
    .from('perfiles')
    .select('*')
    .order('creado_en', { ascending: true });

  if (error) {
    console.error('Error cargando usuarios:', error);
    return;
  }

  usuariosCache = data || [];
  renderTablaUsuarios();
}

function renderTablaUsuarios() {
  const tbody = document.getElementById('tbody-usuarios');
  if (!tbody) return;

  tbody.innerHTML = usuariosCache.map((u) => `
    <tr>
      <td>${escapeHtml(u.nombre)}</td>
      <td>${escapeHtml(u.email)}</td>
      <td>
        <select data-rol-usuario="${u.id}">
          <option value="editor" ${u.rol === 'editor' ? 'selected' : ''}>editor</option>
          <option value="admin" ${u.rol === 'admin' ? 'selected' : ''}>admin</option>
        </select>
      </td>
      <td>
        <select data-activo-usuario="${u.id}">
          <option value="true" ${u.activo ? 'selected' : ''}>Activo</option>
          <option value="false" ${!u.activo ? 'selected' : ''}>Inactivo</option>
        </select>
      </td>
      <td>
        <button type="button" class="btn btn-primary btn-sm" data-guardar-usuario="${u.id}">Guardar</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('[data-guardar-usuario]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.guardarUsuario;
      const rol = tbody.querySelector(`[data-rol-usuario="${id}"]`).value;
      const activo = tbody.querySelector(`[data-activo-usuario="${id}"]`).value === 'true';

      const { error } = await supabase
        .from('perfiles')
        .update({ rol, activo })
        .eq('id', id);

      if (error) {
        alert('Error al actualizar usuario: ' + error.message);
        return;
      }
      alert('Usuario actualizado correctamente.');
      await cargarUsuarios();
    });
  });

  aplicarFiltroBuscador();
}

// ==========================================
// REGISTRO DE EVENTOS DE FORMULARIOS
// ==========================================
function registrarEventosFormularios() {
  const inputCatNombre = document.getElementById('cat-nombre');
  const inputCatSlug = document.getElementById('cat-slug');
  inputCatNombre?.addEventListener('input', () => {
    if (!document.getElementById('cat-id').value) {
      inputCatSlug.value = generarSlug(inputCatNombre.value);
    }
  });

  document.getElementById('form-producto')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const id = document.getElementById('prod-id').value;
      const archivo = document.getElementById('prod-archivo').files[0];
      let imagen_url = document.getElementById('prod-imagen-url').value.trim() || null;

      if (archivo) {
        imagen_url = await subirImagenMedia(archivo, 'productos');
      }

      const categoriaRaw = document.getElementById('prod-categoria').value;
      const esDesde = document.getElementById('prod-es-desde').checked;
      const destacado = document.getElementById('prod-destacado').checked;
      const colorVal = formatearTextoCapitalizado(document.getElementById('prod-color')?.value || '');
      const presentacionVal =
        formatearTextoCapitalizado(document.getElementById('prod-presentacion')?.value || '') || 'Unidad';

      const payload = {
        nombre: document.getElementById('prod-nombre').value.trim(),
        categoria_id: categoriaRaw ? Number(categoriaRaw) : null,
        precio: Number(document.getElementById('prod-precio').value || 0),
        estado: normalizarEstadoProducto(document.getElementById('prod-estado').value),
        orden: Number(document.getElementById('prod-orden').value || 0),
        es_desde: esDesde,
        mostrar_desde: esDesde,
        destacado,
        novedad: destacado,
        es_novedad: destacado,
        color: colorVal,
        presentacion: presentacionVal,
        descripcion: document.getElementById('prod-descripcion').value.trim() || null,
        imagen_url
      };

      const { error } = id
        ? await supabase.from('productos').update(payload).eq('id', Number(id))
        : await supabase.from('productos').insert([payload]);

      if (error) throw error;

      resetFormProducto();
      await cargarProductos();
      mostrarToastAdmin('Producto guardado correctamente.');
    } catch (err) {
      alert('Error al guardar producto: ' + err.message);
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.getElementById('btn-cancelar-prod')?.addEventListener('click', resetFormProducto);

  document.getElementById('form-categoria')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('cat-id').value;
    const nombre = document.getElementById('cat-nombre').value.trim();
    const slug = generarSlug(document.getElementById('cat-slug').value.trim() || nombre);
    const payload = {
      nombre,
      slug,
      orden: Number(document.getElementById('cat-orden').value || 0),
      activa: document.getElementById('cat-activa').value === 'true'
    };

    const { error } = id
      ? await supabase.from('categorias').update(payload).eq('id', Number(id))
      : await supabase.from('categorias').insert([payload]);

    if (error) {
      alert('Error al guardar categoría: ' + error.message);
      return;
    }

    e.target.reset();
    document.getElementById('cat-id').value = '';
    await cargarCategorias();
    mostrarToastAdmin('Categoría guardada.');
  });

  document.getElementById('btn-cancelar-cat')?.addEventListener('click', () => {
    document.getElementById('form-categoria')?.reset();
    document.getElementById('cat-id').value = '';
  });

  document.getElementById('form-config')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const monedaNueva = (document.getElementById('cfg-moneda').value.trim() || 'S/');
    const marcaNueva = (document.getElementById('cfg-marca').value.trim() || 'Camila Accesorios');
    const lemaNuevo = (document.getElementById('cfg-lema').value.trim() || '');
    const waNuevo = (document.getElementById('cfg-wa').value.trim() || '');

    const payload = {
      nombre_marca: marcaNueva,
      lema: lemaNuevo || null,
      whatsapp_numero: waNuevo,
      moneda_simbolo: monedaNueva,
      mensaje_base_wa: document.getElementById('cfg-mensaje-wa').value.trim() || null,
      url_facebook: document.getElementById('cfg-fb').value.trim() || null,
      url_instagram: document.getElementById('cfg-ig').value.trim() || null,
      url_tiktok: document.getElementById('cfg-tt').value.trim() || null,
      actualizado_en: new Date().toISOString()
    };

    const { error } = await supabase
      .from('configuracion_sitio')
      .update(payload)
      .eq('id', 1);

    if (error) {
      alert('Error al guardar configuración: ' + error.message);
      return;
    }
    monedaSimboloCache = monedaNueva;
    nombreMarcaCache = marcaNueva;
    lemaMarcaCache = lemaNuevo;
    whatsappMarcaCache = waNuevo;
    actualizarVistaPreviaProducto();
    renderListaAccesoriosCotizacion();
    renderTablaCotizaciones();
    mostrarToastAdmin('Configuración actualizada.');
  });
}