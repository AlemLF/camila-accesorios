import { supabase } from './supabase.js';

const CLAVE_BOLSA = 'camila_accesorios_bolsa_sesion_v1';
const CLAVE_BOLSA_LEGADO = 'camila_accesorios_bolsa_v1';
const CLAVE_FAVORITOS = 'camila_accesorios_favoritos_v1';
const CLAVE_VISTOS = 'camila_accesorios_vistos_v1';
const CLAVE_PRESENTACION = 'camila_presentacion_tienda_v1';
const CLAVE_COLORES = 'camila_colores_tienda_v1';
const MAX_VISTOS = 4;
const ITEMS_POR_PAGINA = 60;


const PRESENTACION_POR_DEFECTO = {
  topbar_envio: 'Envíos a todo el Perú',
  topbar_calidad: 'Hechos a mano',
  topbar_whatsapp: 'Consultas por WhatsApp',
  hero_titulo: 'Lazos Artesanales',
  hero_subtitulo: 'Diseños únicos, coloridos y llenos de estilo para cada ocasión.',
  footer_descripcion: 'Accesorios hechos a mano con dedicación. Pedidos y consultas directas por WhatsApp.',
  catalogo_eyebrow: 'UN DETALLE PARA CADA MOMENTO',
  catalogo_titulo: 'Catálogo de Lazos y Accesorios',
  logo_url: 'img/logo.jpeg',
  banner_url: 'img/banner.jpeg'
};

const COLORES_POR_DEFECTO = {
  boton_fondo: '#fde8f2',
  boton_texto: '#e41878',
  boton_borde: '#f8c6de',
  boton_hover_fondo: '#e41878',
  boton_hover_texto: '#ffffff',
  boton_hover_border: '#e41878',
  borde_disponible: '#16a34a',
  borde_pedido: '#eab308',
  borde_agotado: '#dc2626'
};

const MAPA_COLORES_NOMBRE_A_HEX = {
  rojo: '#dc2626',
  dorado: '#d4af37',
  oro: '#eab308',
  plateado: '#94a3b8',
  plata: '#c0c0c0',
  rosado: '#f472b6',
  rosa: '#f472b6',
  'rosa fucsia': '#e41878',
  'rosa bajito': '#fde8f2',
  'rosa pastel': '#fbcfe8',
  'rosa borde': '#f8c6de',
  fucsia: '#e41878',
  magenta: '#db2777',
  celeste: '#38bdf8',
  azul: '#2563eb',
  'azul marino': '#1e3a8a',
  blanco: '#ffffff',
  negro: '#1f1b24',
  verde: '#16a34a',
  'verde menta': '#34d399',
  'verde limon': '#84cc16',
  morado: '#9333ea',
  lila: '#c084fc',
  violeta: '#8b5cf6',
  amarillo: '#eab308',
  naranja: '#f97316',
  coral: '#fb7185',
  beige: '#e7dcc8',
  marron: '#78350f',
  cafe: '#78350f',
  vino: '#881337',
  burdeos: '#881337',
  guinda: '#9f1239',
  turquesa: '#14b8a6',
  salmon: '#fa8072',
  durazno: '#fdba74',
  crema: '#fef3c7',
  gris: '#6b7280'
};

const PALETA_COLORES = [
  'Rojo', 'Dorado', 'Plateado', 'Rosado', 'Fucsia',
  'Celeste', 'Azul', 'Blanco', 'Negro', 'Verde',
  'Morado', 'Lila', 'Amarillo', 'Coral', 'Beige'
];

const state = {
  productos: [],
  categorias: [],
  subcategorias: [],
  coloresCatalogo: [],
  categoriaActiva: 'todas',
  subcategoriaActiva: 'todas',
  precioMin: 0,
  precioMax: 100,
  colorActivo: 'todos',
  busqueda: '',
  orden: 'recientes',
  soloNovedades: false,
  soloFavoritos: false,
  paginaActual: 1,
  favoritosIds: [],
  vistosIds: [],
  presentacion: { ...PRESENTACION_POR_DEFECTO },
  colores: { ...COLORES_POR_DEFECTO },
  moneda: 'S/',
  whatsapp: '51900000000',
  mensajeBaseWa: 'Hola, deseo consultar sobre sus accesorios.',
  productoSeleccionado: null,
  presentacionSeleccionadaIdx: 0,
  colorSeleccionado: ''
};

const els = {
  grid: document.getElementById('grid-productos'),
  listaCategorias: document.getElementById('lista-categorias'),
  countTodas: document.getElementById('count-todas'),
  contadorResultados: document.getElementById('contador-resultados'),
  selectSubcategoria: document.getElementById('filtro-subcategoria'),
  rangoPrecio: document.getElementById('filtro-precio-max'),
  valorPrecio: document.getElementById('valor-precio-max'),
  selectColor: document.getElementById('filtro-color'),
  btnLimpiar: document.getElementById('btn-limpiar-filtros'),
  inputBuscar: document.getElementById('buscar-producto'),
  selectOrden: document.getElementById('ordenar-productos'),
  navNovedades: document.getElementById('nav-novedades'),
  modalDetalle: document.getElementById('modal-detalle'),
  cerrarDetalle: document.getElementById('cerrar-detalle'),
  detalleImg: document.getElementById('detalle-imagen'),
  detalleCat: document.getElementById('detalle-categoria'),
  detalleTitulo: document.getElementById('detalle-titulo'),
  detallePrecio: document.getElementById('detalle-precio'),
  detalleBloquePresentaciones: document.getElementById('detalle-bloque-presentaciones'),
  detalleListaPresentaciones: document.getElementById('detalle-lista-presentaciones'),
  detalleBloqueColores: document.getElementById('detalle-bloque-colores'),
  detalleListaColores: document.getElementById('detalle-lista-colores'),
  detalleDesc: document.getElementById('detalle-descripcion'),
  detalleAgregar: document.getElementById('detalle-agregar-bolsa'),
  btnAbrirBolsa: document.getElementById('btn-abrir-bolsa'),
  cerrarBolsa: document.getElementById('cerrar-bolsa'),
  drawerBolsa: document.getElementById('drawer-bolsa'),
  itemsBolsa: document.getElementById('items-bolsa'),
  totalBolsa: document.getElementById('total-bolsa'),
  contadorBolsa: document.getElementById('contador-bolsa'),
  btnEnviarWhatsapp: document.getElementById('btn-enviar-whatsapp')
};

let toastTimer = null;
let contenedorAccionesDetalle = null;
let btnConsultarModelo = null;
let btnFavoritoModal = null;
let btnFiltroFavoritos = null;
let seccionVistosRecientes = null;
let contenedorPaginacionSuperior = null;

function asegurarEstilosSubcategorias() {
  if (document.getElementById('camila-subcategorias-css')) return;
  const style = document.createElement('style');
  style.id = 'camila-subcategorias-css';
  style.textContent = `
    .category-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .subcategory-list {
      list-style: none;
      margin: 2px 0 6px 14px;
      padding: 0 0 0 10px;
      border-left: 1.5px solid #f2d5e4;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .subcategory-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 10px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: #5a424d;
      font-size: 0.88rem;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .subcategory-btn:hover {
      background: #fff4f9;
      color: #7a1252;
    }
    .subcategory-btn.is-active {
      background: #fde8f2;
      color: #7a1252;
      border-color: #f8c6de;
      font-weight: 600;
    }
  `;
  document.head.appendChild(style);
}

function asegurarEstilosSelectoresDetalle() {
  if (document.getElementById('camila-detalle-selectores-css')) return;
  const style = document.createElement('style');
  style.id = 'camila-detalle-selectores-css';
  style.textContent = `
    .detalle-selector-bloque {
      margin: 12px 0;
      width: 100%;
    }
    .detalle-presentaciones-lista {
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 8px !important;
      width: 100% !important;
    }
    .detalle-pres-opcion {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      gap: 10px !important;
      width: 100% !important;
      padding: 8px 12px !important;
      border-radius: 10px !important;
      border: 1px solid #f2d5e4 !important;
      background: #fff9fc !important;
      cursor: pointer !important;
      user-select: none !important;
      transition: background-color 0.15s ease, border-color 0.15s ease !important;
    }
    .detalle-pres-opcion.is-selected {
      background: #fde8f2 !important;
      border-color: #e41878 !important;
    }
    .detalle-pres-opcion input[type="radio"] {
      position: absolute !important;
      opacity: 0 !important;
      pointer-events: none !important;
      width: 0 !important;
      height: 0 !important;
    }
    .detalle-pres-check {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 20px !important;
      height: 20px !important;
      min-width: 20px !important;
      border-radius: 999px !important;
      border: 1.5px solid #d9a7bf !important;
      background: #ffffff !important;
      color: transparent !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      line-height: 1 !important;
    }
    .detalle-pres-opcion.is-selected .detalle-pres-check {
      background: #e41878 !important;
      border-color: #e41878 !important;
      color: #ffffff !important;
    }
    .detalle-pres-texto {
      display: inline-flex !important;
      flex-wrap: wrap !important;
      align-items: baseline !important;
      gap: 5px !important;
      font-size: 0.95rem !important;
      line-height: 1.3 !important;
      color: #3a2730 !important;
    }
    .detalle-pres-texto strong {
      font-weight: 700 !important;
      color: #7a1252 !important;
    }
    .detalle-colores-circulos {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 10px !important;
      margin-top: 6px !important;
    }
    .detalle-color-circulo {
      width: 28px !important;
      height: 28px !important;
      border-radius: 999px !important;
      border: 2px solid rgba(0, 0, 0, 0.18) !important;
      padding: 0 !important;
      cursor: pointer !important;
      box-shadow: 0 0 0 2px #ffffff inset !important;
      transition: transform 0.15s ease, box-shadow 0.15s ease !important;
    }
    .detalle-color-circulo.is-selected {
      transform: scale(1.12) !important;
      box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #e41878 !important;
    }
  `;
  document.head.appendChild(style);
}

function resolverColorCss(valorRaw, fallback) {
  const limpio = String(valorRaw || '').trim();
  if (!limpio) return fallback;
  if (/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(limpio)) {
    return limpio;
  }
  if (/^[0-9a-f]{6}$/i.test(limpio)) {
    return `#${limpio}`;
  }
  const clave = limpio
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return MAPA_COLORES_NOMBRE_A_HEX[clave] || limpio;
}

function normalizarClaveColor(texto = '') {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function obtenerHexParaNombre(nombreColor = '') {
  const clave = normalizarClaveColor(nombreColor);
  if (!clave) return '';

  const deTabla = state.coloresCatalogo.find(
    (c) => normalizarClaveColor(c.nombre || '') === clave
  );
  if (deTabla?.hex) {
    const hexTabla = resolverColorCss(deTabla.hex, '');
    if (hexTabla) return hexTabla;
  }

  if (MAPA_COLORES_NOMBRE_A_HEX[clave]) {
    return MAPA_COLORES_NOMBRE_A_HEX[clave];
  }

  const hexDirecto = resolverColorCss(nombreColor, '');
  return hexDirecto || '#e41878';
}

function obtenerPresentacionesProducto(prod) {
  const rawList = Array.isArray(prod?.presentaciones)
    ? prod.presentaciones
    : (typeof prod?.presentaciones === 'string'
        ? (() => {
            try { return JSON.parse(prod.presentaciones); } catch { return []; }
          })()
        : []);

  const normalizadas = [];
  if (Array.isArray(rawList)) {
    rawList.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const pres = capitalizarTexto(item.presentacion || item.nombre || '') || 'Unidad';
      const precioNum = Number(item.precio);
      if (!Number.isNaN(precioNum) && precioNum >= 0) {
        normalizadas.push({
          presentacion: pres,
          precio: precioNum
        });
      }
    });
  }

  if (normalizadas.length > 0) {
    return normalizadas;
  }

  const presUnica = capitalizarTexto(prod?.presentacion || '') || 'Unidad';
  const precioUnico = Number(prod?.precio ?? 0) || 0;
  return [{
    presentacion: presUnica,
    precio: Number.isNaN(precioUnico) ? 0 : precioUnico
  }];
}

function obtenerOpcionesColorProducto(prod) {
  const rawList = Array.isArray(prod?.colores_producto)
    ? prod.colores_producto
    : (typeof prod?.colores_producto === 'string'
        ? (() => {
            try { return JSON.parse(prod.colores_producto); } catch { return []; }
          })()
        : []);

  const acumulados = [];
  const agregarColor = (nombreRaw, hexRaw = '') => {
    const nombreFmt = capitalizarTexto(nombreRaw || '');
    if (!nombreFmt) return;
    const clave = normalizarClaveColor(nombreFmt);
    if (acumulados.some((c) => normalizarClaveColor(c.nombre) === clave)) return;

    const hexResuelto =
      (hexRaw && resolverColorCss(hexRaw, '')) ||
      obtenerHexParaNombre(nombreFmt) ||
      '#e41878';

    acumulados.push({
      nombre: nombreFmt,
      hex: hexResuelto
    });
  };

  if (Array.isArray(rawList)) {
    rawList.forEach((item) => {
      if (typeof item === 'string') {
        item.split(',').forEach((p) => agregarColor(p));
      } else if (item && typeof item === 'object') {
        agregarColor(item.nombre || item.color || '', item.hex || '');
      }
    });
  }

  if (typeof prod?.color === 'string' && prod.color.trim()) {
    prod.color.split(',').forEach((p) => agregarColor(p));
  }

  return acumulados;
}

function obtenerSeleccionActualDetalle() {
  const prod = state.productoSeleccionado;
  if (!prod) {
    return {
      presentacion: '',
      precio: 0,
      color: ''
    };
  }

  const presentaciones = obtenerPresentacionesProducto(prod);
  const idx = Math.min(
    Math.max(0, Number(state.presentacionSeleccionadaIdx) || 0),
    Math.max(0, presentaciones.length - 1)
  );
  const presItem = presentaciones[idx] || {
    presentacion: obtenerPresentacionProducto(prod) || 'Unidad',
    precio: Number(prod.precio) || 0
  };

  const colores = obtenerOpcionesColorProducto(prod);
  const colorValido =
    colores.find((c) => normalizarClaveColor(c.nombre) === normalizarClaveColor(state.colorSeleccionado))?.nombre ||
    colores[0]?.nombre ||
    '';

  return {
    presentacion: presItem.presentacion,
    precio: Number(presItem.precio) || 0,
    color: colorValido
  };
}

function sincronizarPrecioEnDetalle() {
  if (!state.productoSeleccionado || !els.detallePrecio) return;
  const sel = obtenerSeleccionActualDetalle();
  const baseFmt = formatearPrecio(sel.precio);
  els.detallePrecio.textContent = sel.presentacion ? `${baseFmt} x ${sel.presentacion}` : baseFmt;
}

function renderSelectoresEnDetalle(prod) {
  asegurarEstilosSelectoresDetalle();

  const presentaciones = obtenerPresentacionesProducto(prod);
  const colores = obtenerOpcionesColorProducto(prod);

  state.presentacionSeleccionadaIdx = 0;
  state.colorSeleccionado = colores[0]?.nombre || '';

  if (els.detalleBloquePresentaciones && els.detalleListaPresentaciones) {
    if (presentaciones.length > 0) {
      els.detalleBloquePresentaciones.hidden = false;
      els.detalleListaPresentaciones.innerHTML = presentaciones.map((item, idx) => {
        const checked = idx === 0;
        return `
          <label class="detalle-pres-opcion ${checked ? 'is-selected' : ''}" data-pres-idx="${idx}">
            <input
              type="radio"
              name="detalle-presentacion-radio"
              value="${idx}"
              ${checked ? 'checked' : ''}
            />
            <span class="detalle-pres-check" aria-hidden="true">✓</span>
            <span class="detalle-pres-texto">
              <strong>${formatearPrecio(item.precio)}</strong>
              <span>x ${item.presentacion}</span>
            </span>
          </label>
        `;
      }).join('');

      els.detalleListaPresentaciones.querySelectorAll('.detalle-pres-opcion').forEach((labelEl) => {
        labelEl.addEventListener('click', () => {
          const idx = Number(labelEl.dataset.presIdx) || 0;
          state.presentacionSeleccionadaIdx = idx;

          els.detalleListaPresentaciones.querySelectorAll('.detalle-pres-opcion').forEach((op, i) => {
            const activa = i === idx;
            op.classList.toggle('is-selected', activa);
            const radio = op.querySelector('input[type="radio"]');
            if (radio) radio.checked = activa;
          });

          sincronizarPrecioEnDetalle();
        });
      });
    } else {
      els.detalleBloquePresentaciones.hidden = true;
      els.detalleListaPresentaciones.innerHTML = '';
    }
  }

  if (els.detalleBloqueColores && els.detalleListaColores) {
    if (colores.length > 0) {
      els.detalleBloqueColores.hidden = false;
      els.detalleListaColores.innerHTML = colores.map((col, idx) => {
        const marcada = idx === 0;
        return `
          <button
            type="button"
            class="detalle-color-circulo ${marcada ? 'is-selected' : ''}"
            data-color-nombre="${col.nombre}"
            style="background-color:${col.hex};"
            aria-pressed="${marcada}"
          ></button>
        `;
      }).join('');

      els.detalleListaColores.querySelectorAll('.detalle-color-circulo').forEach((btn) => {
        btn.addEventListener('click', () => {
          const elegido = btn.dataset.colorNombre || '';
          state.colorSeleccionado = elegido;

          els.detalleListaColores.querySelectorAll('.detalle-color-circulo').forEach((b) => {
            const esEste = b === btn;
            b.classList.toggle('is-selected', esEste);
            b.setAttribute('aria-pressed', String(esEste));
          });
        });
      });
    } else {
      els.detalleBloqueColores.hidden = true;
      els.detalleListaColores.innerHTML = '';
    }
  }

  sincronizarPrecioEnDetalle();
}

function leerColoresLocal() {
  try {
    const raw = localStorage.getItem(CLAVE_COLORES);
    if (!raw) return { ...COLORES_POR_DEFECTO };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...COLORES_POR_DEFECTO };
    return {
      ...COLORES_POR_DEFECTO,
      ...Object.fromEntries(
        Object.entries(parsed).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
      )
    };
  } catch (_) {
    return { ...COLORES_POR_DEFECTO };
  }
}

function fusionarColoresDesdeBD(data = {}, actual = state.colores) {
  const pick = (...claves) => {
    for (const k of claves) {
      if (data[k] !== undefined && data[k] !== null && String(data[k]).trim() !== '') {
        return String(data[k]).trim();
      }
    }
    return null;
  };

  const botonFondo = pick('boton_fondo', 'btn_fondo', 'color_boton_fondo') ?? actual.boton_fondo;
  const botonTexto = pick('boton_texto', 'btn_texto', 'color_boton_texto') ?? actual.boton_texto;
  const botonBorde =
    pick('boton_borde', 'btn_borde', 'color_boton_borde', 'borde_boton') ??
    botonTexto ??
    actual.boton_borde;
  const botonHoverFondo =
    pick('boton_hover_fondo', 'btn_hover_fondo', 'color_boton_hover_fondo') ?? actual.boton_hover_fondo;
  const botonHoverTexto =
    pick('boton_hover_texto', 'btn_hover_texto', 'color_boton_hover_texto') ?? actual.boton_hover_texto;
  const botonHoverBorder =
    pick('boton_hover_border', 'boton_hover_borde', 'btn_hover_borde') ??
    botonHoverFondo ??
    actual.boton_hover_border;

  return {
    ...COLORES_POR_DEFECTO,
    ...actual,
    boton_fondo: botonFondo,
    boton_texto: botonTexto,
    boton_borde: botonBorde,
    boton_hover_fondo: botonHoverFondo,
    boton_hover_texto: botonHoverTexto,
    boton_hover_border: botonHoverBorder,
    borde_disponible: pick('borde_disponible', 'color_borde_disponible') ?? actual.borde_disponible,
    borde_pedido: pick('borde_a_pedido', 'borde_pedido', 'color_borde_pedido') ?? actual.borde_pedido,
    borde_agotado: pick('borde_agotado', 'color_borde_agotado') ?? actual.borde_agotado
  };
}

function aplicarColoresEnTienda(colores = state.colores) {
  const datos = { ...COLORES_POR_DEFECTO, ...(colores || {}) };
  state.colores = datos;

  const btnFondo = resolverColorCss(datos.boton_fondo, COLORES_POR_DEFECTO.boton_fondo);
  const btnTexto = resolverColorCss(datos.boton_texto, COLORES_POR_DEFECTO.boton_texto);
  const btnBorde = resolverColorCss(datos.boton_borde, btnTexto);
  const btnHoverFondo = resolverColorCss(datos.boton_hover_fondo, COLORES_POR_DEFECTO.boton_hover_fondo);
  const btnHoverTexto = resolverColorCss(datos.boton_hover_texto, COLORES_POR_DEFECTO.boton_hover_texto);
  const btnHoverBorde = resolverColorCss(datos.boton_hover_border, btnHoverFondo);
  const bordeDisp = resolverColorCss(datos.borde_disponible, COLORES_POR_DEFECTO.borde_disponible);
  const bordePed = resolverColorCss(datos.borde_pedido, COLORES_POR_DEFECTO.borde_pedido);
  const bordeAgot = resolverColorCss(datos.borde_agotado, COLORES_POR_DEFECTO.borde_agotado);

  let styleTag = document.getElementById('camila-colores-dinamicos');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'camila-colores-dinamicos';
    document.head.appendChild(styleTag);
  }

  styleTag.textContent = `
    .product-card__quick-add,
    .product-card__link,
    .btn-clear-filters,
    .btn-filtro-favoritos,
    .btn-consultar-modelo,
    .btn-favorito-modal,
    .btn-enviar-whatsapp,
    .modal-detalle__add,
    #detalle-agregar-bolsa,
    #btn-abrir-bolsa,
    .btn-bag,
    .bolsa-item__controls button {
      background-color: ${btnFondo} !important;
      color: ${btnTexto} !important;
      border-width: 1.5px !important;
      border-style: solid !important;
      border-color: ${btnBorde} !important;
    }
    .product-card__quick-add:hover,
    .product-card__link:hover,
    .btn-clear-filters:hover,
    .btn-filtro-favoritos:hover,
    .btn-filtro-favoritos.is-active,
    .btn-consultar-modelo:hover,
    .btn-favorito-modal:hover,
    .btn-favorito-modal.is-active,
    .btn-enviar-whatsapp:hover,
    .modal-detalle__add:hover,
    #detalle-agregar-bolsa:hover,
    #btn-abrir-bolsa:hover,
    .btn-bag:hover,
    .bolsa-item__controls button:hover {
      background-color: ${btnHoverFondo} !important;
      color: ${btnHoverTexto} !important;
      border-width: 1.5px !important;
      border-style: solid !important;
      border-color: ${btnHoverBorde} !important;
    }
    .product-card[data-estado="disponible"] {
      border-color: ${bordeDisp} !important;
    }
    .product-card[data-estado="a_pedido"] {
      border-color: ${bordePed} !important;
    }
    .product-card[data-estado="agotado"] {
      border-color: ${bordeAgot} !important;
    }
  `;
}

function obtenerInfoEstadoProducto(estadoRaw = '') {
  const limpio = String(estadoRaw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_')
    .trim();

  if (limpio === 'agotado') {
    return { valor: 'agotado', etiqueta: 'Agotado', clase: 'is-agotado' };
  }
  if (limpio === 'a_pedido' || limpio === 'apedido' || limpio === 'pedido') {
    return { valor: 'a_pedido', etiqueta: 'A Pedido', clase: 'is-a-pedido' };
  }
  return { valor: 'disponible', etiqueta: 'Disponible', clase: 'is-disponible' };
}

function leerListaLocal(clave) {
  try {
    const raw = JSON.parse(localStorage.getItem(clave) || '[]');
    return Array.isArray(raw) ? raw.map((id) => String(id)) : [];
  } catch (_) {
    return [];
  }
}

function guardarListaLocal(clave, lista) {
  const limpia = [...new Set((Array.isArray(lista) ? lista : []).map((id) => String(id)).filter(Boolean))];
  localStorage.setItem(clave, JSON.stringify(limpia));
  return limpia;
}

function leerPresentacionLocal() {
  try {
    const raw = localStorage.getItem(CLAVE_PRESENTACION);
    if (!raw) return { ...PRESENTACION_POR_DEFECTO };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...PRESENTACION_POR_DEFECTO };
    return {
      ...PRESENTACION_POR_DEFECTO,
      ...Object.fromEntries(
        Object.entries(parsed).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
      )
    };
  } catch (_) {
    return { ...PRESENTACION_POR_DEFECTO };
  }
}

function aplicarPresentacionEnTienda(pres = state.presentacion) {
  const datos = { ...PRESENTACION_POR_DEFECTO, ...(pres || {}) };
  state.presentacion = datos;

  const topEnvio = document.getElementById('topbar-envio');
  const topCalidad = document.getElementById('topbar-calidad');
  const topWaTexto = document.getElementById('topbar-whatsapp-text');
  if (topEnvio && datos.topbar_envio) topEnvio.textContent = datos.topbar_envio;
  if (topCalidad && datos.topbar_calidad) topCalidad.textContent = datos.topbar_calidad;
  if (topWaTexto && datos.topbar_whatsapp) topWaTexto.textContent = datos.topbar_whatsapp;

  const logoEl = document.getElementById('brand-logo');
  if (logoEl && datos.logo_url) {
    logoEl.src = datos.logo_url;
  }

  const heroImg = document.getElementById('hero-imagen');
  if (heroImg && datos.banner_url) {
    heroImg.src = datos.banner_url;
  }

  const heroTitle = document.getElementById('hero-titulo');
  const heroSub = document.getElementById('hero-subtitulo');
  if (heroTitle && datos.hero_titulo) heroTitle.textContent = datos.hero_titulo;
  if (heroSub && datos.hero_subtitulo) heroSub.textContent = datos.hero_subtitulo;

  const footerDesc = document.getElementById('footer-descripcion');
  if (footerDesc && datos.footer_descripcion) footerDesc.textContent = datos.footer_descripcion;

  const eyebrowEl = document.querySelector('.catalog-eyebrow');
  if (eyebrowEl && datos.catalogo_eyebrow) {
    eyebrowEl.textContent = datos.catalogo_eyebrow;
  }

  const catTitleEl = document.querySelector('.catalog-title');
  if (catTitleEl && datos.catalogo_titulo) {
    const sparkle = catTitleEl.querySelector('.catalog-sparkle');
    catTitleEl.textContent = `${datos.catalogo_titulo}`;
    if (sparkle) {
      catTitleEl.appendChild(sparkle);
    } else {
      const sp = document.createElement('span');
      sp.className = 'catalog-sparkle';
      sp.setAttribute('aria-hidden', 'true');
      sp.textContent = '✳';
      catTitleEl.appendChild(sp);
    }
  }
}

function esFavorito(id) {
  return state.favoritosIds.includes(String(id));
}

function alternarFavorito(prod) {
  if (!prod) return;
  const idStr = String(prod.id);
  const yaEsta = state.favoritosIds.includes(idStr);

  if (yaEsta) {
    state.favoritosIds = guardarListaLocal(
      CLAVE_FAVORITOS,
      state.favoritosIds.filter((item) => item !== idStr)
    );
    mostrarAvisoRapido(`Quitado de favoritos: ${prod.nombre}`);
  } else {
    state.favoritosIds = guardarListaLocal(
      CLAVE_FAVORITOS,
      [idStr, ...state.favoritosIds]
    );
    mostrarAvisoRapido(`Guardado en favoritos: ${prod.nombre}`);
  }

  actualizarControlesFavoritosUI();
  renderCatalogo();
  renderizarVistosRecientes();
}

function registrarProductoVisto(prod) {
  if (!prod) return;
  const idStr = String(prod.id);
  const sinActual = state.vistosIds.filter((item) => item !== idStr);
  state.vistosIds = guardarListaLocal(
    CLAVE_VISTOS,
    [idStr, ...sinActual].slice(0, MAX_VISTOS)
  );
  renderizarVistosRecientes();
}

function actualizarControlesFavoritosUI() {
  if (btnFiltroFavoritos) {
    const totalFavs = state.favoritosIds.length;
    btnFiltroFavoritos.textContent = `♥ Mis favoritos (${totalFavs})`;
    btnFiltroFavoritos.classList.toggle('is-active', state.soloFavoritos);
    btnFiltroFavoritos.setAttribute('aria-pressed', String(state.soloFavoritos));
  }

  if (btnFavoritoModal && state.productoSeleccionado) {
    const activo = esFavorito(state.productoSeleccionado.id);
    btnFavoritoModal.classList.toggle('is-active', activo);
    btnFavoritoModal.setAttribute('aria-pressed', String(activo));
    btnFavoritoModal.textContent = activo ? '♥ En favoritos' : '♡ Guardar favorito';
  }
}

function inicializarAccionesDetalle() {
  if (!els.detalleAgregar) return;

  if (!contenedorAccionesDetalle) {
    contenedorAccionesDetalle = document.createElement('div');
    contenedorAccionesDetalle.className = 'modal-detalle__acciones';

    const padre = els.detalleAgregar.parentElement;
    if (padre) {
      padre.insertBefore(contenedorAccionesDetalle, els.detalleAgregar);
      contenedorAccionesDetalle.appendChild(els.detalleAgregar);
    }
  }

  if (!btnConsultarModelo) {
    btnConsultarModelo = document.createElement('button');
    btnConsultarModelo.type = 'button';
    btnConsultarModelo.id = 'detalle-consultar-modelo';
    btnConsultarModelo.className = 'btn-consultar-modelo';
    btnConsultarModelo.textContent = 'Consultar este modelo';

    btnConsultarModelo.addEventListener('click', () => {
      if (!state.productoSeleccionado) return;
      const sel = obtenerSeleccionActualDetalle();
      consultarModeloPorWhatsApp(state.productoSeleccionado, sel);
    });

    contenedorAccionesDetalle.appendChild(btnConsultarModelo);
  }

  if (!btnFavoritoModal) {
    btnFavoritoModal = document.createElement('button');
    btnFavoritoModal.type = 'button';
    btnFavoritoModal.id = 'detalle-favorito';
    btnFavoritoModal.className = 'btn-favorito-modal';
    btnFavoritoModal.setAttribute('aria-pressed', 'false');
    btnFavoritoModal.textContent = '♡ Guardar favorito';

    btnFavoritoModal.addEventListener('click', () => {
      if (!state.productoSeleccionado) return;
      alternarFavorito(state.productoSeleccionado);
    });

    contenedorAccionesDetalle.appendChild(btnFavoritoModal);
  }
}

function inicializarControlesFavoritosYRecientes() {
  state.favoritosIds = leerListaLocal(CLAVE_FAVORITOS);
  state.vistosIds = leerListaLocal(CLAVE_VISTOS).slice(0, MAX_VISTOS);

  if (!btnFiltroFavoritos) {
    btnFiltroFavoritos = document.createElement('button');
    btnFiltroFavoritos.type = 'button';
    btnFiltroFavoritos.id = 'btn-filtro-favoritos';
    btnFiltroFavoritos.className = 'btn-filtro-favoritos';
    btnFiltroFavoritos.setAttribute('aria-pressed', 'false');
    btnFiltroFavoritos.textContent = `♥ Mis favoritos (${state.favoritosIds.length})`;

    btnFiltroFavoritos.addEventListener('click', () => {
      state.soloFavoritos = !state.soloFavoritos;
      if (state.soloFavoritos) {
        state.soloNovedades = false;
      }
      actualizarControlesFavoritosUI();
      renderCatalogo();
      renderizarVistosRecientes();
    });

    const tarjetaFiltros =
      els.btnLimpiar?.closest('.filter-card, .filters-card, .sidebar-card, .card') ||
      els.btnLimpiar?.parentElement;

    if (tarjetaFiltros && tarjetaFiltros.parentElement) {
      const wrapper = document.createElement('div');
      wrapper.className = 'favoritos-encima-filtros';
      wrapper.appendChild(btnFiltroFavoritos);
      tarjetaFiltros.insertAdjacentElement('beforebegin', wrapper);
    } else if (els.contadorResultados?.parentElement) {
      const wrapper = document.createElement('div');
      wrapper.className = 'favoritos-encima-filtros';
      wrapper.appendChild(btnFiltroFavoritos);
      els.contadorResultados.insertAdjacentElement('afterend', wrapper);
    }
  }

  if (els.grid && !seccionVistosRecientes) {
    seccionVistosRecientes = document.createElement('section');
    seccionVistosRecientes.id = 'vistos-recientes-section';
    seccionVistosRecientes.className = 'vistos-recientes';
    seccionVistosRecientes.hidden = true;
    els.grid.insertAdjacentElement('beforebegin', seccionVistosRecientes);
  }

  inicializarAccionesDetalle();
  actualizarControlesFavoritosUI();
}

function renderizarVistosRecientes() {
  if (!seccionVistosRecientes) return;

  if (state.soloFavoritos) {
    seccionVistosRecientes.hidden = true;
    seccionVistosRecientes.innerHTML = '';
    return;
  }

  const productosVistos = state.vistosIds
    .slice(0, MAX_VISTOS)
    .map((id) => state.productos.find((p) => String(p.id) === String(id)))
    .filter(Boolean)
    .slice(0, MAX_VISTOS);

  if (!productosVistos.length) {
    seccionVistosRecientes.hidden = true;
    seccionVistosRecientes.innerHTML = '';
    return;
  }

  seccionVistosRecientes.hidden = false;
  seccionVistosRecientes.innerHTML = `
    <div class="vistos-recientes__header">
      <h4 class="vistos-recientes__title">Vistos recientemente</h4>
      <button type="button" class="vistos-recientes__clear" id="btn-limpiar-vistos">
        Limpiar historial
      </button>
    </div>
    <div class="vistos-recientes__list">
      ${productosVistos.map((prod) => {
        const imgUrl = prod.imagen_url || 'https://via.placeholder.com/120x120?text=Camila';
        return `
          <button type="button" class="vistos-recientes__chip" data-ver-visto="${prod.id}">
            <img src="${imgUrl}" alt="${prod.nombre}" loading="lazy" />
            <span class="vistos-recientes__chip-info">
              <strong class="vistos-recientes__chip-name">${prod.nombre}</strong>
              <small class="vistos-recientes__chip-price">${formatearPrecioTarjeta(prod)}</small>
            </span>
          </button>
        `;
      }).join('')}
    </div>
  `;

  document.getElementById('btn-limpiar-vistos')?.addEventListener('click', () => {
    state.vistosIds = guardarListaLocal(CLAVE_VISTOS, []);
    renderizarVistosRecientes();
  });

  seccionVistosRecientes.querySelectorAll('[data-ver-visto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = state.productos.find((p) => String(p.id) === String(btn.dataset.verVisto));
      if (prod) abrirDetalle(prod);
    });
  });
}

function mostrarAvisoRapido(mensaje) {
  let toast = document.getElementById('toast-bolsa-rapida');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-bolsa-rapida';
    toast.className = 'toast-bolsa-rapida';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  toast.textContent = mensaje;
  toast.classList.add('is-visible');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2200);
}

function formatearPrecio(monto) {
  const num = Number(monto) || 0;
  return `${state.moneda} ${num.toFixed(2)}`;
}

function obtenerPresentacionProducto(prod) {
  return String(prod?.presentacion || '').trim();
}

function esDesdePrecio(prod) {
  return Boolean(prod?.es_desde || prod?.mostrar_desde);
}

function esNovedad(prod) {
  return Boolean(prod?.novedad || prod?.es_novedad || prod?.destacado);
}

function formatearPrecioTarjeta(prod) {
  return esDesdePrecio(prod)
    ? `Desde ${formatearPrecio(prod.precio)}`
    : formatearPrecio(prod.precio);
}

function formatearPrecioConPresentacion(prod) {
  const base = formatearPrecioTarjeta(prod);
  const pres = obtenerPresentacionProducto(prod);
  return pres ? `${base} x ${pres}` : base;
}

function construirUrlWhatsApp(mensaje) {
  const numero = String(state.whatsapp || '').replace(/\D/g, '') || '51900000000';
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

function consultarModeloPorWhatsApp(prod, seleccion = null) {
  if (!prod) return;
  const pres = seleccion?.presentacion ?? obtenerPresentacionProducto(prod);
  const precioNum = seleccion?.precio !== undefined ? Number(seleccion.precio) : (Number(prod.precio) || 0);
  const colorSel = seleccion?.color ? String(seleccion.color).trim() : '';

  const precioTexto = pres ? `${formatearPrecio(precioNum)} x ${pres}` : formatearPrecio(precioNum);
  const imgUrl = String(prod.imagen_url || prod.imagen || prod.foto || '').trim();
  const lineaFoto = /^https?:\/\//i.test(imgUrl) ? `\nFoto: ${imgUrl}` : '';
  const detallePres = pres ? `\nPresentación: ${pres}` : '';
  const detalleColor = colorSel ? `\nColor: ${colorSel}` : '';

  const mensaje =
    `Hola Camila Accesorios, deseo consultar sobre este modelo:\n\n` +
    `• Modelo: ${prod.nombre}\n` +
    `• Precio: ${precioTexto}${detallePres}${detalleColor}${lineaFoto}\n\n` +
    `¿Me podrías confirmar colores, medidas o disponibilidad?`;

  window.open(construirUrlWhatsApp(mensaje), '_blank', 'noopener,noreferrer');
}

function limpiarBolsaLegada() {
  try {
    localStorage.removeItem(CLAVE_BOLSA_LEGADO);
  } catch (_) {}
}

function leerBolsa() {
  limpiarBolsaLegada();
  try {
    const raw = JSON.parse(sessionStorage.getItem(CLAVE_BOLSA) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch (_) {
    return [];
  }
}

function guardarBolsa(items) {
  limpiarBolsaLegada();
  const listaActualizada = (Array.isArray(items) ? items : []).map((item) => ({
    id: item.id,
    nombre: String(item.nombre || 'Accesorio'),
    precio: Number(item.precio) || 0,
    es_desde: Boolean(item.es_desde),
    presentacion: String(item.presentacion || '').trim(),
    color: String(item.color || '').trim(),
    imagen: item.imagen || item.imagen_url || item.foto || '',
    moneda: String(item.moneda || state.moneda || 'S/').trim() || 'S/',
    cantidad: Math.max(1, Number(item.cantidad) || 1)
  }));

  try {
    sessionStorage.setItem(CLAVE_BOLSA, JSON.stringify(listaActualizada));
  } catch (_) {}

  const totalUnidades = listaActualizada.reduce((acc, item) => acc + (Number(item.cantidad) || 1), 0);
  if (els.contadorBolsa) {
    els.contadorBolsa.textContent = String(totalUnidades);
  }
  window.dispatchEvent(new CustomEvent('bolsa-actualizada', { detail: listaActualizada }));
  return listaActualizada;
}

function vaciarBolsa() {
  limpiarBolsaLegada();
  try {
    sessionStorage.removeItem(CLAVE_BOLSA);
  } catch (_) {}

  if (els.contadorBolsa) {
    els.contadorBolsa.textContent = '0';
  }
  if (els.totalBolsa) {
    els.totalBolsa.textContent = formatearPrecio(0);
  }

  renderizarBolsa();
  window.dispatchEvent(new CustomEvent('bolsa-actualizada', { detail: [] }));
}

function agregarProductoRapido(prod, cantidad = 1, opciones = null) {
  if (!prod) return;
  const imgProducto = prod.imagen_url || prod.imagen || prod.foto || '';
  const presentacionProd = opciones?.presentacion !== undefined
    ? String(opciones.presentacion || '').trim()
    : obtenerPresentacionProducto(prod);
  const precioProd = opciones?.precio !== undefined
    ? Number(opciones.precio) || 0
    : (Number(prod.precio) || 0);
  const colorProd = opciones?.color !== undefined
    ? String(opciones.color || '').trim()
    : '';
  const esDesdeItem = opciones?.presentacion !== undefined ? false : esDesdePrecio(prod);

  const lista = leerBolsa();

  const existente = lista.find(
    (i) =>
      String(i.id) === String(prod.id) &&
      String(i.presentacion || '').toLowerCase() === presentacionProd.toLowerCase() &&
      normalizarClaveColor(i.color || '') === normalizarClaveColor(colorProd)
  );

  if (existente) {
    existente.cantidad = (Number(existente.cantidad) || 1) + Number(cantidad || 1);
    existente.precio = precioProd;
    if (!existente.imagen && imgProducto) {
      existente.imagen = imgProducto;
    }
    if (!existente.presentacion && presentacionProd) {
      existente.presentacion = presentacionProd;
    }
    if (!existente.color && colorProd) {
      existente.color = colorProd;
    }
  } else {
    lista.push({
      id: prod.id,
      nombre: prod.nombre,
      precio: precioProd,
      es_desde: esDesdeItem,
      presentacion: presentacionProd,
      color: colorProd,
      imagen: imgProducto,
      moneda: state.moneda,
      cantidad: Math.max(1, Number(cantidad) || 1)
    });
  }

  guardarBolsa(lista);
  renderizarBolsa();

  const partesAviso = [presentacionProd, colorProd].filter(Boolean);
  const detalleAviso = partesAviso.length ? ` (${partesAviso.join(' · ')})` : '';
  mostrarAvisoRapido(`Agregado: ${prod.nombre}${detalleAviso}`);
}

function renderizarBolsa() {
  const listaActual = leerBolsa();
  const totalUnidades = listaActual.reduce((acc, item) => acc + (Number(item.cantidad) || 1), 0);

  if (els.contadorBolsa) {
    els.contadorBolsa.textContent = String(totalUnidades);
  }

  if (!els.itemsBolsa) return;

  if (!listaActual.length) {
    els.itemsBolsa.innerHTML = '<p class="empty-state">Tu bolsa está vacía.</p>';
    if (els.totalBolsa) els.totalBolsa.textContent = formatearPrecio(0);
    return;
  }

  let subtotal = 0;
  els.itemsBolsa.innerHTML = listaActual.map((item, idx) => {
    const cant = Number(item.cantidad) || 1;
    const precioUnit = Number(item.precio) || 0;
    const subtotalItem = cant * precioUnit;
    subtotal += subtotalItem;

    const presTexto = item.presentacion
      ? `${formatearPrecio(precioUnit)} x ${item.presentacion}`
      : `${formatearPrecio(precioUnit)} c/u`;
    const colorTexto = item.color ? ` · Color: ${item.color}` : '';

    return `
      <div class="bolsa-item">
        <div class="bolsa-item__info">
          ${item.imagen ? `<img src="${item.imagen}" alt="${item.nombre}" class="bolsa-item__img" />` : ''}
          <div class="bolsa-item__meta">
            <strong class="bolsa-item__nombre">${item.nombre}</strong>
            <span class="bolsa-item__unit">${presTexto}${colorTexto} · Cant: ${cant}</span>
            <small class="bolsa-item__subtotal">${formatearPrecio(subtotalItem)}</small>
          </div>
        </div>
        <div class="bolsa-item__controls">
          <button type="button" data-restar-bolsa="${idx}" aria-label="Restar cantidad">−</button>
          <button type="button" data-sumar-bolsa="${idx}" aria-label="Sumar cantidad">+</button>
        </div>
      </div>
    `;
  }).join('');

  if (els.totalBolsa) {
    els.totalBolsa.textContent = formatearPrecio(subtotal);
  }

  els.itemsBolsa.querySelectorAll('[data-sumar-bolsa]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lista = leerBolsa();
      const idx = Number(btn.dataset.sumarBolsa);
      if (lista[idx]) {
        lista[idx].cantidad = (Number(lista[idx].cantidad) || 1) + 1;
      }
      guardarBolsa(lista);
      renderizarBolsa();
    });
  });

  els.itemsBolsa.querySelectorAll('[data-restar-bolsa]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lista = leerBolsa();
      const idx = Number(btn.dataset.restarBolsa);
      if (lista[idx]) {
        const cantActual = Number(lista[idx].cantidad) || 1;
        if (cantActual > 1) {
          lista[idx].cantidad = cantActual - 1;
        } else {
          lista.splice(idx, 1);
        }
      }
      guardarBolsa(lista);
      renderizarBolsa();
    });
  });
}

function aplicarEnlacesContacto() {
  const urlWa = construirUrlWhatsApp(
    state.mensajeBaseWa || 'Hola, deseo consultar sobre sus accesorios.'
  );

  const topWa = document.getElementById('topbar-whatsapp-link');
  const footWa = document.getElementById('footer-whatsapp');

  [topWa, footWa].forEach((enlace) => {
    if (!enlace) return;
    enlace.href = urlWa;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
  });
}

function configurarEnlaceRedSocial(elementoId, url) {
  const el = document.getElementById(elementoId);
  if (!el) return;

  const limpia = String(url || '').trim();
  if (limpia) {
    el.href = limpia;
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
    el.style.display = 'inline-flex';
  } else {
    el.removeAttribute('href');
    el.style.display = 'none';
  }
}

function fusionarPresentacionDesdeBD(data = {}, actual = state.presentacion) {
  const pick = (...claves) => {
    for (const k of claves) {
      if (data[k] !== undefined && data[k] !== null && String(data[k]).trim() !== '') {
        return String(data[k]).trim();
      }
    }
    return null;
  };

  return {
    ...PRESENTACION_POR_DEFECTO,
    ...actual,
    topbar_envio: pick('topbar_envio', 'barra_envio', 'envio_texto', 'texto_envio') ?? actual.topbar_envio,
    topbar_calidad: pick('topbar_calidad', 'barra_calidad', 'calidad_texto', 'texto_calidad') ?? actual.topbar_calidad,
    topbar_whatsapp: pick('topbar_whatsapp', 'barra_whatsapp', 'whatsapp_texto', 'texto_whatsapp') ?? actual.topbar_whatsapp,
    hero_titulo: pick('hero_titulo', 'titulo_hero') ?? actual.hero_titulo,
    hero_subtitulo: pick('hero_subtitulo', 'subtitulo_hero') ?? actual.hero_subtitulo,
    footer_descripcion: pick('footer_descripcion', 'pie_descripcion', 'descripcion_footer') ?? actual.footer_descripcion,
    catalogo_eyebrow: pick('catalogo_eyebrow', 'antetitulo_catalogo', 'eyebrow_catalogo') ?? actual.catalogo_eyebrow,
    catalogo_titulo: pick('catalogo_titulo', 'titulo_catalogo') ?? actual.catalogo_titulo,
    logo_url: pick('logo_url', 'imagen_logo', 'ruta_logo') ?? actual.logo_url,
    banner_url: pick('banner_url', 'hero_imagen', 'imagen_banner', 'ruta_banner') ?? actual.banner_url
  };
}

function seleccionarFilaColoresActiva(filasColores) {
  if (!Array.isArray(filasColores) || !filasColores.length) return null;
  const temaUi = filasColores.find((f) => f && f.es_tema_ui === true && f.activo !== false);
  if (temaUi) return temaUi;
  const activa = filasColores.find((f) => f && f.activo !== false);
  return activa || filasColores[0];
}

async function cargarConfiguracion() {
  aplicarPresentacionEnTienda(leerPresentacionLocal());
  aplicarColoresEnTienda(leerColoresLocal());
  aplicarEnlacesContacto();

  try {
    const [
      { data: sitioFilas },
      { data: cfgFilas },
      { data: presTiendaFilas },
      { data: colFilas }
    ] = await Promise.all([
      supabase.from('configuracion_sitio').select('*').order('id', { ascending: true }).limit(1),
      supabase.from('configuracion').select('*').order('id', { ascending: true }).limit(1),
      supabase.from('presentacion_tienda').select('*').limit(1),
      supabase.from('colores').select('*').order('orden', { ascending: true }).order('id', { ascending: true })
    ]);

    state.coloresCatalogo = Array.isArray(colFilas) ? colFilas : [];

    const sitio = Array.isArray(sitioFilas) && sitioFilas.length ? sitioFilas[0] : {};
    const cfg = Array.isArray(cfgFilas) && cfgFilas.length ? cfgFilas[0] : {};
    const presTienda = Array.isArray(presTiendaFilas) && presTiendaFilas.length ? presTiendaFilas[0] : {};
    const colFila = seleccionarFilaColoresActiva(colFilas) || {};

    const data = {
      ...(cfg || {}),
      ...(sitio || {}),
      ...(presTienda || {})
    };

    if (data && Object.keys(data).length) {
      const presFusionada = fusionarPresentacionDesdeBD(data, state.presentacion);
      aplicarPresentacionEnTienda(presFusionada);
      try {
        localStorage.setItem(CLAVE_PRESENTACION, JSON.stringify(presFusionada));
      } catch (_) {}
    }

    const fuenteColores = { ...data, ...colFila };
    if (fuenteColores && Object.keys(fuenteColores).length) {
      const coloresFusionados = fusionarColoresDesdeBD(fuenteColores, state.colores);
      aplicarColoresEnTienda(coloresFusionados);
      try {
        localStorage.setItem(CLAVE_COLORES, JSON.stringify(coloresFusionados));
      } catch (_) {}
    }

    const moneda = String(data.moneda_simbolo || data.moneda || '').trim();
    if (moneda) {
      state.moneda = moneda;
      const bolsaGuardada = leerBolsa();
      if (bolsaGuardada.length) {
        guardarBolsa(bolsaGuardada.map((item) => ({ ...item, moneda })));
      }
    }

    const wa = data.whatsapp_numero || data.whatsapp;
    if (wa) {
      const limpio = String(wa).replace(/\D/g, '');
      if (limpio) state.whatsapp = limpio;
    }

    if (data.mensaje_base_wa) {
      state.mensajeBaseWa = data.mensaje_base_wa;
    }

    aplicarEnlacesContacto();

    const nombreMarca = data.nombre_marca || data.nombre_negocio;
    if (nombreMarca) {
      document.title = `${nombreMarca} — Catálogo`;
      const brandEl = document.getElementById('brand-name');
      const footMarca = document.getElementById('footer-marca');
      if (brandEl) brandEl.textContent = nombreMarca;
      if (footMarca) footMarca.textContent = nombreMarca;
    }

    if (data.lema) {
      const taglineEl = document.getElementById('brand-tagline');
      if (taglineEl) taglineEl.textContent = data.lema;
    }

    configurarEnlaceRedSocial('footer-instagram', data.url_instagram || data.instagram);
    configurarEnlaceRedSocial('footer-facebook', data.url_facebook || data.facebook);
    configurarEnlaceRedSocial('footer-tiktok', data.url_tiktok || data.tiktok);
  } catch (_) {
    aplicarEnlacesContacto();
  }
}

function capitalizarTexto(texto = '') {
  const limpio = String(texto || '').trim().replace(/\s+/g, ' ');
  if (!limpio) return '';
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
}

function obtenerColoresProducto(prod) {
  const encontrados = new Set();

  obtenerOpcionesColorProducto(prod).forEach((c) => encontrados.add(c.nombre));

  const texto = `${prod.nombre || ''} ${prod.descripcion || ''}`.toLowerCase();
  PALETA_COLORES.forEach((color) => {
    const regex = new RegExp(`\\b${color.toLowerCase()}(?:a|as|os|s)?\\b`, 'i');
    if (regex.test(texto)) {
      encontrados.add(color);
    }
  });

  return [...encontrados];
}

function normalizarSubcategorias(rawSubcats, categorias) {
  const lista = [];
  const agregarSub = (item) => {
    if (!item || typeof item !== 'object') return;
    const nombre = String(item.nombre || item.subcategoria || '').trim();
    if (!nombre) return;
    const id = item.id !== undefined && item.id !== null ? String(item.id) : nombre.toLowerCase();
    const categoriaIdRaw =
      item.categoria_id ?? item.id_categoria ?? item.parent_id ?? item.categoria ?? '';
    let categoriaId = '';

    if (categoriaIdRaw !== undefined && categoriaIdRaw !== null && String(categoriaIdRaw).trim() !== '') {
      const matchCat = categorias.find(
        (c) =>
          String(c.id) === String(categoriaIdRaw) ||
          String(c.nombre || '').toLowerCase().trim() === String(categoriaIdRaw).toLowerCase().trim()
      );
      categoriaId = matchCat ? String(matchCat.id) : String(categoriaIdRaw);
    }

    if (lista.some((s) => String(s.id) === String(id) && String(s.categoria_id) === String(categoriaId))) {
      return;
    }

    lista.push({
      id,
      nombre,
      categoria_id: categoriaId,
      orden: Number(item.orden) || 0,
      activa: item.activa !== false
    });
  };

  if (Array.isArray(rawSubcats)) {
    rawSubcats.forEach((item) => {
      if (typeof item === 'string') {
        agregarSub({ id: item, nombre: item });
      } else {
        agregarSub(item);
      }
    });
  }

  return lista
    .filter((s) => s.activa !== false)
    .sort((a, b) => {
      const ordDiff = (Number(a.orden) || 0) - (Number(b.orden) || 0);
      if (ordDiff !== 0) return ordDiff;
      return a.nombre.localeCompare(b.nombre, 'es');
    });
}

function obtenerSubcategoriaProducto(prod) {
  if (!prod) return null;

  const subIdRaw = prod.subcategoria_id ?? prod.id_subcategoria ?? '';
  const subNombreRaw = String(prod.subcategoria || prod.nombre_subcategoria || '').trim();

  if (subIdRaw !== undefined && subIdRaw !== null && String(subIdRaw).trim() !== '') {
    const porId = state.subcategorias.find((s) => String(s.id) === String(subIdRaw));
    if (porId) return porId;
  }

  if (subNombreRaw) {
    const porNombre = state.subcategorias.find(
      (s) => s.nombre.toLowerCase().trim() === subNombreRaw.toLowerCase()
    );
    if (porNombre) return porNombre;
    return {
      id: subNombreRaw.toLowerCase(),
      nombre: subNombreRaw,
      categoria_id: prod.categoria_id ? String(prod.categoria_id) : ''
    };
  }

  const todas = Array.isArray(state.categoriasTodas) ? state.categoriasTodas : [];
  if (prod.categoria_id !== undefined && prod.categoria_id !== null && String(prod.categoria_id).trim() !== '') {
    const catDirecta = todas.find((c) => String(c.id) === String(prod.categoria_id));
    if (catDirecta && catDirecta.parent_id !== null && catDirecta.parent_id !== undefined && String(catDirecta.parent_id).trim() !== '') {
      const porSubId = state.subcategorias.find((s) => String(s.id) === String(catDirecta.id));
      if (porSubId) return porSubId;
      return {
        id: String(catDirecta.id),
        nombre: catDirecta.nombre,
        categoria_id: String(catDirecta.parent_id)
      };
    }
  }

  return null;
}

function perteneceASubcategoria(prod, sub) {
  if (!prod || !sub) return false;
  const subProd = obtenerSubcategoriaProducto(prod);
  if (!subProd) return false;
  if (String(subProd.id) === String(sub.id)) return true;
  return subProd.nombre.toLowerCase().trim() === String(sub.nombre || '').toLowerCase().trim();
}

function obtenerSubcategoriasDeCategoria(categoriaId) {
  if (!categoriaId || categoriaId === 'todas') return [];
  return state.subcategorias.filter((s) => String(s.categoria_id) === String(categoriaId));
}

function perteneceACategoria(prod, cat) {
  if (!prod || !cat) return false;

  const coincideDirecta =
    (prod.categoria_id !== undefined && prod.categoria_id !== null && String(prod.categoria_id) === String(cat.id)) ||
    (prod.categoria && cat.nombre && String(prod.categoria).toLowerCase().trim() === String(cat.nombre).toLowerCase().trim());

  if (coincideDirecta) return true;

  const subProd = obtenerSubcategoriaProducto(prod);
  if (subProd && subProd.categoria_id && String(subProd.categoria_id) === String(cat.id)) {
    return true;
  }

  const todas = Array.isArray(state.categoriasTodas) ? state.categoriasTodas : state.categorias;
  if (prod.categoria_id !== undefined && prod.categoria_id !== null) {
    const catAsignada = todas.find((c) => String(c.id) === String(prod.categoria_id));
    if (catAsignada && catAsignada.parent_id !== null && catAsignada.parent_id !== undefined && String(catAsignada.parent_id) === String(cat.id)) {
      return true;
    }
  }

  return false;
}

function configurarRangoPrecio() {
  if (!els.rangoPrecio || !els.valorPrecio) return;

  const precios = state.productos
    .map((p) => Number(p.precio) || 0)
    .filter((n) => n > 0);

  const minReal = precios.length ? Math.max(0, Math.floor(Math.min(...precios))) : 0;
  const maxReal = precios.length
    ? Math.max(50, Math.ceil(Math.max(...precios) / 5) * 5)
    : 100;

  state.precioMin = minReal;
  state.precioMax = maxReal;

  els.rangoPrecio.min = String(minReal);
  els.rangoPrecio.max = String(maxReal);
  els.rangoPrecio.step = '0.5';
  els.rangoPrecio.value = String(maxReal);
  els.valorPrecio.textContent = formatearPrecio(maxReal);
}

async function cargarSubcategoriasDesdeBD(categorias) {
  const derivadas = [];

  (categorias || []).forEach((cat) => {
    if (cat && cat.parent_id !== null && cat.parent_id !== undefined && String(cat.parent_id).trim() !== '') {
      derivadas.push({
        id: cat.id,
        nombre: cat.nombre,
        categoria_id: cat.parent_id,
        orden: cat.orden ?? 0,
        activa: cat.activa !== false
      });
    }

    const posiblesListas = [cat?.subcategorias, cat?.hijas];
    posiblesListas.forEach((lista) => {
      if (Array.isArray(lista)) {
        lista.forEach((item) => {
          if (typeof item === 'string') {
            derivadas.push({ id: `${cat.id}_${item}`, nombre: item, categoria_id: cat.id });
          } else if (item && typeof item === 'object') {
            derivadas.push({ ...item, categoria_id: item.categoria_id ?? cat.id });
          }
        });
      }
    });
  });

  state.productos.forEach((prod) => {
    const subId = prod.subcategoria_id ?? prod.id_subcategoria;
    const subNom = String(prod.subcategoria || prod.nombre_subcategoria || '').trim();
    if (subId || subNom) {
      derivadas.push({
        id: subId ?? subNom.toLowerCase(),
        nombre: subNom || String(subId),
        categoria_id: prod.categoria_id ?? prod.categoria ?? ''
      });
    }
  });

  return normalizarSubcategorias(derivadas, categorias);
}

async function cargarDatos() {
  limpiarBolsaLegada();
  asegurarEstilosSubcategorias();
  asegurarEstilosSelectoresDetalle();
  inicializarControlesFavoritosYRecientes();
  await cargarConfiguracion();

  const [
    { data: cats, error: errCats },
    { data: prods, error: errProds }
  ] = await Promise.all([
    supabase
      .from('categorias')
      .select('*')
      .order('orden', { ascending: true })
      .order('nombre', { ascending: true }),
    supabase
      .from('productos')
      .select('*')
      .order('creado_en', { ascending: false })
  ]);

  if (errProds) {
    console.error('Error cargando productos:', errProds);
    if (els.grid) els.grid.innerHTML = `<p class="empty-state">Error al cargar productos: ${errProds.message}</p>`;
    if (els.contadorResultados) els.contadorResultados.textContent = '0 productos encontrados';
    return;
  }

  if (errCats) {
    console.error('Error cargando categorías:', errCats);
  }

  const todasCatsActivas = (cats || []).filter((c) => c.activa !== false);
  state.categorias = todasCatsActivas.filter(
    (c) => c.parent_id === null || c.parent_id === undefined || String(c.parent_id).trim() === ''
  );
  state.productos = (prods || []).filter((p) => {
    const estado = (p.estado || '').toString().toLowerCase().trim();
    return estado !== 'agotado' && estado !== 'inactivo' && estado !== 'oculto';
  });
  state.categoriasTodas = todasCatsActivas;
  state.subcategorias = await cargarSubcategoriasDesdeBD(todasCatsActivas);

  configurarRangoPrecio();
  renderCategorias();
  renderSubcategorias();
  renderColores();
  actualizarControlesFavoritosUI();
  renderCatalogo();
  renderizarVistosRecientes();
  renderizarBolsa();
}

function renderCategorias() {
  asegurarEstilosSubcategorias();

  if (els.countTodas) {
    els.countTodas.textContent = String(state.productos.length);
  }

  if (!els.listaCategorias) return;

  const todasActiva = state.categoriaActiva === 'todas' && state.subcategoriaActiva === 'todas';

  const itemsHtml = state.categorias.map((cat) => {
    const cantidad = state.productos.filter((p) => perteneceACategoria(p, cat)).length;
    const catActiva = String(state.categoriaActiva) === String(cat.id);
    const subcatsCat = obtenerSubcategoriasDeCategoria(cat.id);
    const mostrarSubcats = catActiva && subcatsCat.length > 0;

    const subcatsHtml = mostrarSubcats
      ? `
        <ul class="subcategory-list">
          ${subcatsCat.map((sub) => {
            const cantSub = state.productos.filter(
              (p) => perteneceACategoria(p, cat) && perteneceASubcategoria(p, sub)
            ).length;
            const subActiva = String(state.subcategoriaActiva) === String(sub.id) ? 'is-active' : '';
            return `
              <li>
                <button
                  type="button"
                  class="subcategory-btn ${subActiva}"
                  data-categoria-padre="${cat.id}"
                  data-subcategoria="${sub.id}"
                >
                  <span>${sub.nombre}</span>
                  <span class="category-count">${cantSub}</span>
                </button>
              </li>
            `;
          }).join('')}
        </ul>
      `
      : '';

    return `
      <li class="category-group">
        <button type="button" class="category-btn ${catActiva ? 'is-active' : ''}" data-categoria="${cat.id}">
          <span>${cat.nombre}</span>
          <span class="category-count">${cantidad}</span>
        </button>
        ${subcatsHtml}
      </li>
    `;
  }).join('');

  const btnTodas = els.listaCategorias.querySelector('[data-categoria="todas"]')?.closest('li');
  els.listaCategorias.innerHTML = '';
  if (btnTodas) {
    btnTodas.querySelector('.category-btn')?.classList.toggle('is-active', todasActiva);
    els.listaCategorias.appendChild(btnTodas);
  }
  els.listaCategorias.insertAdjacentHTML('beforeend', itemsHtml);

  els.listaCategorias.querySelectorAll('.category-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nuevaCat = btn.dataset.categoria;
      const mismaCat = String(state.categoriaActiva) === String(nuevaCat);

      state.categoriaActiva = nuevaCat;
      if (!mismaCat || nuevaCat === 'todas') {
        state.subcategoriaActiva = 'todas';
      }
      state.soloNovedades = false;
      state.soloFavoritos = false;
      state.paginaActual = 1;
      actualizarControlesFavoritosUI();
      renderCategorias();
      renderSubcategorias();
      renderCatalogo();
      renderizarVistosRecientes();
    });
  });

  els.listaCategorias.querySelectorAll('.subcategory-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const padreId = btn.dataset.categoriaPadre;
      const subId = btn.dataset.subcategoria;
      if (padreId) {
        state.categoriaActiva = padreId;
      }
      state.subcategoriaActiva =
        String(state.subcategoriaActiva) === String(subId) ? 'todas' : subId;
      state.soloNovedades = false;
      state.soloFavoritos = false;
      actualizarControlesFavoritosUI();
      renderCategorias();
      renderSubcategorias();
      renderCatalogo();
      renderizarVistosRecientes();
    });
  });
}

function renderSubcategorias() {
  if (!els.selectSubcategoria) return;

  const opcionesSub =
    state.categoriaActiva !== 'todas'
      ? obtenerSubcategoriasDeCategoria(state.categoriaActiva)
      : state.subcategorias;

  els.selectSubcategoria.innerHTML = `<option value="todas">Todas las subcategorías</option>`;
  opcionesSub.forEach((sub) => {
    const opt = document.createElement('option');
    opt.value = sub.id;
    opt.textContent = sub.nombre;
    els.selectSubcategoria.appendChild(opt);
  });

  if (
    state.subcategoriaActiva !== 'todas' &&
    !opcionesSub.some((s) => String(s.id) === String(state.subcategoriaActiva))
  ) {
    state.subcategoriaActiva = 'todas';
  }

  els.selectSubcategoria.value = state.subcategoriaActiva;
}

function renderColores() {
  if (!els.selectColor) return;

  const coloresSet = new Set();
  state.productos.forEach((prod) => {
    obtenerColoresProducto(prod).forEach((color) => coloresSet.add(color));
  });

  const coloresOrdenados = [...coloresSet].sort((a, b) => a.localeCompare(b, 'es'));

  els.selectColor.innerHTML = `<option value="todos">Todos los colores</option>`;
  coloresOrdenados.forEach((color) => {
    const opt = document.createElement('option');
    opt.value = color;
    opt.textContent = color;
    els.selectColor.appendChild(opt);
  });

  if (
    state.colorActivo !== 'todos' &&
    !coloresOrdenados.some((c) => c.toLowerCase() === state.colorActivo.toLowerCase())
  ) {
    state.colorActivo = 'todos';
    els.selectColor.value = 'todos';
  }
}

function obtenerNombreCategoria(prod) {
  const encontrada = state.categorias.find((c) => perteneceACategoria(prod, c));
  const nombreCat = encontrada ? encontrada.nombre : (prod.categoria || 'Accesorios');
  const sub = obtenerSubcategoriaProducto(prod);
  return sub?.nombre ? `${nombreCat} · ${sub.nombre}` : nombreCat;
}

function actualizarEstadoBotonesFiltro() {
  if (!els.btnLimpiar) return;
  const maxActual = Number(els.rangoPrecio?.max) || state.precioMax;
  const hayFiltroActivo =
    state.categoriaActiva !== 'todas' ||
    state.subcategoriaActiva !== 'todas' ||
    state.colorActivo !== 'todos' ||
    state.soloNovedades ||
    state.soloFavoritos ||
    Boolean(state.busqueda.trim()) ||
    Number(state.precioMax) < maxActual;

  els.btnLimpiar.classList.toggle('has-active-filters', hayFiltroActivo);
  els.btnLimpiar.textContent = hayFiltroActivo ? 'Limpiar filtros activos' : 'Limpiar filtros';
}

function filtrarYOrdenar() {
  const categoriaSeleccionada = state.categorias.find(
    (c) => String(c.id) === String(state.categoriaActiva)
  );
  const subcategoriaSeleccionada = state.subcategorias.find(
    (s) => String(s.id) === String(state.subcategoriaActiva)
  );

  const lista = state.productos.filter((prod) => {
    const precio = Number(prod.precio) || 0;
    const nombre = (prod.nombre || '').toLowerCase();
    const desc = (prod.descripcion || '').toLowerCase();
    const pres = (prod.presentacion || '').toLowerCase();
    const subProd = obtenerSubcategoriaProducto(prod);
    const subNombre = (subProd?.nombre || '').toLowerCase();
    const q = state.busqueda.trim().toLowerCase();

    const pasaCategoria =
      state.categoriaActiva === 'todas' ||
      (categoriaSeleccionada ? perteneceACategoria(prod, categoriaSeleccionada) : false);

    const pasaSubcategoria =
      state.subcategoriaActiva === 'todas' ||
      (subcategoriaSeleccionada
        ? perteneceASubcategoria(prod, subcategoriaSeleccionada)
        : subNombre === String(state.subcategoriaActiva).toLowerCase().trim());

    const pasaPrecio = precio <= Number(state.precioMax);

    const coloresProd = obtenerColoresProducto(prod).map((c) => c.toLowerCase());
    const pasaColor =
      state.colorActivo === 'todos' ||
      coloresProd.includes(state.colorActivo.toLowerCase().trim());

    const pasaBusqueda =
      !q ||
      nombre.includes(q) ||
      desc.includes(q) ||
      pres.includes(q) ||
      subNombre.includes(q);
    const pasaNovedad = !state.soloNovedades || esNovedad(prod);
    const pasaFavorito = !state.soloFavoritos || esFavorito(prod.id);

    return (
      pasaCategoria &&
      pasaSubcategoria &&
      pasaPrecio &&
      pasaColor &&
      pasaBusqueda &&
      pasaNovedad &&
      pasaFavorito
    );
  });

  if (state.orden === 'precio-asc') {
    lista.sort((a, b) => (Number(a.precio) || 0) - (Number(b.precio) || 0));
  } else if (state.orden === 'precio-desc') {
    lista.sort((a, b) => (Number(b.precio) || 0) - (Number(a.precio) || 0));
  } else if (state.orden === 'nombre') {
    lista.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es'));
  } else {
    lista.sort((a, b) => {
      const ordDiff = (Number(a.orden) || 0) - (Number(b.orden) || 0);
      if (ordDiff !== 0) return ordDiff;
      return new Date(b.creado_en || 0) - new Date(a.creado_en || 0);
    });
  }

  return lista;
}

function asegurarEstilosPaginacion() {
  if (document.getElementById('camila-paginacion-css')) return;
  const style = document.createElement('style');
  style.id = 'camila-paginacion-css';
  style.textContent = `
    .catalog-pagination {
      grid-column: 1 / -1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 24px;
      padding: 14px 16px;
      border-radius: 14px;
      background: #fff9fc;
      border: 1px solid #f2d5e4;
    }
    .catalog-pagination--top {
      grid-column: auto;
      display: inline-flex;
      width: auto;
      margin-top: 0;
      margin-bottom: 0;
      margin-left: auto;
      justify-content: flex-end;
      padding: 5px 8px;
      border-radius: 12px;
      gap: 5px;
      position: relative;
      z-index: 2;
    }
    .catalog-pagination--top .catalog-pagination__controls {
      gap: 4px;
    }
    .catalog-pagination--top .catalog-pagination__btn {
      padding: 5px 8px;
      font-size: 0.78rem;
    }
    .catalog-toolbar-right-slot {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      flex: 1 1 auto;
      min-width: 0;
      margin-left: auto;
    }
    .catalog-toolbar-right-slot:empty {
      display: none;
    }
    .catalog-pagination__info {
      font-size: 0.9rem;
      color: #5a424d;
      font-weight: 500;
    }
    .catalog-pagination__controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .catalog-pagination__btn {
      padding: 8px 14px;
      border-radius: 999px;
      border: 1.5px solid #f8c6de;
      background: #fde8f2;
      color: #e41878;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .catalog-pagination__btn:hover:not(:disabled),
    .catalog-pagination__btn.is-active {
      background: #e41878;
      color: #ffffff;
      border-color: #e41878;
    }
    .catalog-pagination__btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  `;
  document.head.appendChild(style);
}

function alinearPaginacionSuperiorAlBordeDerecho() {
  if (!contenedorPaginacionSuperior) return;

  const referencia =
    seccionVistosRecientes && !seccionVistosRecientes.hidden
      ? seccionVistosRecientes
      : (els.grid || seccionVistosRecientes);

  contenedorPaginacionSuperior.style.transform = '';

  const pagEl =
    contenedorPaginacionSuperior.querySelector('.catalog-pagination--top') ||
    contenedorPaginacionSuperior;

  if (!referencia || !pagEl) return;

  const rectRef = referencia.getBoundingClientRect();
  const rectPag = pagEl.getBoundingClientRect();

  if (rectRef.width <= 0 || rectPag.width <= 0) return;

  const diferenciaDerecha = Math.round(rectRef.right - rectPag.right);
  if (Math.abs(diferenciaDerecha) > 1) {
    contenedorPaginacionSuperior.style.transform = `translateX(${diferenciaDerecha}px)`;
  }
}

function asegurarContenedorPaginacionSuperior() {
  const barraBusquedaOrden =
    els.selectOrden?.closest('.catalog-toolbar, .toolbar, .search-sort-bar, .filters-top, .catalogo-toolbar, .row, .flex') ||
    els.inputBuscar?.parentElement?.parentElement ||
    els.selectOrden?.parentElement?.parentElement;

  if (barraBusquedaOrden) {
    if (!contenedorPaginacionSuperior) {
      contenedorPaginacionSuperior = document.createElement('div');
      contenedorPaginacionSuperior.id = 'paginacion-superior';
      contenedorPaginacionSuperior.className = 'catalog-toolbar-right-slot';
      barraBusquedaOrden.appendChild(contenedorPaginacionSuperior);
    } else if (contenedorPaginacionSuperior.parentElement !== barraBusquedaOrden) {
      barraBusquedaOrden.appendChild(contenedorPaginacionSuperior);
    }
    return contenedorPaginacionSuperior;
  }

  if (!els.grid) return null;
  if (!contenedorPaginacionSuperior) {
    contenedorPaginacionSuperior = document.createElement('div');
    contenedorPaginacionSuperior.id = 'paginacion-superior';
    contenedorPaginacionSuperior.className = 'catalog-toolbar-right-slot';
    els.grid.insertAdjacentElement('beforebegin', contenedorPaginacionSuperior);
  }
  return contenedorPaginacionSuperior;
}

function construirControlesPaginacionHtml(paginaActual, totalPaginas, { superior = false } = {}) {
  if (totalPaginas <= 1) return '';
  const extraClase = superior ? ' catalog-pagination--top' : '';
  const infoHtml = superior
    ? ''
    : `<span class="catalog-pagination__info">Mostrando ${((paginaActual - 1) * ITEMS_POR_PAGINA) + 1}–${Math.min(paginaActual * ITEMS_POR_PAGINA, state.productos.length)} de ${state.productos.length} artículos · Página ${paginaActual} de ${totalPaginas}</span>`;

  return `
    <nav class="catalog-pagination${extraClase}" aria-label="${superior ? 'Paginación superior de productos' : 'Paginación de productos'}">
      ${infoHtml}
      <div class="catalog-pagination__controls">
        <button
          type="button"
          class="catalog-pagination__btn"
          data-pagina="${paginaActual - 1}"
          ${paginaActual <= 1 ? 'disabled' : ''}
        >
          ← Anterior
        </button>
        ${Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map((numPag) => `
          <button
            type="button"
            class="catalog-pagination__btn ${numPag === paginaActual ? 'is-active' : ''}"
            data-pagina="${numPag}"
            aria-current="${numPag === paginaActual ? 'page' : 'false'}"
          >
            ${numPag}
          </button>
        `).join('')}
        <button
          type="button"
          class="catalog-pagination__btn"
          data-pagina="${paginaActual + 1}"
          ${paginaActual >= totalPaginas ? 'disabled' : ''}
        >
          Siguiente página →
        </button>
      </div>
    </nav>
  `;
}

function vincularEventosPaginacion(contenedor, totalPaginas) {
  if (!contenedor) return;
  contenedor.querySelectorAll('.catalog-pagination__btn[data-pagina]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const destino = Number(btn.dataset.pagina) || 1;
      if (destino < 1 || destino > totalPaginas || destino === state.paginaActual) return;
      state.paginaActual = destino;
      renderCatalogo();
      document.getElementById('catalogo-seccion')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  });
}

function renderCatalogo() {
  if (!els.grid) return;
  asegurarEstilosPaginacion();
  const topPagContainer = asegurarContenedorPaginacionSuperior();

  const filtrados = filtrarYOrdenar();
  actualizarEstadoBotonesFiltro();

  const totalItems = filtrados.length;
  const totalPaginas = Math.max(1, Math.ceil(totalItems / ITEMS_POR_PAGINA));
  if (state.paginaActual > totalPaginas) {
    state.paginaActual = totalPaginas;
  }
  if (state.paginaActual < 1) {
    state.paginaActual = 1;
  }

  const inicioIdx = (state.paginaActual - 1) * ITEMS_POR_PAGINA;
  const finIdx = Math.min(inicioIdx + ITEMS_POR_PAGINA, totalItems);
  const paginaItems = filtrados.slice(inicioIdx, finIdx);

  if (topPagContainer) {
    if (totalPaginas > 1 && totalItems > 0) {
      topPagContainer.innerHTML = construirControlesPaginacionHtml(state.paginaActual, totalPaginas, { superior: true });
      vincularEventosPaginacion(topPagContainer, totalPaginas);
      requestAnimationFrame(() => {
        alinearPaginacionSuperiorAlBordeDerecho();
      });
    } else {
      topPagContainer.style.transform = '';
      topPagContainer.innerHTML = '';
    }
  }

  if (els.contadorResultados) {
    const sufijo = state.soloFavoritos ? ' en favoritos' : '';
    const rangoTexto = totalItems > ITEMS_POR_PAGINA
      ? ` (mostrando ${inicioIdx + 1}–${finIdx} de ${totalItems}, pág. ${state.paginaActual}/${totalPaginas})`
      : '';
    els.contadorResultados.textContent = `${totalItems} ${totalItems === 1 ? 'producto encontrado' : 'productos encontrados'}${sufijo}${rangoTexto}`;
  }

  if (!filtrados.length) {
    const mensajeVacio = state.soloFavoritos
      ? 'Aún no tienes accesorios guardados en favoritos.'
      : 'No encontramos accesorios con esos filtros.';

    els.grid.innerHTML = `
      <div class="empty-state">
        <p>${mensajeVacio}</p>
        <button type="button" class="btn-clear-filters" id="btn-empty-reset" style="margin-top:12px;">
          Restablecer filtros
        </button>
      </div>
    `;
    document.getElementById('btn-empty-reset')?.addEventListener('click', () => {
      els.btnLimpiar?.click();
    });
    return;
  }

  const paginacionHtml = totalPaginas > 1 ? `
    <nav class="catalog-pagination" aria-label="Paginación de productos">
      <span class="catalog-pagination__info">
        Mostrando ${inicioIdx + 1}–${finIdx} de ${totalItems} artículos · Página ${state.paginaActual} de ${totalPaginas}
      </span>
      <div class="catalog-pagination__controls">
        <button
          type="button"
          class="catalog-pagination__btn"
          data-pagina="${state.paginaActual - 1}"
          ${state.paginaActual <= 1 ? 'disabled' : ''}
        >
          ← Anterior
        </button>
        ${Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map((numPag) => `
          <button
            type="button"
            class="catalog-pagination__btn ${numPag === state.paginaActual ? 'is-active' : ''}"
            data-pagina="${numPag}"
            aria-current="${numPag === state.paginaActual ? 'page' : 'false'}"
          >
            ${numPag}
          </button>
        `).join('')}
        <button
          type="button"
          class="catalog-pagination__btn"
          data-pagina="${state.paginaActual + 1}"
          ${state.paginaActual >= totalPaginas ? 'disabled' : ''}
        >
          Siguiente página →
        </button>
      </div>
    </nav>
  ` : '';

  els.grid.innerHTML = paginaItems.map((prod) => {
    const imgUrl = prod.imagen_url || 'https://via.placeholder.com/400x400?text=Camila+Accesorios';
    const precioTexto = formatearPrecioTarjeta(prod);
    const favActivo = esFavorito(prod.id);
    const estadoInfo = obtenerInfoEstadoProducto(prod.estado);

    return `
      <article class="product-card" data-id="${prod.id}" data-estado="${estadoInfo.valor}">
        <div class="product-card__media">
          <span class="badge-estado ${estadoInfo.clase}">${estadoInfo.etiqueta}</span>
          ${esNovedad(prod) ? `<span class="badge-novedad">Novedad</span>` : ''}
          <button
            type="button"
            class="product-card__fav ${favActivo ? 'is-active' : ''}"
            data-toggle-fav="${prod.id}"
            aria-label="${favActivo ? 'Quitar de favoritos' : 'Guardar en favoritos'}"
            aria-pressed="${favActivo}"
            title="${favActivo ? 'Quitar de favoritos' : 'Guardar en favoritos'}"
          >
            ${favActivo ? '♥' : '♡'}
          </button>
          <img src="${imgUrl}" alt="${prod.nombre}" loading="lazy" />
        </div>
        <h3 class="product-card__title">${prod.nombre}</h3>
        <p class="product-card__price">${precioTexto}</p>
        <div class="product-card__actions">
          <button type="button" class="product-card__quick-add" data-agregar-rapido="${prod.id}">
            + Agregar
          </button>
          <button type="button" class="product-card__link" data-ver-detalle="${prod.id}">
            Ver detalle
          </button>
        </div>
      </article>
    `;
  }).join('');

  els.grid.querySelectorAll('[data-toggle-fav]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prod = state.productos.find((p) => String(p.id) === String(btn.dataset.toggleFav));
      if (prod) alternarFavorito(prod);
    });
  });

  els.grid.querySelectorAll('[data-agregar-rapido]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prod = state.productos.find((p) => String(p.id) === String(btn.dataset.agregarRapido));
      if (prod) agregarProductoRapido(prod, 1);
    });
  });

  els.grid.querySelectorAll('[data-ver-detalle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = state.productos.find((p) => String(p.id) === String(btn.dataset.verDetalle));
      if (prod) abrirDetalle(prod);
    });
  });

  if (paginacionHtml) {
    els.grid.insertAdjacentHTML('beforeend', paginacionHtml);
    vincularEventosPaginacion(els.grid, totalPaginas);
  }
}

function abrirDetalle(prod) {
  asegurarEstilosSelectoresDetalle();
  inicializarControlesFavoritosYRecientes();
  state.productoSeleccionado = prod;
  if (els.detalleImg) {
    els.detalleImg.src = prod.imagen_url || 'https://via.placeholder.com/400x400?text=Camila+Accesorios';
    els.detalleImg.alt = prod.nombre;
  }
  if (els.detalleCat) els.detalleCat.textContent = obtenerNombreCategoria(prod);
  if (els.detalleTitulo) els.detalleTitulo.textContent = prod.nombre;
  if (els.detalleDesc) els.detalleDesc.textContent = prod.descripcion || 'Accesorio artesanal hecho con dedicación.';

  renderSelectoresEnDetalle(prod);
  actualizarControlesFavoritosUI();
  if (els.modalDetalle) els.modalDetalle.hidden = false;
  registrarProductoVisto(prod);
}

function actualizarEstadoMenu(seccionActiva) {
  document.querySelectorAll('.nav-menu .nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const esNovedadLink = link.id === 'nav-novedades';
    let activa = false;

    if (seccionActiva === 'inicio') {
      activa = href === '#inicio' || href === '#banner-inicio' || link.id === 'nav-inicio';
    } else if (seccionActiva === 'novedades') {
      activa = esNovedadLink;
    } else if (seccionActiva === 'catalogo') {
      activa = href === '#catalogo-seccion' && !esNovedadLink;
    } else if (seccionActiva === 'contacto') {
      activa = href === '#contacto-seccion';
    }

    link.classList.toggle('is-active', activa);
  });
}

function mostrarCatalogoCompleto({ scroll = true } = {}) {
  state.soloNovedades = false;
  state.soloFavoritos = false;
  state.categoriaActiva = 'todas';
  state.subcategoriaActiva = 'todas';
      state.paginaActual = 1;
  actualizarControlesFavoritosUI();
  renderCategorias();
  renderSubcategorias();
  renderCatalogo();
  renderizarVistosRecientes();
  actualizarEstadoMenu('catalogo');

  if (scroll) {
    document.getElementById('catalogo-seccion')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}

els.cerrarDetalle?.addEventListener('click', () => {
  if (els.modalDetalle) els.modalDetalle.hidden = true;
});

els.modalDetalle?.addEventListener('click', (e) => {
  if (e.target === els.modalDetalle) els.modalDetalle.hidden = true;
});

els.detalleAgregar?.addEventListener('click', () => {
  if (!state.productoSeleccionado) return;
  const sel = obtenerSeleccionActualDetalle();
  agregarProductoRapido(state.productoSeleccionado, 1, sel);
  if (els.modalDetalle) els.modalDetalle.hidden = true;
  if (els.drawerBolsa) els.drawerBolsa.hidden = false;
});

els.btnAbrirBolsa?.addEventListener('click', () => {
  renderizarBolsa();
  if (els.drawerBolsa) els.drawerBolsa.hidden = false;
});

els.cerrarBolsa?.addEventListener('click', () => {
  if (els.drawerBolsa) els.drawerBolsa.hidden = true;
});

els.drawerBolsa?.addEventListener('click', (e) => {
  if (e.target === els.drawerBolsa) els.drawerBolsa.hidden = true;
});

els.btnEnviarWhatsapp?.addEventListener('click', () => {
  const items = leerBolsa();
  if (!items.length) return;

  const lineas = items.map((i) => {
    const cant = Number(i.cantidad) || 1;
    const precioUnit = Number(i.precio) || 0;
    const subtotalItem = precioUnit * cant;
    const prefijo = i.es_desde ? 'Desde ' : '';
    const presTexto = i.presentacion
      ? ` [${prefijo}${formatearPrecio(precioUnit)} x ${i.presentacion}]`
      : ` [${prefijo}${formatearPrecio(precioUnit)} c/u]`;
    const colorTexto = i.color ? `\n  Color: ${i.color}` : '';
    const imgUrl = String(i.imagen || i.imagen_url || i.foto || '').trim();
    const lineaFoto = /^https?:\/\//i.test(imgUrl) ? `\n  Foto: ${imgUrl}` : '';
    return `• ${cant}x ${i.nombre}${presTexto}${colorTexto} → ${formatearPrecio(subtotalItem)}${lineaFoto}`;
  });

  const total = items.reduce((acc, i) => acc + (Number(i.precio) || 0) * (Number(i.cantidad) || 1), 0);
  const texto = `${state.mensajeBaseWa || 'Hola Camila Accesorios, deseo realizar el siguiente pedido:'}\n\n${lineas.join('\n\n')}\n\nTotal estimado: ${formatearPrecio(total)}`;

  window.open(construirUrlWhatsApp(texto), '_blank', 'noopener,noreferrer');
  vaciarBolsa();
  mostrarAvisoRapido('Pedido enviado por WhatsApp. Tu bolsa ahora está en 0.');
});

els.selectSubcategoria?.addEventListener('change', (e) => {
  state.subcategoriaActiva = e.target.value;
      state.paginaActual = 1;
  if (state.subcategoriaActiva !== 'todas') {
    const subObj = state.subcategorias.find((s) => String(s.id) === String(state.subcategoriaActiva));
    if (subObj?.categoria_id) {
      state.categoriaActiva = String(subObj.categoria_id);
    }
  }
  renderCategorias();
  renderCatalogo();
  renderizarVistosRecientes();
});

els.rangoPrecio?.addEventListener('input', (e) => {
  state.precioMax = Number(e.target.value);
      state.paginaActual = 1;
  if (els.valorPrecio) {
    els.valorPrecio.textContent = formatearPrecio(state.precioMax);
  }
  renderCatalogo();
});

els.selectColor?.addEventListener('change', (e) => {
  state.colorActivo = e.target.value;
      state.paginaActual = 1;
  renderCatalogo();
});

els.inputBuscar?.addEventListener('input', (e) => {
  state.busqueda = e.target.value;
      state.paginaActual = 1;
  renderCatalogo();
});

els.selectOrden?.addEventListener('change', (e) => {
  state.orden = e.target.value;
      state.paginaActual = 1;
  renderCatalogo();
});

document.querySelectorAll('.nav-menu .nav-link').forEach((link) => {
  const href = link.getAttribute('href') || '';
  const esNovedadLink = link.id === 'nav-novedades';

  if (esNovedadLink) {
    link.addEventListener('click', () => {
      state.soloNovedades = true;
      state.soloFavoritos = false;
      state.paginaActual = 1;
      actualizarControlesFavoritosUI();
      renderCatalogo();
      renderizarVistosRecientes();
      actualizarEstadoMenu('novedades');
    });
  } else if (href === '#catalogo-seccion') {
    link.addEventListener('click', () => {
      mostrarCatalogoCompleto({ scroll: true });
    });
  } else if (href === '#inicio' || href === '#banner-inicio' || link.id === 'nav-inicio') {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      state.soloNovedades = false;
      state.soloFavoritos = false;
      actualizarControlesFavoritosUI();
      renderCatalogo();
      renderizarVistosRecientes();
      actualizarEstadoMenu('inicio');
      const destinoBanner = document.getElementById('banner-inicio') || document.querySelector('.hero');
      if (destinoBanner) {
        destinoBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      try {
        history.replaceState(null, '', '#banner-inicio');
      } catch (_) {}
    });
  } else if (href === '#contacto-seccion') {
    link.addEventListener('click', () => {
      actualizarEstadoMenu('contacto');
    });
  }
});

document.querySelector('.hero__box a[href="#catalogo-seccion"]')?.addEventListener('click', () => {
  mostrarCatalogoCompleto({ scroll: true });
});

els.btnLimpiar?.addEventListener('click', () => {
  const maxReset = Number(els.rangoPrecio?.max) || 100;

  state.categoriaActiva = 'todas';
  state.subcategoriaActiva = 'todas';
  state.colorActivo = 'todos';
  state.busqueda = '';
  state.orden = 'recientes';
  state.soloNovedades = false;
  state.soloFavoritos = false;
  state.precioMax = maxReset;

  if (els.rangoPrecio) els.rangoPrecio.value = String(maxReset);
  if (els.valorPrecio) els.valorPrecio.textContent = formatearPrecio(maxReset);
  if (els.selectSubcategoria) els.selectSubcategoria.value = 'todas';
  if (els.selectColor) els.selectColor.value = 'todos';
  if (els.inputBuscar) els.inputBuscar.value = '';
  if (els.selectOrden) els.selectOrden.value = 'recientes';

  actualizarControlesFavoritosUI();
  renderCategorias();
  renderSubcategorias();
  renderCatalogo();
  renderizarVistosRecientes();
  actualizarEstadoMenu('catalogo');
});

function inicializarLupaDetalle(nivelZoom = 2.4) {
  const img = els.detalleImg;
  if (!img) return;

  const contenedor = img.parentElement;
  if (contenedor && getComputedStyle(contenedor).position === 'static') {
    contenedor.style.position = 'relative';
  }

  let lupaActiva = false;

  const btnLupa = document.createElement('button');
  btnLupa.type = 'button';
  btnLupa.className = 'btn-toggle-lupa';
  btnLupa.setAttribute('aria-label', 'Activar o desactivar lupa');
  btnLupa.setAttribute('title', 'Activar o desactivar lupa');
  btnLupa.setAttribute('aria-pressed', 'false');
  btnLupa.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  `;

  if (contenedor) {
    contenedor.appendChild(btnLupa);
  } else {
    img.insertAdjacentElement('afterend', btnLupa);
  }

  const lente = document.createElement('div');
  lente.className = 'lupa-detalle-lente';
  document.body.appendChild(lente);

  const ocultarLente = () => {
    lente.style.display = 'none';
  };

  const desactivarLupa = () => {
    lupaActiva = false;
    btnLupa.classList.remove('is-active');
    btnLupa.setAttribute('aria-pressed', 'false');
    img.style.cursor = '';
    ocultarLente();
  };

  const activarLupa = () => {
    lupaActiva = true;
    btnLupa.classList.add('is-active');
    btnLupa.setAttribute('aria-pressed', 'true');
    img.style.cursor = 'zoom-in';
  };

  btnLupa.addEventListener('click', (e) => {
    e.stopPropagation();
    if (lupaActiva) {
      desactivarLupa();
    } else {
      activarLupa();
    }
  });

  img.addEventListener('mouseenter', () => {
    if (!lupaActiva || !img.src) return;
    lente.style.backgroundImage = `url("${img.src}")`;
    lente.style.display = 'block';
  });

  img.addEventListener('mousemove', (e) => {
    if (!lupaActiva) return;

    const rect = img.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      ocultarLente();
      return;
    }

    if (!lente.style.backgroundImage) {
      lente.style.backgroundImage = `url("${img.src}")`;
    }

    lente.style.left = `${e.clientX}px`;
    lente.style.top = `${e.clientY}px`;
    lente.style.display = 'block';
    lente.style.backgroundSize = `${rect.width * nivelZoom}px ${rect.height * nivelZoom}px`;

    const radio = lente.offsetWidth / 2;
    const bgX = -(x * nivelZoom - radio);
    const bgY = -(y * nivelZoom - radio);
    lente.style.backgroundPosition = `${bgX}px ${bgY}px`;
  });

  img.addEventListener('mouseleave', ocultarLente);
  els.cerrarDetalle?.addEventListener('click', desactivarLupa);
  els.modalDetalle?.addEventListener('click', (e) => {
    if (e.target === els.modalDetalle) desactivarLupa();
  });
}

function inicializarVisorImagenAmpliada() {
  const img = els.detalleImg;
  if (!img) return;

  const overlay = document.createElement('div');
  overlay.className = 'visor-imagen-ampliada';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Imagen ampliada del producto');

  const btnCerrar = document.createElement('button');
  btnCerrar.type = 'button';
  btnCerrar.className = 'visor-imagen-ampliada__cerrar';
  btnCerrar.setAttribute('aria-label', 'Cerrar imagen ampliada');
  btnCerrar.setAttribute('title', 'Cerrar');
  btnCerrar.innerHTML = '&times;';

  const imgAmpliada = document.createElement('img');
  imgAmpliada.className = 'visor-imagen-ampliada__img';
  imgAmpliada.alt = '';

  overlay.appendChild(btnCerrar);
  overlay.appendChild(imgAmpliada);
  document.body.appendChild(overlay);

  const abrirVisor = () => {
    if (!img.src) return;
    imgAmpliada.src = img.src;
    imgAmpliada.alt = img.alt || 'Vista ampliada';
    overlay.classList.add('is-open');
  };

  const cerrarVisor = () => {
    overlay.classList.remove('is-open');
    imgAmpliada.src = '';
  };

  img.addEventListener('click', (e) => {
    if (e.target.closest('.btn-toggle-lupa')) return;
    abrirVisor();
  });

  imgAmpliada.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  btnCerrar.addEventListener('click', (e) => {
    e.stopPropagation();
    cerrarVisor();
  });

  overlay.addEventListener('click', cerrarVisor);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      cerrarVisor();
    }
  });
}

cargarDatos();
inicializarLupaDetalle(2.4);
inicializarVisorImagenAmpliada();

window.addEventListener('resize', () => {
  alinearPaginacionSuperiorAlBordeDerecho();
});
