import { supabase } from './supabase.js';
import { requerirSesionActiva, logout } from './auth.js';

const BUCKET_MEDIA = 'camila-media';
const PLACEHOLDER_PREVIEW = 'https://via.placeholder.com/400x400/fdf2f7/7a1252?text=Vista+previa';
const STORAGE_COTIZACIONES = 'camila_admin_cotizaciones_v1';
const STORAGE_PRESENTACION = 'camila_presentacion_tienda_v1';
const STORAGE_COLORES = 'camila_colores_tienda_v1';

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
  boton_hover_borde: '#e41878',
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
  azul: '#0000ff',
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

const PALETA_NOMBRES_REFERENCIA = [
  { nombre: 'Rojo', hex: '#dc2626' },
  { nombre: 'Dorado', hex: '#d4af37' },
  { nombre: 'Amarillo', hex: '#eab308' },
  { nombre: 'Rosado', hex: '#f472b6' },
  { nombre: 'Rosa Pastel', hex: '#fbcfe8' },
  { nombre: 'Rosa Borde', hex: '#f8c6de' },
  { nombre: 'Fucsia', hex: '#e41878' },
  { nombre: 'Celeste', hex: '#38bdf8' },
  { nombre: 'Azul', hex: '#0000ff' },
  { nombre: 'Azul Marino', hex: '#1e3a8a' },
  { nombre: 'Blanco', hex: '#ffffff' },
  { nombre: 'Negro', hex: '#1f1b24' },
  { nombre: 'Verde', hex: '#16a34a' },
  { nombre: 'Verde Menta', hex: '#34d399' },
  { nombre: 'Morado', hex: '#9333ea' },
  { nombre: 'Lila', hex: '#c084fc' },
  { nombre: 'Naranja', hex: '#f97316' },
  { nombre: 'Coral', hex: '#fb7185' },
  { nombre: 'Turquesa', hex: '#14b8a6' },
  { nombre: 'Vino', hex: '#881337' },
  { nombre: 'Marrón', hex: '#78350f' },
  { nombre: 'Beige', hex: '#e7dcc8' },
  { nombre: 'Gris', hex: '#6b7280' }
];

const CAMPOS_COLOR_TIENDA = [
  { inputId: 'clr-btn-fondo', selectId: 'select-clr-btn-fondo', swatchId: 'swatch-clr-btn-fondo', key: 'boton_fondo' },
  { inputId: 'clr-btn-texto', selectId: 'select-clr-btn-texto', swatchId: 'swatch-clr-btn-texto', key: 'boton_texto' },
  { inputId: 'clr-btn-borde', selectId: 'select-clr-btn-borde', swatchId: 'swatch-clr-btn-borde', key: 'boton_borde' },
  { inputId: 'clr-btn-hover-borde', selectId: 'select-clr-btn-hover-borde', swatchId: 'swatch-clr-btn-hover-borde', key: 'boton_hover_borde' },
  { inputId: 'clr-btn-hover-fondo', selectId: 'select-clr-btn-hover-fondo', swatchId: 'swatch-clr-btn-hover-fondo', key: 'boton_hover_fondo' },
  { inputId: 'clr-btn-hover-texto', selectId: 'select-clr-btn-hover-texto', swatchId: 'swatch-clr-btn-hover-texto', key: 'boton_hover_texto' },
  { inputId: 'clr-borde-disponible', selectId: 'select-clr-borde-disponible', swatchId: 'swatch-clr-borde-disponible', key: 'borde_disponible' },
  { inputId: 'clr-borde-pedido', selectId: 'select-clr-borde-pedido', swatchId: 'swatch-clr-borde-pedido', key: 'borde_pedido' },
  { inputId: 'clr-borde-agotado', selectId: 'select-clr-borde-agotado', swatchId: 'swatch-clr-borde-agotado', key: 'borde_agotado' }
];

let perfilActual = null;
let categoriasCache = [];
let productosCache = [];
let usuariosCache = [];
let cotizacionesCache = [];
let coloresBDCache = [];
let presentacionesBDCache = [];
let presentacionesProductoDraft = [];
let coloresProductoDraft = [];
let presentacionCache = { ...PRESENTACION_POR_DEFECTO };
let coloresTiendaCache = { ...COLORES_POR_DEFECTO };
let toastAdminTimer = null;
let edicionRapidaActiva = false;
let monedaSimboloCache = 'S/';
let nombreMarcaCache = 'Camila Accesorios';
let lemaMarcaCache = '';
let whatsappMarcaCache = '';
let logoUrlCache = 'img/logo.jpeg';
let previewObjectUrl = null;
const itemsCotizacionSeleccionados = new Map();
let detalleEditadoManualmente = false;
let montoEditadoManualmente = false;
let descuentoEditadoManualmente = false;
let hexEditadoManualmente = false;
let nombreColorEditadoManualmente = false;
let editandoColorId = null;
let editandoPresentacionId = null;

// Paginación del Listado de productos en admin (cada 100 artículos)
const ITEMS_POR_PAGINA_ADMIN = 50;
let paginaActualProductosAdmin = 1;

function inyectarEstilosPaginacionAdmin() {
  if (document.getElementById('estilos-paginacion-productos-admin')) return;
  const style = document.createElement('style');
  style.id = 'estilos-paginacion-productos-admin';
  style.textContent = `
    .admin-products-pagination-slot {
      width: 100%;
    }
    .admin-products-pagination {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 14px;
      background: #fff9fc;
      border: 1px solid #f4cde1;
      font-size: 0.86rem;
      box-sizing: border-box;
    }
    .admin-products-pagination--top {
      margin: 12px 0 14px;
    }
    .admin-products-pagination--bottom {
      margin: 14px 0 8px;
    }
    .admin-products-pagination__info {
      color: #5b5266;
      font-weight: 500;
    }
    .admin-products-pagination__controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-left: auto;
    }
    .admin-products-pagination__btn {
      padding: 6px 13px;
      border-radius: 999px;
      border: 1px solid #f5bedb;
      background: #fde8f2;
      color: #e41878;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      line-height: 1.25;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .admin-products-pagination__btn:hover:not(:disabled) {
      background: #fbd3e6;
      color: #c81167;
      border-color: #e41878;
    }
    .admin-products-pagination__btn.is-active,
    .admin-products-pagination__btn.is-active:hover:not(:disabled),
    .admin-products-pagination__btn[aria-current="page"],
    .admin-products-pagination__btn[aria-current="page"]:hover:not(:disabled) {
      background: #e41878;
      color: #ffffff;
      border-color: #e41878;
      box-shadow: 0 2px 8px rgba(228, 24, 120, 0.28);
    }
    .admin-products-pagination__btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    @media (max-width: 640px) {
      .admin-products-pagination {
        flex-direction: column;
        align-items: stretch;
      }
      .admin-products-pagination__controls {
        margin-left: 0;
        justify-content: center;
      }
    }
  `;
  document.head.appendChild(style);
}

function asegurarContenedoresPaginacionProductosAdmin(tablaEl) {
  if (!tablaEl) return { topSlot: null, bottomSlot: null };

  let topSlot = document.getElementById('paginacion-productos-admin-top');
  let bottomSlot = document.getElementById('paginacion-productos-admin-bottom');

  if (!topSlot && tablaEl.parentElement) {
    topSlot = document.createElement('div');
    topSlot.id = 'paginacion-productos-admin-top';
    topSlot.className = 'admin-products-pagination-slot';
    tablaEl.parentElement.insertBefore(topSlot, tablaEl);
  }

  if (!bottomSlot && tablaEl.parentElement) {
    bottomSlot = document.createElement('div');
    bottomSlot.id = 'paginacion-productos-admin-bottom';
    bottomSlot.className = 'admin-products-pagination-slot';
    tablaEl.insertAdjacentElement('afterend', bottomSlot);
  }

  return { topSlot, bottomSlot };
}

function obtenerProductosFiltradosAdmin() {
  const inputBuscador = document.getElementById('admin-buscador');
  const termino = obtenerTextoBusqueda(inputBuscador?.value || '');
  if (!termino) return productosCache;

  return productosCache.filter((p) => {
    const catNombre = obtenerNombreCategoriaProducto(p);
    const coloresTxt = normalizarListaColoresProducto(p).join(' ');
    const presTxt = normalizarListaPresentacionesProducto(p).map((it) => it.presentacion).join(' ');
    const estadoTxt = obtenerInfoEstadoProducto(p.estado).etiqueta;
    const textoFila = obtenerTextoBusqueda(
      `${p.nombre || ''} ${p.descripcion || ''} ${p.color || ''} ${coloresTxt} ${presTxt} ${catNombre} ${estadoTxt}`
    );
    return textoFila.includes(termino);
  });
}

function construirBarraPaginacionProductosAdmin(posicion, inicioIdx, finIdx, totalItems, paginaActual, totalPaginas) {
  if (totalItems <= 0 || totalPaginas <= 1) return '';
  const clasePos = posicion === 'top' ? 'admin-products-pagination--top' : 'admin-products-pagination--bottom';
  const etiqueta = posicion === 'top' ? 'Paginación superior de productos' : 'Paginación inferior de productos';

  return `
    <nav class="admin-products-pagination ${clasePos}" data-admin-prod-pag="${posicion}" aria-label="${etiqueta}">
      <span class="admin-products-pagination__info">
        Mostrando ${inicioIdx + 1}–${finIdx} de ${totalItems} artículos · Página ${paginaActual} de ${totalPaginas}
      </span>
      <div class="admin-products-pagination__controls">
        <button
          type="button"
          class="admin-products-pagination__btn"
          data-admin-prod-page="${paginaActual - 1}"
          ${paginaActual <= 1 ? 'disabled' : ''}
        >
          ← Anterior
        </button>
        ${Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map((numPag) => {
          const esActiva = Number(numPag) === Number(paginaActual);
          const estiloFucsiaActivo = esActiva
            ? 'background-color:#e41878;color:#ffffff;border-color:#e41878;'
            : '';
          return `
          <button
            type="button"
            class="admin-products-pagination__btn ${esActiva ? 'is-active' : ''}"
            style="${estiloFucsiaActivo}"
            data-admin-prod-page="${numPag}"
            aria-current="${esActiva ? 'page' : 'false'}"
          >
            ${numPag}
          </button>
        `;
        }).join('')}
        <button
          type="button"
          class="admin-products-pagination__btn"
          data-admin-prod-page="${paginaActual + 1}"
          ${paginaActual >= totalPaginas ? 'disabled' : ''}
        >
          Siguiente página →
        </button>
      </div>
    </nav>
  `;
}

function vincularEventosPaginacionProductosAdmin(controlesRoot, totalPaginas) {
  if (!controlesRoot) return;
  controlesRoot.querySelectorAll('[data-admin-prod-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const destino = Number(btn.dataset.adminProdPage) || 1;
      if (destino < 1 || destino > totalPaginas || destino === paginaActualProductosAdmin) return;
      paginaActualProductosAdmin = destino;
      renderTablaProductos();
      const topSlot = document.getElementById('paginacion-productos-admin-top');
      const tabla = document.getElementById('tbody-productos')?.closest('table');
      (topSlot || tabla)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}

function inyectarEstilosSelectorColorProducto() {
  if (document.getElementById('estilos-color-producto-multi')) return;
  const style = document.createElement('style');
  style.id = 'estilos-color-producto-multi';
  style.textContent = `
    .prod-row-cat-subcat {
      grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
    }
    .prod-row-cat-subcat label {
      white-space: nowrap;
    }
    @media (max-width: 600px) {
      .prod-row-cat-subcat {
        grid-template-columns: 1fr;
      }
    }
    .nuevo-color-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }
    .nuevo-color-row input {
      flex: 1 1 auto;
      min-width: 0;
      margin: 0 !important;
    }
    .nuevo-color-row .color-swatch-circle {
      flex: 0 0 auto;
      margin: 0;
    }
    .prod-row-color-add {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
      align-items: center;
      margin-bottom: 10px;
    }
    .prod-color-input-wrap {
      display: flex;
      align-items: center;
      gap: 9px;
      background: #fff;
      border: 1px solid var(--border, #ebd8e3);
      border-radius: 12px;
      padding: 0 12px;
      min-height: 42px;
    }
    .prod-color-input-wrap:focus-within {
      border-color: var(--primary, #e41878);
      box-shadow: 0 0 0 3px rgba(228, 24, 120, 0.12);
    }
    .prod-color-input-wrap input {
      border: none !important;
      box-shadow: none !important;
      padding: 9px 0 !important;
      margin: 0 !important;
      width: 100%;
      background: transparent;
    }
    .prod-color-swatch-live {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1.5px solid rgba(31, 27, 36, 0.22);
      flex-shrink: 0;
      transition: background-color 0.15s ease, transform 0.15s ease;
    }
    .prod-color-swatch-live.has-color {
      transform: scale(1.06);
    }
    .prod-color-chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 10px;
      border-radius: 999px;
      background: var(--primary-soft, #fde8f2);
      border: 1px solid var(--primary-border, #f8c6de);
      font-size: 0.84rem;
    }
    .prod-color-chip__circle {
      width: 15px;
      height: 15px;
      border-radius: 50%;
      border: 1.5px solid rgba(31, 27, 36, 0.25);
      flex-shrink: 0;
    }
    .cat-sub-row td:first-child {
      padding-left: 26px;
    }
    .cat-tree-branch {
      color: var(--primary, #e41878);
      font-weight: 700;
      margin-right: 6px;
    }
    .cat-parent-pill {
      display: inline-block;
      margin-left: 6px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      background: var(--primary-soft, #fde8f2);
      color: var(--primary, #e41878);
      border: 1px solid var(--primary-border, #f8c6de);
      vertical-align: middle;
    }
    .cat-bloque-seccion {
      margin-top: 8px;
    }
    .cat-campos-contenedor {
      display: flex;
      flex-direction: column;
      background: var(--surface, #ffffff);
      border: 1px solid var(--border, #ebd8e3);
      border-radius: 14px;
      padding: 16px;
    }
    .cat-bloque-titulo {
      margin: 0 0 10px;
      font-size: 1rem;
    }
    .cat-bloque-divisor {
      border: 0;
      border-top: 1px solid var(--border, #ebd8e3);
      margin: 18px 0;
    }
    .cot-picker-row {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
      padding: 10px 12px;
      border-bottom: 1px solid var(--border, #ebd8e3);
      transition: background-color 0.15s ease;
    }
    .cot-picker-row:last-child {
      border-bottom: none;
    }
    .cot-picker-row.is-selected {
      background-color: var(--primary-soft, #fde8f2);
      border-radius: 10px;
    }
    .cot-picker-main {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .cot-picker-options {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-left: 26px;
      padding-top: 2px;
    }
    .cot-picker-pres-group {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .cot-pres-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border, #ebd8e3);
      background: #ffffff;
      color: var(--text, #1f1b24);
      font-size: 0.78rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .cot-pres-pill:hover {
      border-color: var(--primary, #e41878);
    }
    .cot-pres-pill.is-active {
      border-color: var(--primary, #e41878);
      background: #ffffff;
      color: var(--primary, #e41878);
      font-weight: 700;
      box-shadow: 0 0 0 2px rgba(228, 24, 120, 0.14);
    }
    .cot-pres-pill__dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 1.5px solid currentColor;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      line-height: 1;
    }
    .cot-pres-pill.is-active .cot-pres-pill__dot {
      background: var(--primary, #e41878);
      color: #ffffff;
      border-color: var(--primary, #e41878);
    }
    .cot-picker-colors-group {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
    }
    .cot-color-dot-btn {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 2px solid rgba(31, 27, 36, 0.22);
      padding: 0;
      cursor: pointer;
      position: relative;
      transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
    }
    .cot-color-dot-btn:hover {
      transform: scale(1.1);
    }
    .cot-color-dot-btn.is-active {
      border-color: var(--primary, #e41878);
      box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px var(--primary, #e41878);
      transform: scale(1.08);
    }
    .cot-color-selected-label {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--primary, #e41878);
      margin-left: 4px;
    }
    .cot-detalle-textarea-mejora {
      min-height: 126px !important;
      height: 126px !important;
      padding: 11px 13px !important;
      line-height: 1.45 !important;
      font-size: 0.9rem !important;
      border-radius: 12px !important;
      border: 1px solid var(--border, #ebd8e3) !important;
      background: #ffffff !important;
      color: var(--text, #1f1b24) !important;
      resize: vertical !important;
      box-sizing: border-box !important;
    }
    .cot-detalle-textarea-mejora:focus {
      outline: none;
      border-color: var(--primary, #e41878) !important;
      box-shadow: 0 0 0 3px rgba(228, 24, 120, 0.12) !important;
    }
    #cot-descuento-grupo {
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 5px !important;
      margin-top: 10px !important;
    }
    #cot-descuento-grupo label {
      margin: 0 !important;
      font-size: 0.85rem !important;
      font-weight: 600 !important;
      color: var(--text, #1f1b24) !important;
      line-height: 1.25 !important;
    }
    #cot-descuento-grupo input#cot-descuento {
      width: 100% !important;
      min-width: 0 !important;
      margin: 0 !important;
      box-sizing: border-box !important;
    }
    .cot-picker-add-btn {
      padding: 4px 10px !important;
      font-size: 0.76rem !important;
      white-space: nowrap;
    }
  `;
  document.head.appendChild(style);
}

function obtenerHexParaNombreColor(nombreColor = '') {
  const limpio = String(nombreColor || '').trim();
  if (!limpio) return '';

  const colorBD = coloresBDCache.find(
    (c) => obtenerTextoBusqueda(c.nombre || '') === obtenerTextoBusqueda(limpio)
  );
  if (colorBD?.hex && normalizarHexColor(colorBD.hex)) {
    return normalizarHexColor(colorBD.hex);
  }

  return convertirColorCssAHex(limpio) || normalizarHexColor(limpio) || '';
}

function actualizarCirculoColorInputProducto() {
  const inputColor = document.getElementById('prod-color');
  const circulo = document.getElementById('swatch-prod-color');
  if (!circulo) return;

  const texto = (inputColor?.value || '').trim();
  if (!texto) {
    circulo.style.backgroundColor = '#ffffff';
    circulo.classList.remove('has-color');
    return;
  }

  const hex = obtenerHexParaNombreColor(texto) || resolverValorCssColor(texto, '#e41878');
  circulo.style.backgroundColor = hex;
  circulo.classList.add('has-color');
}

function normalizarListaPresentacionesProducto(prod) {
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
      const presFmt = formatearTextoCapitalizado(item.presentacion || item.nombre || '') || 'Unidad';
      const precioNum = Number(item.precio);
      if (!Number.isNaN(precioNum) && precioNum >= 0) {
        normalizadas.push({
          presentacion: presFmt,
          precio: precioNum
        });
      }
    });
  }

  if (normalizadas.length > 0) {
    return normalizadas;
  }

  const presUnica = formatearTextoCapitalizado(prod?.presentacion || '') || 'Unidad';
  const precioUnica = Number(prod?.precio ?? 0) || 0;
  return [{
    presentacion: presUnica,
    precio: Number.isNaN(precioUnica) ? 0 : precioUnica
  }];
}

function normalizarListaColoresProducto(prod) {
  const rawList = Array.isArray(prod?.colores_producto)
    ? prod.colores_producto
    : (typeof prod?.colores_producto === 'string'
        ? (() => {
            try { return JSON.parse(prod.colores_producto); } catch { return []; }
          })()
        : []);

  const acumulados = [];
  const agregarNombre = (val) => {
    const fmt = formatearTextoCapitalizado(val || '');
    if (!fmt) return;
    if (!acumulados.some((c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(fmt))) {
      acumulados.push(fmt);
    }
  };

  if (Array.isArray(rawList)) {
    rawList.forEach((item) => {
      if (typeof item === 'string') {
        item.split(',').forEach(agregarNombre);
      } else if (item && typeof item === 'object') {
        agregarNombre(item.nombre || item.color || '');
      }
    });
  }

  if (typeof prod?.color === 'string' && prod.color.trim()) {
    prod.color.split(',').forEach(agregarNombre);
  }

  return acumulados;
}

function renderColoresProducto() {
  const cont = document.getElementById('lista-colores-producto');
  if (!cont) return;

  if (!coloresProductoDraft.length) {
    cont.hidden = true;
    cont.innerHTML = '';
    return;
  }

  cont.hidden = false;
  cont.innerHTML = coloresProductoDraft.map((nombreColor, idx) => {
    const hexMuestra = obtenerHexParaNombreColor(nombreColor) || '#e41878';

    return `
      <div class="prod-color-chip" title="${escapeHtml(nombreColor)}">
        <span class="prod-color-chip__circle" style="background-color:${escapeHtml(hexMuestra)}" aria-hidden="true"></span>
        <span class="prod-pres-chip__txt">
          <strong>${escapeHtml(nombreColor)}</strong>
        </span>
        <button
          type="button"
          class="prod-pres-chip__del"
          data-remove-color-prod="${idx}"
          title="Quitar color"
          aria-label="Quitar color"
        >×</button>
      </div>
    `;
  }).join('');

  cont.querySelectorAll('[data-remove-color-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeColorProd);
      coloresProductoDraft.splice(idx, 1);
      renderColoresProducto();
      actualizarVistaPreviaProducto();
    });
  });
}

function agregarColorActualAlDraft() {
  const colorInput = document.getElementById('prod-color');
  const rawTexto = (colorInput?.value || '').trim();
  const partes = rawTexto
    .split(',')
    .map((p) => formatearTextoCapitalizado(p))
    .filter(Boolean);

  if (!partes.length) {
    mostrarToastAdmin('Escribe o selecciona un color antes de presionar +', true);
    colorInput?.focus();
    return;
  }

  partes.forEach((colorFmt) => {
    const yaExiste = coloresProductoDraft.some(
      (c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(colorFmt)
    );
    if (!yaExiste) {
      coloresProductoDraft.push(colorFmt);
    }
  });

  renderColoresProducto();
  actualizarVistaPreviaProducto();

  if (colorInput) {
    colorInput.value = '';
    actualizarCirculoColorInputProducto();
    colorInput.focus();
  }
}

function renderPresentacionesAdicionalesProducto() {
  const cont = document.getElementById('lista-presentaciones-producto');
  if (!cont) return;

  if (!presentacionesProductoDraft.length) {
    cont.hidden = true;
    cont.innerHTML = '';
    return;
  }

  cont.hidden = false;
  cont.innerHTML = presentacionesProductoDraft.map((item, idx) => `
    <div class="prod-pres-chip">
      <span class="prod-pres-chip__txt">
        <strong>${escapeHtml(Number(item.precio || 0).toFixed(2))}</strong> ${escapeHtml(String(item.presentacion || 'unidad').toLowerCase())}
      </span>
      <button
        type="button"
        class="prod-pres-chip__del"
        data-remove-pres-prod="${idx}"
        title="Quitar presentación"
        aria-label="Quitar presentación"
      >×</button>
    </div>
  `).join('');

  cont.querySelectorAll('[data-remove-pres-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removePresProd);
      presentacionesProductoDraft.splice(idx, 1);
      renderPresentacionesAdicionalesProducto();
      actualizarVistaPreviaProducto();
    });
  });
}

function agregarPresentacionActualAlDraft() {
  const presInput = document.getElementById('prod-presentacion');
  const precioInput = document.getElementById('prod-precio');
  const presVal = formatearTextoCapitalizado(presInput?.value || '') || 'Unidad';
  const precioVal = Number(precioInput?.value);

  if (Number.isNaN(precioVal) || precioVal < 0) {
    mostrarToastAdmin('Ingresa un precio válido antes de usar +', true);
    precioInput?.focus();
    return;
  }

  const idxExistente = presentacionesProductoDraft.findIndex(
    (p) => obtenerTextoBusqueda(p.presentacion) === obtenerTextoBusqueda(presVal)
  );

  if (idxExistente !== -1) {
    presentacionesProductoDraft[idxExistente] = { presentacion: presVal, precio: precioVal };
  } else {
    presentacionesProductoDraft.push({ presentacion: presVal, precio: precioVal });
  }

  renderPresentacionesAdicionalesProducto();
  actualizarVistaPreviaProducto();
  mostrarToastAdmin(`Presentación "${presVal}" (${precioVal.toFixed(2)}) añadida`);
  if (presInput) {
    presInput.value = '';
    presInput.focus();
  }
  if (precioInput) {
    precioInput.value = '';
  }
}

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
  if (!actual) return null;

  if (actual.tagName === 'TEXTAREA') {
    actual.rows = 5;
    actual.classList.add('cot-detalle-textarea-mejora');
    return actual;
  }

  const textarea = document.createElement('textarea');
  textarea.id = actual.id;
  textarea.name = actual.name || actual.id;
  textarea.className = actual.className ? `${actual.className} cot-detalle-textarea-mejora` : 'cot-detalle-textarea-mejora';
  textarea.placeholder = actual.placeholder || '';
  textarea.rows = 5;
  textarea.value = actual.value || '';
  if (actual.required) textarea.required = true;
  if (actual.getAttribute('aria-label')) {
    textarea.setAttribute('aria-label', actual.getAttribute('aria-label'));
  }

  actual.replaceWith(textarea);
  return textarea;
}

document.addEventListener('DOMContentLoaded', async () => {
  inyectarEstilosSelectorColorProducto();
  inyectarEstilosPaginacionAdmin();
  convertirDetalleATextarea();

  const prodPrecioEl = document.getElementById('prod-precio');
  if (prodPrecioEl) prodPrecioEl.required = false;
  const prodPresEl = document.getElementById('prod-presentacion');
  if (prodPresEl) prodPresEl.required = false;

  const swatchProdColor = document.getElementById('swatch-prod-color');
  if (swatchProdColor) {
    swatchProdColor.className = 'prod-color-swatch-live';
  }

  registrarEventosPestanas();
  registrarEventosBuscador();
  registrarEventoEdicionRapida();
  registrarEventosVistaPrevia();
  registrarEventosCotizaciones();
  asegurarCampoDescuentoCotizacion();
  registrarEventosPresentacionTienda();
  registrarEventosColoresTienda();
  registrarEventosAtributosCatalogo();

  document.getElementById('btn-agregar-presentacion-prod')?.addEventListener('click', agregarPresentacionActualAlDraft);
  document.getElementById('btn-agregar-color-prod')?.addEventListener('click', agregarColorActualAlDraft);

  const prodColorInput = document.getElementById('prod-color');
  prodColorInput?.addEventListener('input', actualizarCirculoColorInputProducto);
  prodColorInput?.addEventListener('change', actualizarCirculoColorInputProducto);
  prodColorInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      agregarColorActualAlDraft();
    }
  });

  renderListasSugeridas();
  renderTablasAtributos();
  renderPresentacionesAdicionalesProducto();
  renderColoresProducto();
  actualizarCirculoColorInputProducto();

  renderTablaCotizaciones();
  cargarPresentacionDesdeLocalStorage();
  rellenarFormularioPresentacion(presentacionCache);
  cargarColoresTiendaDesdeLocalStorage();
  aplicarVariablesColoresEnDocumento(coloresTiendaCache);
  rellenarFormularioColoresTienda(coloresTiendaCache);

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
  actualizarCirculoColorInputProducto();
  actualizarVistaPreviaProducto();
});

// ==========================================
// TABLAS SUPABASE: public.colores Y public.presentacion
// ==========================================
function normalizarHexColor(valorRaw = '') {
  const limpio = String(valorRaw || '').trim();
  if (!limpio) return '';
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(limpio)) {
    return limpio.toLowerCase();
  }
  if (/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(limpio)) {
    return `#${limpio.toLowerCase()}`;
  }
  return '';
}

function expandirHex6(hexVal = '') {
  const limpio = normalizarHexColor(hexVal);
  if (!limpio) return '';
  const sinHash = limpio.slice(1);
  if (sinHash.length === 3) {
    return `#${sinHash.split('').map((c) => c + c).join('')}`.toLowerCase();
  }
  return `#${sinHash}`.toLowerCase();
}

function hexARgb(hexVal = '') {
  const hex6 = expandirHex6(hexVal);
  if (!/^#[0-9a-f]{6}$/i.test(hex6)) return null;
  const num = parseInt(hex6.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function convertirHexANombreColor(hexRaw = '') {
  const hex6 = expandirHex6(hexRaw);
  if (!hex6) return '';

  const colorBD = coloresBDCache.find(
    (c) => expandirHex6(c.hex || '') === hex6 && String(c.nombre || '').trim()
  );
  if (colorBD) {
    return formatearTextoCapitalizado(colorBD.nombre) || '';
  }

  const entradaMapa = Object.entries(MAPA_COLORES_NOMBRE_A_HEX).find(
    ([, h]) => expandirHex6(h) === hex6
  );
  if (entradaMapa) {
    return formatearTextoCapitalizado(entradaMapa[0]) || '';
  }

  const rgbObjetivo = hexARgb(hex6);
  if (!rgbObjetivo) return '';

  let mejorNombre = '';
  let menorDistancia = Infinity;

  const candidatos = [
    ...coloresBDCache
      .filter((c) => String(c.nombre || '').trim() && expandirHex6(c.hex || ''))
      .map((c) => ({ nombre: formatearTextoCapitalizado(c.nombre), hex: expandirHex6(c.hex) })),
    ...PALETA_NOMBRES_REFERENCIA
  ];

  candidatos.forEach((cand) => {
    const rgbCand = hexARgb(cand.hex);
    if (!rgbCand || !cand.nombre) return;
    const dist =
      (rgbObjetivo.r - rgbCand.r) ** 2 +
      (rgbObjetivo.g - rgbCand.g) ** 2 +
      (rgbObjetivo.b - rgbCand.b) ** 2;
    if (dist < menorDistancia) {
      menorDistancia = dist;
      mejorNombre = cand.nombre;
    }
  });

  return mejorNombre;
}

function convertirColorCssAHex(valorCss = '') {
  const limpio = String(valorCss || '').trim();
  if (!limpio) return '';

  const hexDirecto = normalizarHexColor(limpio);
  if (hexDirecto) return hexDirecto;

  const clave = limpio
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');

  if (MAPA_COLORES_NOMBRE_A_HEX[clave]) {
    return MAPA_COLORES_NOMBRE_A_HEX[clave];
  }

  const colorBD = coloresBDCache.find(
    (c) => obtenerTextoBusqueda(c.nombre || '') === obtenerTextoBusqueda(limpio)
  );
  if (colorBD?.hex && normalizarHexColor(colorBD.hex)) {
    return normalizarHexColor(colorBD.hex);
  }

  try {
    const testEl = document.createElement('span');
    testEl.style.color = '';
    testEl.style.color = limpio;
    if (!testEl.style.color) return '';

    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#010203';
    ctx.fillStyle = limpio;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;

    if (a === 0 && r === 1 && g === 2 && b === 3) {
      return '';
    }

    const toHex = (n) => n.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toLowerCase();
  } catch {
    return '';
  }
}

function actualizarEstadoFormColor() {
  const form = document.getElementById('form-nuevo-color');
  const titulo = form?.closest('.admin-card')?.querySelector('h2');
  const btnSubmit = form?.querySelector('button[type="submit"]');
  if (titulo) {
    titulo.textContent = editandoColorId ? 'Editar color' : 'Agregar color';
  }
  if (btnSubmit) {
    btnSubmit.textContent = editandoColorId ? 'Actualizar color' : 'Guardar color';
  }
}

function resetFormColorCatalogo() {
  const form = document.getElementById('form-nuevo-color');
  const inputOrden = document.getElementById('nuevo-color-orden');
  form?.reset();
  editandoColorId = null;
  hexEditadoManualmente = false;
  nombreColorEditadoManualmente = false;
  if (inputOrden) inputOrden.value = '0';
  actualizarEstadoFormColor();
  sincronizarColorYHexAutomatico({ forzarHex: true, forzarNombre: true });
}

function iniciarEdicionColor(id) {
  const colorObj = coloresBDCache.find((c) => Number(c.id) === Number(id));
  if (!colorObj) return;

  editandoColorId = Number(colorObj.id);
  const inputNombre = document.getElementById('nuevo-color-nombre');
  const inputHex = document.getElementById('nuevo-color-hex');
  const inputOrden = document.getElementById('nuevo-color-orden');

  const nombreFmt = formatearTextoCapitalizado(colorObj.nombre || '') || '';
  const hexFmt = normalizarHexColor(colorObj.hex || '') || convertirColorCssAHex(nombreFmt) || '#e41878';

  if (inputNombre) inputNombre.value = nombreFmt;
  if (inputHex) inputHex.value = hexFmt;
  if (inputOrden) inputOrden.value = String(colorObj.orden ?? 0);

  hexEditadoManualmente = true;
  nombreColorEditadoManualmente = Boolean(nombreFmt);
  actualizarEstadoFormColor();

  const circulo = document.getElementById('swatch-nuevo-color');
  if (circulo) circulo.style.backgroundColor = hexFmt;

  const form = document.getElementById('form-nuevo-color');
  form?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  inputNombre?.focus();
}

function actualizarEstadoFormPresentacion() {
  const form = document.getElementById('form-nueva-presentacion');
  const titulo = form?.closest('.admin-card')?.querySelector('h2');
  const btnSubmit = form?.querySelector('button[type="submit"]');
  if (titulo) {
    titulo.textContent = editandoPresentacionId
      ? 'Editar presentación / venta'
      : 'Agregar presentación / venta';
  }
  if (btnSubmit) {
    btnSubmit.textContent = editandoPresentacionId
      ? 'Actualizar presentación'
      : 'Agregar presentación';
  }
}

function resetFormPresentacionCatalogo() {
  const form = document.getElementById('form-nueva-presentacion');
  const inputCorta = document.getElementById('nueva-presentacion-corta');
  const inputUnidades = document.getElementById('nueva-presentacion-unidades');
  const inputOrden = document.getElementById('nueva-presentacion-orden');
  const selectActiva = document.getElementById('nueva-presentacion-activa');

  form?.reset();
  editandoPresentacionId = null;
  if (inputCorta) delete inputCorta.dataset.manual;
  if (inputUnidades) inputUnidades.value = '1';
  if (inputOrden) inputOrden.value = '0';
  if (selectActiva) selectActiva.value = 'true';
  actualizarEstadoFormPresentacion();
}

function iniciarEdicionPresentacion(id) {
  const presObj = presentacionesBDCache.find((p) => Number(p.id) === Number(id));
  if (!presObj) return;

  editandoPresentacionId = Number(presObj.id);
  const inputNombre = document.getElementById('nueva-presentacion-nombre');
  const inputCorta = document.getElementById('nueva-presentacion-corta');
  const inputUnidades = document.getElementById('nueva-presentacion-unidades');
  const inputOrden = document.getElementById('nueva-presentacion-orden');
  const selectActiva = document.getElementById('nueva-presentacion-activa');

  const nombreFmt = formatearTextoCapitalizado(presObj.nombre || '') || '';
  if (inputNombre) inputNombre.value = nombreFmt;
  if (inputCorta) {
    inputCorta.value = presObj.etiqueta_corta || nombreFmt.toLowerCase();
    inputCorta.dataset.manual = inputCorta.value.trim() ? '1' : '';
  }
  if (inputUnidades) inputUnidades.value = String(presObj.unidades ?? 1);
  if (inputOrden) inputOrden.value = String(presObj.orden ?? 0);
  if (selectActiva) selectActiva.value = String(presObj.activa !== false);

  actualizarEstadoFormPresentacion();

  const form = document.getElementById('form-nueva-presentacion');
  form?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  inputNombre?.focus();
}

function renderListasSugeridas() {
  const dlColores = document.getElementById('lista-colores-sugeridos');
  if (dlColores) {
    const nombres = coloresBDCache
      .filter((c) => c.activo !== false)
      .map((c) => formatearTextoCapitalizado(c.nombre || ''))
      .filter(Boolean);
    const unicos = [...new Set(nombres)];
    dlColores.innerHTML = unicos.map((n) => `<option value="${escapeHtml(n)}"></option>`).join('');
  }

  const dlPres = document.getElementById('lista-presentaciones-sugeridas');
  if (dlPres) {
    const nombresPres = presentacionesBDCache
      .filter((p) => p.activa !== false)
      .map((p) => formatearTextoCapitalizado(p.nombre || ''))
      .filter(Boolean);
    const unicosPres = [...new Set(nombresPres)];
    dlPres.innerHTML = unicosPres.map((p) => `<option value="${escapeHtml(p)}"></option>`).join('');
  }
}

async function cargarPresentacionesDesdeBD() {
  const { data, error } = await supabase
    .from('presentacion')
    .select('*')
    .order('orden', { ascending: true })
    .order('id', { ascending: true });

  if (error) {
    console.error('Error cargando tabla presentacion:', error);
    mostrarToastAdmin('Error al cargar presentaciones: ' + error.message, true);
    renderListasSugeridas();
    renderTablasAtributos();
    return;
  }

  presentacionesBDCache = Array.isArray(data) ? data : [];
  renderListasSugeridas();
  renderTablasAtributos();
}

function renderTablasAtributos() {
  const tbodyColores = document.getElementById('tbody-colores-catalogo');
  if (tbodyColores) {
    if (!coloresBDCache.length) {
      tbodyColores.innerHTML = '<tr><td colspan="5">No hay colores registrados en la tabla colores.</td></tr>';
    } else {
      tbodyColores.innerHTML = coloresBDCache.map((c) => {
        const nombre = formatearTextoCapitalizado(c.nombre || '') || 'Color';
        const hex = normalizarHexColor(c.hex || '') || resolverValorCssColor(nombre, '#e41878');
        const orden = c.orden ?? 0;
        return `
          <tr>
            <td><span class="color-swatch-circle color-swatch-circle--sm" style="background-color:${escapeHtml(hex)}"></span></td>
            <td><strong>${escapeHtml(nombre)}</strong></td>
            <td><code>${escapeHtml(hex)}</code></td>
            <td>${escapeHtml(String(orden))}</td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" data-edit-color-cat="${escapeHtml(String(c.id))}">Editar</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-color-cat="${escapeHtml(String(c.id))}">Eliminar</button>
            </td>
          </tr>
        `;
      }).join('');

      tbodyColores.querySelectorAll('[data-edit-color-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          iniciarEdicionColor(Number(btn.dataset.editColorCat));
        });
      });

      tbodyColores.querySelectorAll('[data-del-color-cat]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.delColorCat);
          if (!id) return;
          btn.disabled = true;

          const { error } = await supabase.from('colores').delete().eq('id', id);
          if (error) {
            btn.disabled = false;
            mostrarToastAdmin('Error al eliminar color: ' + error.message, true);
            return;
          }

          if (editandoColorId === id) {
            resetFormColorCatalogo();
          }
          await cargarColoresDesdeBD();
          mostrarToastAdmin('Color eliminado de Supabase.');
        });
      });
    }
  }

  const tbodyPres = document.getElementById('tbody-presentaciones-catalogo');
  if (tbodyPres) {
    if (!presentacionesBDCache.length) {
      tbodyPres.innerHTML = '<tr><td colspan="6">No hay presentaciones registradas en la tabla presentacion.</td></tr>';
    } else {
      tbodyPres.innerHTML = presentacionesBDCache.map((p) => {
        const nombre = formatearTextoCapitalizado(p.nombre || '') || '—';
        const corta = p.etiqueta_corta || '—';
        const unidades = p.unidades ?? 1;
        const orden = p.orden ?? 0;
        const activa = p.activa !== false;

        return `
          <tr>
            <td><strong>${escapeHtml(nombre)}</strong></td>
            <td><code>${escapeHtml(String(corta))}</code></td>
            <td>${escapeHtml(String(unidades))}</td>
            <td>${escapeHtml(String(orden))}</td>
            <td>${activa ? 'Activa' : 'Inactiva'}</td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" data-edit-pres-cat="${escapeHtml(String(p.id))}">Editar</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-pres-cat="${escapeHtml(String(p.id))}">Eliminar</button>
            </td>
          </tr>
        `;
      }).join('');

      tbodyPres.querySelectorAll('[data-edit-pres-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          iniciarEdicionPresentacion(Number(btn.dataset.editPresCat));
        });
      });

      tbodyPres.querySelectorAll('[data-del-pres-cat]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.delPresCat);
          if (!id) return;
          btn.disabled = true;

          const { error } = await supabase.from('presentacion').delete().eq('id', id);
          if (error) {
            btn.disabled = false;
            mostrarToastAdmin('Error al eliminar presentación: ' + error.message, true);
            return;
          }

          if (editandoPresentacionId === id) {
            resetFormPresentacionCatalogo();
          }
          await cargarPresentacionesDesdeBD();
          mostrarToastAdmin('Presentación eliminada de Supabase.');
        });
      });
    }
  }

  aplicarFiltroBuscador();
}

function sincronizarColorYHexAutomatico({ forzarHex = false, forzarNombre = false } = {}) {
  const inputNombre = document.getElementById('nuevo-color-nombre');
  const inputHex = document.getElementById('nuevo-color-hex');
  const circulo = document.getElementById('swatch-nuevo-color');
  if (!circulo) return;

  const nombreEscrito = (inputNombre?.value || '').trim();
  const hexEscrito = (inputHex?.value || '').trim();

  if (!nombreEscrito && !hexEscrito) {
    if (inputHex && (!hexEditadoManualmente || forzarHex)) {
      inputHex.value = '';
    }
    if (inputNombre && (!nombreColorEditadoManualmente || forzarNombre)) {
      inputNombre.value = '';
    }
    circulo.style.backgroundColor = '#ffffff';
    return;
  }

  const hexDesdeNombre = convertirColorCssAHex(nombreEscrito);

  if (inputHex && (!hexEditadoManualmente || forzarHex)) {
    if (hexDesdeNombre) {
      inputHex.value = hexDesdeNombre;
    } else if (!nombreEscrito) {
      inputHex.value = '';
    }
  }

  const candidatoVisual =
    normalizarHexColor(inputHex?.value || '') ||
    hexDesdeNombre ||
    normalizarHexColor(hexEscrito) ||
    nombreEscrito ||
    '#ffffff';

  circulo.style.backgroundColor = resolverValorCssColor(candidatoVisual, '#ffffff');
}

function sincronizarNombreDesdeHexAutomatico({ forzarNombre = false } = {}) {
  const inputNombre = document.getElementById('nuevo-color-nombre');
  const inputHex = document.getElementById('nuevo-color-hex');
  const circulo = document.getElementById('swatch-nuevo-color');

  const hexEscrito = (inputHex?.value || '').trim();
  const hexNormalizado = normalizarHexColor(hexEscrito);

  if (circulo) {
    circulo.style.backgroundColor = resolverValorCssColor(
      hexNormalizado || hexEscrito || '#ffffff',
      '#ffffff'
    );
  }

  if (!hexNormalizado) {
    if (!hexEscrito && inputNombre && (!nombreColorEditadoManualmente || forzarNombre)) {
      inputNombre.value = '';
    }
    return;
  }

  if (inputNombre && (!nombreColorEditadoManualmente || forzarNombre)) {
    const nombreDetectado = convertirHexANombreColor(hexNormalizado);
    if (nombreDetectado) {
      inputNombre.value = nombreDetectado;
    }
  }
}

function registrarEventosAtributosCatalogo() {
  const inputColorNombre = document.getElementById('nuevo-color-nombre');
  const inputColorHex = document.getElementById('nuevo-color-hex');
  const inputColorOrden = document.getElementById('nuevo-color-orden');

  inputColorNombre?.addEventListener('input', () => {
    const limpio = inputColorNombre.value.trim();
    nombreColorEditadoManualmente = limpio.length > 0;
    sincronizarColorYHexAutomatico({ forzarHex: false, forzarNombre: false });
  });

  inputColorHex?.addEventListener('input', () => {
    const limpio = inputColorHex.value.trim();
    hexEditadoManualmente = limpio.length > 0;
    sincronizarNombreDesdeHexAutomatico({ forzarNombre: false });
  });

  actualizarEstadoFormColor();
  sincronizarColorYHexAutomatico({ forzarHex: true, forzarNombre: true });

  document.getElementById('btn-limpiar-nuevo-color')?.addEventListener('click', () => {
    resetFormColorCatalogo();
  });

  document.getElementById('form-nuevo-color')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const rawNombre = (inputColorNombre?.value || '').trim();
    const rawHex = (inputColorHex?.value || '').trim();
    const ordenNum = Math.max(0, Number(inputColorOrden?.value || 0));

    if (!rawNombre && !rawHex) return;

    const hexResuelto =
      normalizarHexColor(rawHex) ||
      convertirColorCssAHex(rawNombre) ||
      normalizarHexColor(rawNombre) ||
      resolverValorCssColor(rawNombre, '#e41878');

    const hexFinal = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hexResuelto)
      ? hexResuelto.toLowerCase()
      : '#e41878';

    const nombreAutogenerado = rawNombre || convertirHexANombreColor(hexFinal) || hexFinal;
    const nombreFormateado =
      formatearTextoCapitalizado(nombreAutogenerado) ||
      hexFinal;

    if (submitBtn) submitBtn.disabled = true;

    try {
      const existente = editandoColorId
        ? coloresBDCache.find((c) => Number(c.id) === Number(editandoColorId))
        : coloresBDCache.find(
            (c) => obtenerTextoBusqueda(c.nombre || '') === obtenerTextoBusqueda(nombreFormateado)
          );

      const eraEdicion = Boolean(existente && existente.id);

      if (existente && existente.id) {
        const { error } = await supabase
          .from('colores')
          .update({
            nombre: nombreFormateado,
            hex: hexFinal,
            orden: ordenNum,
            activo: true
          })
          .eq('id', existente.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('colores')
          .insert([{
            nombre: nombreFormateado,
            hex: hexFinal,
            orden: ordenNum,
            activo: true,
            es_tema_ui: false,
            boton_fondo: COLORES_POR_DEFECTO.boton_fondo,
            boton_texto: COLORES_POR_DEFECTO.boton_texto
          }]);

        if (error) throw error;
      }

      resetFormColorCatalogo();
      await cargarColoresDesdeBD();
      mostrarToastAdmin(
        eraEdicion
          ? `Color "${nombreFormateado}" (${hexFinal}) actualizado en Supabase.`
          : `Color "${nombreFormateado}" (${hexFinal}) guardado en Supabase.`
      );
    } catch (err) {
      alert('Error al guardar color en Supabase: ' + err.message);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  const inputPresNombre = document.getElementById('nueva-presentacion-nombre');
  const inputPresCorta = document.getElementById('nueva-presentacion-corta');
  const inputPresUnidades = document.getElementById('nueva-presentacion-unidades');
  const inputPresOrden = document.getElementById('nueva-presentacion-orden');
  const selectPresActiva = document.getElementById('nueva-presentacion-activa');

  inputPresNombre?.addEventListener('input', () => {
    if (inputPresCorta && !inputPresCorta.dataset.manual) {
      inputPresCorta.value = (inputPresNombre.value || '').trim().toLowerCase();
    }
  });

  inputPresCorta?.addEventListener('input', () => {
    inputPresCorta.dataset.manual = inputPresCorta.value.trim() ? '1' : '';
  });

  actualizarEstadoFormPresentacion();

  document.getElementById('btn-limpiar-presentacion-item')?.addEventListener('click', () => {
    resetFormPresentacionCatalogo();
  });

  document.getElementById('form-nueva-presentacion')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const rawPres = (inputPresNombre?.value || '').trim().replace(/\s+/g, ' ');
    if (!rawPres) return;

    const presFormateada = rawPres.charAt(0).toUpperCase() + rawPres.slice(1);
    const etiquetaCorta =
      (inputPresCorta?.value || '').trim().toLowerCase() ||
      presFormateada.toLowerCase();
    const unidadesNum = Math.max(1, Number(inputPresUnidades?.value || 1));
    const ordenNum = Math.max(0, Number(inputPresOrden?.value || 0));
    const activaBool = (selectPresActiva?.value || 'true') === 'true';

    if (submitBtn) submitBtn.disabled = true;

    try {
      const existente = editandoPresentacionId
        ? presentacionesBDCache.find((p) => Number(p.id) === Number(editandoPresentacionId))
        : presentacionesBDCache.find(
            (p) => obtenerTextoBusqueda(p.nombre || '') === obtenerTextoBusqueda(presFormateada)
          );

      const eraEdicion = Boolean(existente && existente.id);

      if (existente && existente.id) {
        const { error } = await supabase
          .from('presentacion')
          .update({
            nombre: presFormateada,
            etiqueta_corta: etiquetaCorta,
            unidades: unidadesNum,
            orden: ordenNum,
            activa: activaBool
          })
          .eq('id', existente.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('presentacion')
          .insert([{
            nombre: presFormateada,
            etiqueta_corta: etiquetaCorta,
            unidades: unidadesNum,
            orden: ordenNum,
            activa: activaBool
          }]);

        if (error) throw error;
      }

      resetFormPresentacionCatalogo();
      await cargarPresentacionesDesdeBD();
      mostrarToastAdmin(
        eraEdicion
          ? `Presentación "${presFormateada}" actualizada en Supabase.`
          : `Presentación "${presFormateada}" guardada en Supabase.`
      );
    } catch (err) {
      alert('Error al guardar presentación en Supabase: ' + err.message);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// ==========================================
// COLORES DE LA TIENDA (SECCIÓN INDEPENDIENTE)
// ==========================================
function resolverValorCssColor(valorRaw = '', fallback = '#ffffff') {
  const limpio = String(valorRaw || '').trim();
  if (!limpio) return fallback;

  if (/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(limpio)) {
    return limpio.startsWith('#') ? limpio : `#${limpio}`;
  }
  if (/^[0-9a-f]{6}$/i.test(limpio)) {
    return `#${limpio}`;
  }

  const claveNombre = limpio
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (MAPA_COLORES_NOMBRE_A_HEX[claveNombre]) {
    return MAPA_COLORES_NOMBRE_A_HEX[claveNombre];
  }

  return limpio;
}

function actualizarCirculoColor(swatchId, valorRaw, fallback) {
  const circulo = document.getElementById(swatchId);
  if (!circulo) return;
  const colorResuelto = resolverValorCssColor(valorRaw, fallback);
  circulo.style.backgroundColor = colorResuelto;
}

function aplicarVariablesColoresEnDocumento(datos = COLORES_POR_DEFECTO) {
  const cfg = { ...COLORES_POR_DEFECTO, ...datos };
  const root = document.documentElement;

  const fondo = resolverValorCssColor(cfg.boton_fondo, COLORES_POR_DEFECTO.boton_fondo);
  const texto = resolverValorCssColor(cfg.boton_texto, COLORES_POR_DEFECTO.boton_texto);
  const borde = resolverValorCssColor(cfg.boton_borde, COLORES_POR_DEFECTO.boton_borde);
  const hoverFondo = resolverValorCssColor(cfg.boton_hover_fondo, COLORES_POR_DEFECTO.boton_hover_fondo);
  const hoverTexto = resolverValorCssColor(cfg.boton_hover_texto, COLORES_POR_DEFECTO.boton_hover_texto);
  const hoverBorde = resolverValorCssColor(cfg.boton_hover_borde, COLORES_POR_DEFECTO.boton_hover_borde);

  const bordeDisp = resolverValorCssColor(cfg.borde_disponible, COLORES_POR_DEFECTO.borde_disponible);
  const bordePed = resolverValorCssColor(cfg.borde_pedido, COLORES_POR_DEFECTO.borde_pedido);
  const bordeAgot = resolverValorCssColor(cfg.borde_agotado, COLORES_POR_DEFECTO.borde_agotado);

  root.style.setProperty('--btn-bg', fondo);
  root.style.setProperty('--btn-color', texto);
  root.style.setProperty('--btn-border', borde);
  root.style.setProperty('--btn-hover-bg', hoverFondo);
  root.style.setProperty('--btn-hover-color', hoverTexto);
  root.style.setProperty('--btn-hover-border', hoverBorde);

  root.style.setProperty('--primary-soft', fondo);
  root.style.setProperty('--primary-border', borde);

  root.style.setProperty('--borde-disponible', bordeDisp);
  root.style.setProperty('--borde-pedido', bordePed);
  root.style.setProperty('--borde-agotado', bordeAgot);
}

function cargarColoresTiendaDesdeLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_COLORES);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      coloresTiendaCache = {
        ...COLORES_POR_DEFECTO,
        ...Object.fromEntries(
          Object.entries(parsed).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
        )
      };
    }
  } catch (_) {}
}

function guardarColoresTiendaEnLocalStorage(datos) {
  try {
    localStorage.setItem(STORAGE_COLORES, JSON.stringify(datos));
  } catch (_) {}
}

function extraerColoresTiendaDeFilaBD(row = {}) {
  const pick = (...claves) => {
    for (const k of claves) {
      if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
        return String(row[k]).trim();
      }
    }
    return null;
  };

  return {
    boton_fondo: pick('boton_fondo', 'btn_fondo', 'color_boton_fondo') ?? coloresTiendaCache.boton_fondo,
    boton_texto: pick('boton_texto', 'btn_texto', 'color_boton_texto') ?? coloresTiendaCache.boton_texto,
    boton_borde: pick('boton_borde', 'btn_borde', 'color_boton_borde') ?? coloresTiendaCache.boton_borde,
    boton_hover_fondo: pick('boton_hover_fondo', 'btn_hover_fondo', 'color_boton_hover_fondo') ?? coloresTiendaCache.boton_hover_fondo,
    boton_hover_texto: pick('boton_hover_texto', 'btn_hover_texto', 'color_boton_hover_texto') ?? coloresTiendaCache.boton_hover_texto,
    boton_hover_borde: pick('boton_hover_borde', 'btn_hover_borde', 'color_boton_hover_borde') ?? coloresTiendaCache.boton_hover_borde,
    borde_disponible: pick('borde_disponible', 'color_borde_disponible') ?? coloresTiendaCache.borde_disponible,
    borde_pedido: pick('borde_pedido', 'borde_a_pedido', 'color_borde_pedido') ?? coloresTiendaCache.borde_pedido,
    borde_agotado: pick('borde_agotado', 'color_borde_agotado') ?? coloresTiendaCache.borde_agotado
  };
}

function sincronizarSelectColorConValor(selectEl, valorTexto) {
  if (!selectEl) return;
  const limpio = String(valorTexto || '').trim().toLowerCase();
  const coincide = Array.from(selectEl.options).find((opt) => {
    if (!opt.value) return false;
    return (
      opt.value.toLowerCase() === limpio ||
      (opt.dataset.nombre || '').toLowerCase() === limpio
    );
  });
  selectEl.value = coincide ? coincide.value : '';
}

function reordenarControlesColorTienda() {
  CAMPOS_COLOR_TIENDA.forEach(({ inputId, selectId, swatchId }) => {
    const inputEl = document.getElementById(inputId);
    const selectEl = document.getElementById(selectId);
    const swatchEl = document.getElementById(swatchId);
    const contenedor = inputEl?.closest('.color-picker-control');
    if (!contenedor || !selectEl || !swatchEl || !inputEl) return;

    contenedor.appendChild(selectEl);
    contenedor.appendChild(swatchEl);
    contenedor.appendChild(inputEl);
  });
}

function rellenarFormularioColoresTienda(datos = COLORES_POR_DEFECTO) {
  reordenarControlesColorTienda();
  CAMPOS_COLOR_TIENDA.forEach(({ inputId, selectId, swatchId, key }) => {
    const val = datos[key] ?? COLORES_POR_DEFECTO[key];
    const inputEl = document.getElementById(inputId);
    const selectEl = document.getElementById(selectId);

    if (inputEl) inputEl.value = val;
    sincronizarSelectColorConValor(selectEl, val);
    actualizarCirculoColor(swatchId, val, COLORES_POR_DEFECTO[key]);
  });
  aplicarVariablesColoresEnDocumento(datos);
}

function obtenerValoresFormularioColoresTienda() {
  const resultado = {};
  CAMPOS_COLOR_TIENDA.forEach(({ inputId, key }) => {
    const el = document.getElementById(inputId);
    const limpio = String(el?.value || '').trim();
    resultado[key] = limpio || COLORES_POR_DEFECTO[key];
  });
  return resultado;
}

function poblarSelectsColoresDesdeBD() {
  const opcionesHtml = ['<option value="">BD...</option>'];

  coloresBDCache.forEach((c) => {
    const nombre = String(c.nombre || '').trim();
    const codigoRaw = String(c.hex || '').trim();
    const valorOpcion = codigoRaw
      ? (codigoRaw.startsWith('#') || /^[0-9a-f]{6}$/i.test(codigoRaw)
          ? (codigoRaw.startsWith('#') ? codigoRaw : `#${codigoRaw}`)
          : codigoRaw)
      : nombre;

    if (!valorOpcion && !nombre) return;
    const etiqueta = nombre || valorOpcion;
    opcionesHtml.push(
      `<option value="${escapeHtml(valorOpcion)}" data-nombre="${escapeHtml(nombre)}">${escapeHtml(etiqueta)}</option>`
    );
  });

  CAMPOS_COLOR_TIENDA.forEach(({ inputId, selectId }) => {
    const selectEl = document.getElementById(selectId);
    const inputEl = document.getElementById(inputId);
    if (!selectEl) return;
    selectEl.innerHTML = opcionesHtml.join('');
    sincronizarSelectColorConValor(selectEl, inputEl?.value || '');
  });

  reordenarControlesColorTienda();
}

async function cargarColoresDesdeBD() {
  const { data, error } = await supabase
    .from('colores')
    .select('*')
    .order('orden', { ascending: true })
    .order('id', { ascending: true });

  if (error) {
    console.error('Error cargando tabla colores desde Supabase:', error);
    mostrarToastAdmin('Error al cargar colores: ' + error.message, true);
    poblarSelectsColoresDesdeBD();
    renderListasSugeridas();
    renderTablasAtributos();
    return;
  }

  coloresBDCache = Array.isArray(data) ? data : [];
  poblarSelectsColoresDesdeBD();
  renderListasSugeridas();
  renderTablasAtributos();
  actualizarCirculoColorInputProducto();
  renderColoresProducto();
}

async function sincronizarColoresEnTablaColoresBD(nuevosColores) {
  const { data: filasColores, error: errSel } = await supabase
    .from('colores')
    .select('*')
    .order('creado_en', { ascending: false })
    .order('id', { ascending: false })
    .limit(10);

  if (errSel || !Array.isArray(filasColores) || !filasColores.length) {
    return;
  }

  const filaObjetivo =
    filasColores.find((f) => f && f.es_tema_ui === true && f.activo !== false) ||
    filasColores.find((f) => f && f.activo !== false) ||
    filasColores[0];

  if (!filaObjetivo || filaObjetivo.id === undefined || filaObjetivo.id === null) {
    return;
  }

  const payloadColor = {};
  const mapaColumnas = {
    boton_fondo: nuevosColores.boton_fondo,
    boton_texto: nuevosColores.boton_texto,
    boton_borde: nuevosColores.boton_borde,
    boton_hover_fondo: nuevosColores.boton_hover_fondo,
    boton_hover_texto: nuevosColores.boton_hover_texto,
    borde_disponible: nuevosColores.borde_disponible,
    borde_a_pedido: nuevosColores.borde_pedido,
    borde_agotado: nuevosColores.borde_agotado
  };

  Object.entries(mapaColumnas).forEach(([col, val]) => {
    if (col in filaObjetivo && val) {
      payloadColor[col] = val;
    }
  });

  if (Object.keys(payloadColor).length) {
    await supabase
      .from('colores')
      .update(payloadColor)
      .eq('id', filaObjetivo.id);
    await cargarColoresDesdeBD();
  }
}

function registrarEventosColoresTienda() {
  reordenarControlesColorTienda();

  CAMPOS_COLOR_TIENDA.forEach(({ inputId, selectId, swatchId, key }) => {
    const inputEl = document.getElementById(inputId);
    const selectEl = document.getElementById(selectId);

    inputEl?.addEventListener('input', () => {
      actualizarCirculoColor(swatchId, inputEl.value, COLORES_POR_DEFECTO[key]);
      sincronizarSelectColorConValor(selectEl, inputEl.value);
      aplicarVariablesColoresEnDocumento({
        ...coloresTiendaCache,
        ...obtenerValoresFormularioColoresTienda()
      });
    });

    selectEl?.addEventListener('change', () => {
      if (!selectEl.value || !inputEl) return;
      inputEl.value = selectEl.value;
      actualizarCirculoColor(swatchId, inputEl.value, COLORES_POR_DEFECTO[key]);
      aplicarVariablesColoresEnDocumento({
        ...coloresTiendaCache,
        ...obtenerValoresFormularioColoresTienda()
      });
    });
  });

  document.getElementById('btn-cancelar-colores')?.addEventListener('click', () => {
    rellenarFormularioColoresTienda(coloresTiendaCache);
    mostrarToastAdmin('Cambios de colores descartados.');
  });

  document.getElementById('form-colores-tienda')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const nuevosColores = obtenerValoresFormularioColoresTienda();
      coloresTiendaCache = { ...nuevosColores };
      guardarColoresTiendaEnLocalStorage(nuevosColores);
      aplicarVariablesColoresEnDocumento(nuevosColores);

      const candidatos = [
        {
          boton_fondo: nuevosColores.boton_fondo,
          boton_texto: nuevosColores.boton_texto,
          boton_borde: nuevosColores.boton_borde,
          boton_hover_fondo: nuevosColores.boton_hover_fondo,
          boton_hover_texto: nuevosColores.boton_hover_texto,
          boton_hover_borde: nuevosColores.boton_hover_borde,
          borde_disponible: nuevosColores.borde_disponible,
          borde_pedido: nuevosColores.borde_pedido,
          borde_a_pedido: nuevosColores.borde_pedido,
          borde_agotado: nuevosColores.borde_agotado
        },
        {
          btn_fondo: nuevosColores.boton_fondo,
          btn_texto: nuevosColores.boton_texto,
          btn_borde: nuevosColores.boton_borde,
          btn_hover_fondo: nuevosColores.boton_hover_fondo,
          btn_hover_texto: nuevosColores.boton_hover_texto,
          btn_hover_borde: nuevosColores.boton_hover_borde,
          color_borde_disponible: nuevosColores.borde_disponible,
          color_borde_pedido: nuevosColores.borde_pedido,
          color_borde_agotado: nuevosColores.borde_agotado
        }
      ];

      const { data: sitioRow } = await supabase
        .from('configuracion_sitio')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      const resSitio = await guardarPresentacionEnTabla('configuracion_sitio', sitioRow, candidatos);
      if (resSitio.error) throw resSitio.error;

      await sincronizarColoresEnTablaColoresBD(nuevosColores);

      rellenarFormularioColoresTienda(coloresTiendaCache);
      mostrarToastAdmin('Colores de tienda guardados.');
    } catch (err) {
      alert('Error al guardar colores: ' + err.message);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// ==========================================
// PRESENTACIÓN DE TIENDA (SECCIÓN INDEPENDIENTE)
// ==========================================
function cargarPresentacionDesdeLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_PRESENTACION);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      presentacionCache = {
        ...PRESENTACION_POR_DEFECTO,
        ...parsed
      };
      if (presentacionCache.logo_url) {
        logoUrlCache = presentacionCache.logo_url;
      }
    }
  } catch (_) {}
}

function guardarPresentacionEnLocalStorage(datos) {
  try {
    localStorage.setItem(STORAGE_PRESENTACION, JSON.stringify(datos));
  } catch (_) {}
}

function extraerPresentacionDeFilaBD(row = {}) {
  const pick = (...claves) => {
    for (const k of claves) {
      if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
        return String(row[k]).trim();
      }
    }
    return null;
  };

  return {
    topbar_envio: pick('topbar_envio', 'barra_envio', 'envio_texto', 'texto_envio') ?? presentacionCache.topbar_envio,
    topbar_calidad: pick('topbar_calidad', 'barra_calidad', 'calidad_texto', 'texto_calidad') ?? presentacionCache.topbar_calidad,
    topbar_whatsapp: pick('topbar_whatsapp', 'barra_whatsapp', 'whatsapp_texto', 'texto_whatsapp') ?? presentacionCache.topbar_whatsapp,
    hero_titulo: pick('hero_titulo', 'titulo_hero') ?? presentacionCache.hero_titulo,
    hero_subtitulo: pick('hero_subtitulo', 'subtitulo_hero') ?? presentacionCache.hero_subtitulo,
    footer_descripcion: pick('footer_descripcion', 'pie_descripcion', 'descripcion_footer') ?? presentacionCache.footer_descripcion,
    catalogo_eyebrow: pick('catalogo_eyebrow', 'antetitulo_catalogo', 'eyebrow_catalogo') ?? presentacionCache.catalogo_eyebrow,
    catalogo_titulo: pick('catalogo_titulo', 'titulo_catalogo') ?? presentacionCache.catalogo_titulo,
    logo_url: pick('logo_url', 'imagen_logo', 'ruta_logo') ?? presentacionCache.logo_url,
    banner_url: pick('banner_url', 'hero_imagen', 'imagen_banner', 'ruta_banner') ?? presentacionCache.banner_url
  };
}

function rellenarFormularioPresentacion(datos = PRESENTACION_POR_DEFECTO) {
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val ?? '';
  };

  setVal('pres-topbar-envio', datos.topbar_envio);
  setVal('pres-topbar-calidad', datos.topbar_calidad);
  setVal('pres-topbar-wa', datos.topbar_whatsapp);
  setVal('pres-hero-titulo', datos.hero_titulo);
  setVal('pres-hero-subtitulo', datos.hero_subtitulo);
  setVal('pres-footer-descripcion', datos.footer_descripcion);
  setVal('pres-cat-eyebrow', datos.catalogo_eyebrow);
  setVal('pres-cat-titulo', datos.catalogo_titulo);
  setVal('pres-logo-url', datos.logo_url);
  setVal('pres-banner-url', datos.banner_url);
}

function obtenerValoresFormularioPresentacion() {
  const getVal = (id, fallback) => {
    const el = document.getElementById(id);
    if (!el) return fallback;
    const limpio = String(el.value || '').trim();
    return limpio || fallback;
  };

  return {
    topbar_envio: getVal('pres-topbar-envio', PRESENTACION_POR_DEFECTO.topbar_envio),
    topbar_calidad: getVal('pres-topbar-calidad', PRESENTACION_POR_DEFECTO.topbar_calidad),
    topbar_whatsapp: getVal('pres-topbar-wa', PRESENTACION_POR_DEFECTO.topbar_whatsapp),
    hero_titulo: getVal('pres-hero-titulo', PRESENTACION_POR_DEFECTO.hero_titulo),
    hero_subtitulo: getVal('pres-hero-subtitulo', PRESENTACION_POR_DEFECTO.hero_subtitulo),
    footer_descripcion: getVal('pres-footer-descripcion', PRESENTACION_POR_DEFECTO.footer_descripcion),
    catalogo_eyebrow: getVal('pres-cat-eyebrow', PRESENTACION_POR_DEFECTO.catalogo_eyebrow),
    catalogo_titulo: getVal('pres-cat-titulo', PRESENTACION_POR_DEFECTO.catalogo_titulo),
    logo_url: getVal('pres-logo-url', PRESENTACION_POR_DEFECTO.logo_url),
    banner_url: getVal('pres-banner-url', PRESENTACION_POR_DEFECTO.banner_url)
  };
}

async function guardarPresentacionEnTabla(nombreTabla, filaActual, candidatosPayload) {
  let filaObjetivo = filaActual;

  if (!filaObjetivo) {
    const { data: filas } = await supabase
      .from(nombreTabla)
      .select('*')
      .order('id', { ascending: true })
      .limit(1);
    filaObjetivo = Array.isArray(filas) && filas.length ? filas[0] : null;
  }

  const payloadCombinado = {};
  for (const cand of candidatosPayload) {
    Object.entries(cand).forEach(([col, val]) => {
      if (val === undefined) return;
      if (!filaObjetivo || col in filaObjetivo) {
        payloadCombinado[col] = val;
      }
    });
  }

  if (!filaObjetivo) {
    const baseInsert = { ...candidatosPayload[0] };
    const payloadInsert = nombreTabla === 'presentacion_tienda'
      ? baseInsert
      : { id: 1, ...baseInsert };
    const { data: insertada, error: errInsert } = nombreTabla === 'presentacion_tienda'
      ? await supabase
          .from(nombreTabla)
          .insert([payloadInsert])
          .select('*')
          .maybeSingle()
      : await supabase
          .from(nombreTabla)
          .upsert([payloadInsert], { onConflict: 'id' })
          .select('*')
          .maybeSingle();

    if (errInsert) {
      return { ok: false, error: errInsert };
    }
    return { ok: true, data: insertada || payloadInsert, error: null };
  }

  const idFila = filaObjetivo.id ?? 1;

  if (!Object.keys(payloadCombinado).length) {
    return { ok: false, error: null };
  }

  if ('actualizado_en' in filaObjetivo) {
    payloadCombinado.actualizado_en = new Date().toISOString();
  }

  const { data: actualizada, error } = await supabase
    .from(nombreTabla)
    .update(payloadCombinado)
    .eq('id', idFila)
    .select('*')
    .maybeSingle();

  if (error) {
    return { ok: false, error };
  }

  return { ok: true, data: actualizada || { ...filaObjetivo, ...payloadCombinado }, error: null };
}

function registrarEventosPresentacionTienda() {
  const formPres = document.getElementById('form-presentacion-tienda');
  const btnCancelarPres = document.getElementById('btn-cancelar-presentacion');

  btnCancelarPres?.addEventListener('click', () => {
    rellenarFormularioPresentacion(presentacionCache);
    mostrarToastAdmin('Cambios de presentación descartados.');
  });

  formPres?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const nuevosDatos = obtenerValoresFormularioPresentacion();
      presentacionCache = { ...nuevosDatos };
      logoUrlCache = nuevosDatos.logo_url || logoUrlCache;
      guardarPresentacionEnLocalStorage(nuevosDatos);

      const candidatos = [
        {
          topbar_envio: nuevosDatos.topbar_envio,
          topbar_calidad: nuevosDatos.topbar_calidad,
          topbar_whatsapp: nuevosDatos.topbar_whatsapp,
          hero_titulo: nuevosDatos.hero_titulo,
          hero_subtitulo: nuevosDatos.hero_subtitulo,
          footer_descripcion: nuevosDatos.footer_descripcion,
          catalogo_eyebrow: nuevosDatos.catalogo_eyebrow,
          catalogo_titulo: nuevosDatos.catalogo_titulo,
          logo_url: nuevosDatos.logo_url,
          imagen_logo: nuevosDatos.logo_url,
          banner_url: nuevosDatos.banner_url,
          hero_imagen: nuevosDatos.banner_url
        },
        {
          barra_envio: nuevosDatos.topbar_envio,
          barra_calidad: nuevosDatos.topbar_calidad,
          barra_whatsapp: nuevosDatos.topbar_whatsapp,
          titulo_hero: nuevosDatos.hero_titulo,
          subtitulo_hero: nuevosDatos.hero_subtitulo,
          pie_descripcion: nuevosDatos.footer_descripcion,
          antetitulo_catalogo: nuevosDatos.catalogo_eyebrow,
          titulo_catalogo: nuevosDatos.catalogo_titulo,
          ruta_logo: nuevosDatos.logo_url,
          ruta_banner: nuevosDatos.banner_url
        }
      ];

      const { data: presTiendaRows } = await supabase
        .from('presentacion_tienda')
        .select('*')
        .limit(1);
      const presTiendaRow = Array.isArray(presTiendaRows) && presTiendaRows.length ? presTiendaRows[0] : null;

      let resPresTienda = { ok: false, data: null, error: null };
      if (presTiendaRow) {
        resPresTienda = await guardarPresentacionEnTabla('presentacion_tienda', presTiendaRow, candidatos);
        if (resPresTienda.error) {
          console.warn('No se pudo actualizar public.presentacion_tienda:', resPresTienda.error);
        }
      } else {
        const payloadPresTiendaInsert = {
          topbar_envio: nuevosDatos.topbar_envio,
          topbar_calidad: nuevosDatos.topbar_calidad,
          topbar_whatsapp: nuevosDatos.topbar_whatsapp,
          hero_titulo: nuevosDatos.hero_titulo,
          hero_subtitulo: nuevosDatos.hero_subtitulo,
          footer_descripcion: nuevosDatos.footer_descripcion,
          catalogo_eyebrow: nuevosDatos.catalogo_eyebrow,
          catalogo_titulo: nuevosDatos.catalogo_titulo,
          logo_url: nuevosDatos.logo_url,
          banner_url: nuevosDatos.banner_url
        };
        const { data: insPresTienda, error: errInsPresTienda } = await supabase
          .from('presentacion_tienda')
          .insert([payloadPresTiendaInsert])
          .select('*')
          .maybeSingle();
        if (errInsPresTienda) {
          console.warn('No se pudo insertar en public.presentacion_tienda:', errInsPresTienda);
        } else if (insPresTienda) {
          resPresTienda = { ok: true, data: insPresTienda, error: null };
        }
      }

      const { data: sitioRows } = await supabase
        .from('configuracion_sitio')
        .select('*')
        .order('id', { ascending: true })
        .limit(1);
      const sitioRow = Array.isArray(sitioRows) && sitioRows.length ? sitioRows[0] : null;

      const resSitio = await guardarPresentacionEnTabla('configuracion_sitio', sitioRow, candidatos);
      if (resSitio.error && !resPresTienda.ok) throw resSitio.error;

      const { data: cfgRows } = await supabase
        .from('configuracion')
        .select('*')
        .limit(1);
      const cfgRow = Array.isArray(cfgRows) && cfgRows.length ? cfgRows[0] : null;

      if (cfgRow) {
        const resCfg = await guardarPresentacionEnTabla('configuracion', cfgRow, candidatos);
        if (resCfg.error) {
          console.warn('No se pudo sincronizar public.configuracion:', resCfg.error);
        }
      }

      if (resSitio.data) {
        presentacionCache = {
          ...presentacionCache,
          ...extraerPresentacionDeFilaBD(resSitio.data)
        };
      }
      if (resPresTienda.data) {
        presentacionCache = {
          ...presentacionCache,
          ...extraerPresentacionDeFilaBD(resPresTienda.data)
        };
      }
      guardarPresentacionEnLocalStorage(presentacionCache);

      rellenarFormularioPresentacion(presentacionCache);
      mostrarToastAdmin('Presentación de tienda guardada.');
    } catch (err) {
      alert('Error al guardar presentación: ' + err.message);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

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
  const subcatSelect = document.getElementById('prod-subcategoria');
  const catBaseTexto = catSelect && catSelect.value
    ? catSelect.options[catSelect.selectedIndex]?.text || 'Accesorios'
    : 'Sin categoría';
  const subcatTexto = subcatSelect && subcatSelect.value
    ? subcatSelect.options[subcatSelect.selectedIndex]?.text || ''
    : '';
  const catTexto = subcatTexto ? `${catBaseTexto} · ${subcatTexto}` : catBaseTexto;

  const precioNum = Number(document.getElementById('prod-precio')?.value || 0);
  const esDesde = Boolean(document.getElementById('prod-es-desde')?.checked);
  const esNovedad = Boolean(document.getElementById('prod-destacado')?.checked);
  const estadoInfo = obtenerInfoEstadoProducto(document.getElementById('prod-estado')?.value);
  const colorInputVal = formatearTextoCapitalizado(document.getElementById('prod-color')?.value || '');
  const coloresPreview = [
    ...coloresProductoDraft,
    ...(colorInputVal && !coloresProductoDraft.some((c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(colorInputVal))
      ? [colorInputVal]
      : [])
  ];
  const colorVal = coloresPreview.join(', ');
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

  document.getElementById('prod-categoria')?.addEventListener('change', () => {
    poblarSelectSubcategoriasProducto(document.getElementById('prod-categoria').value);
    actualizarVistaPreviaProducto();
  });

  ['prod-subcategoria', 'prod-estado', 'prod-es-desde', 'prod-destacado', 'prod-archivo'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', actualizarVistaPreviaProducto);
  });
}

// ==========================================
// HISTORIAL / REGISTRO RÁPIDO DE COTIZACIONES (SUPABASE)
// ==========================================
function extraerDescuentoDesdeTextoDetalle(detalleTexto = '') {
  const match = String(detalleTexto || '').match(/(?:^|\r?\n)\s*Descuento:\s*-?\s*(?:S\/|\$|€|PEN|USD)?\s*(\d+(?:[.,]\d+)?)/i);
  if (!match) return 0;
  const num = Number(String(match[1]).replace(',', '.'));
  return Number.isNaN(num) || num < 0 ? 0 : num;
}

function limpiarDescuentoDeTextoDetalle(detalleTexto = '') {
  return String(detalleTexto || '')
    .replace(/(?:^|\r?\n)\s*Descuento:\s*-?\s*(?:S\/|\$|€|PEN|USD)?\s*\d+(?:[.,]\d+)?\s*$/gim, '')
    .trim();
}

function normalizarCotizacionBD(row) {
  const detalleRaw = row.detalle || '';
  const descColumna = Number(row.descuento ?? 0);
  const descuentoCalculado = !Number.isNaN(descColumna) && descColumna > 0
    ? descColumna
    : extraerDescuentoDesdeTextoDetalle(detalleRaw);

  return {
    id: row.id,
    fecha: row.fecha || row.creado_en || new Date().toISOString(),
    cliente: row.cliente || 'Cliente WhatsApp',
    detalle: detalleRaw,
    items: Array.isArray(row.items) ? row.items : [],
    descuento: descuentoCalculado,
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

const estadoConfiguracionPickerCot = new Map();

function crearEstadoInicialPickerProducto(prod) {
  const colores = normalizarListaColoresProducto(prod);
  return {
    presIdx: 0,
    coloresSeleccionados: colores.length ? [colores[0]] : [],
    ultimoColorActivo: colores.length ? colores[0] : '',
    cantidad: 1
  };
}

function resetearConfiguracionesPickerCotizacion() {
  estadoConfiguracionPickerCot.clear();
  productosCache.forEach((p) => {
    estadoConfiguracionPickerCot.set(Number(p.id), crearEstadoInicialPickerProducto(p));
  });
}

function obtenerConfiguracionPickerProducto(prod) {
  const prodId = Number(prod.id);
  const presentaciones = normalizarListaPresentacionesProducto(prod);
  const colores = normalizarListaColoresProducto(prod);

  let cfg = estadoConfiguracionPickerCot.get(prodId);
  if (!cfg) {
    cfg = crearEstadoInicialPickerProducto(prod);
    estadoConfiguracionPickerCot.set(prodId, cfg);
  }

  if (!Array.isArray(cfg.coloresSeleccionados)) {
    cfg.coloresSeleccionados = cfg.color ? [cfg.color] : (colores.length ? [colores[0]] : []);
  }

  if (cfg.presIdx >= presentaciones.length || cfg.presIdx < 0) {
    cfg.presIdx = 0;
  }

  if (colores.length > 0) {
    cfg.coloresSeleccionados = cfg.coloresSeleccionados.filter((colSel) =>
      colores.some((c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(colSel))
    );
    if (!cfg.coloresSeleccionados.length) {
      cfg.coloresSeleccionados = [colores[0]];
    }
    if (
      !cfg.ultimoColorActivo ||
      !cfg.coloresSeleccionados.some((c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(cfg.ultimoColorActivo))
    ) {
      cfg.ultimoColorActivo = cfg.coloresSeleccionados[cfg.coloresSeleccionados.length - 1];
    }
  } else {
    cfg.coloresSeleccionados = [];
    cfg.ultimoColorActivo = '';
  }

  return { cfg, presentaciones, colores };
}

function construirClaveItemCotizacion(prodId, presIdx, colorNombre = '') {
  const colorKey = obtenerTextoBusqueda(colorNombre || '');
  return `${Number(prodId)}::${Number(presIdx || 0)}::${colorKey}`;
}

function sincronizarVariantesProductoEnSeleccion(prod, cfg) {
  const prodId = Number(prod.id);
  const cant = Math.max(1, Number(cfg.cantidad) || 1);
  const coloresActivos = Array.isArray(cfg.coloresSeleccionados) ? cfg.coloresSeleccionados : [];

  Array.from(itemsCotizacionSeleccionados.keys()).forEach((k) => {
    const val = itemsCotizacionSeleccionados.get(k);
    if (val && Number(val.prodId) === prodId) {
      itemsCotizacionSeleccionados.delete(k);
    }
  });

  const clave = construirClaveItemCotizacion(prodId, cfg.presIdx, 'grupo');
  itemsCotizacionSeleccionados.set(clave, {
    prodId,
    presIdx: cfg.presIdx,
    colores: [...coloresActivos],
    color: coloresActivos.join(', '),
    cantidad: cant
  });
}

function obtenerSeleccionDetallada() {
  const lista = [];
  let sumaTotal = 0;

  const mapaPorProductoPres = new Map();

  itemsCotizacionSeleccionados.forEach((entry, itemKey) => {
    const prodId = typeof entry === 'object' && entry !== null ? Number(entry.prodId) : Number(itemKey);
    const prod = productosCache.find((p) => Number(p.id) === prodId);
    if (!prod) return;

    const presentaciones = normalizarListaPresentacionesProducto(prod);
    const presIdx = typeof entry === 'object' && entry !== null ? Math.max(0, Number(entry.presIdx) || 0) : 0;
    const presObj = presentaciones[presIdx] || presentaciones[0] || { presentacion: prod.presentacion || 'Unidad', precio: prod.precio || 0 };

    const cantNum = typeof entry === 'object' && entry !== null
      ? Math.max(1, Number(entry.cantidad) || 1)
      : Math.max(1, Number(entry) || 1);

    const coloresEntrada = [];
    if (typeof entry === 'object' && entry !== null) {
      if (Array.isArray(entry.colores)) {
        entry.colores.forEach((c) => {
          const fmt = formatearTextoCapitalizado(c || '');
          if (fmt && !coloresEntrada.some((x) => obtenerTextoBusqueda(x) === obtenerTextoBusqueda(fmt))) {
            coloresEntrada.push(fmt);
          }
        });
      }
      if (entry.color) {
        String(entry.color).split(',').forEach((c) => {
          const fmt = formatearTextoCapitalizado(c || '');
          if (fmt && !coloresEntrada.some((x) => obtenerTextoBusqueda(x) === obtenerTextoBusqueda(fmt))) {
            coloresEntrada.push(fmt);
          }
        });
      }
    }

    const precioUnit = Number(presObj.precio ?? prod.precio ?? 0);
    const unidadFmt = formatearUnidadAccesorio(presObj.presentacion || prod.presentacion);
    const claveGrupo = `${prodId}::${presIdx}`;

    if (!mapaPorProductoPres.has(claveGrupo)) {
      mapaPorProductoPres.set(claveGrupo, {
        key: String(itemKey),
        id: prodId,
        presIdx,
        nombre: formatearNombreAccesorio(prod.nombre),
        unidad: unidadFmt,
        colores: coloresEntrada,
        cantidad: cantNum,
        precioUnit
      });
    } else {
      const actual = mapaPorProductoPres.get(claveGrupo);
      actual.cantidad = Math.max(actual.cantidad, cantNum);
      coloresEntrada.forEach((c) => {
        if (!actual.colores.some((x) => obtenerTextoBusqueda(x) === obtenerTextoBusqueda(c))) {
          actual.colores.push(c);
        }
      });
    }
  });

  mapaPorProductoPres.forEach((it) => {
    const subtotal = it.cantidad * it.precioUnit;
    sumaTotal += subtotal;
    lista.push({
      ...it,
      color: it.colores.join(', '),
      subtotal
    });
  });

  return { lista, sumaTotal };
}

function obtenerDescuentoActualNumero() {
  const descInput = document.getElementById('cot-descuento');
  if (!descInput) return 0;
  const raw = String(descInput.value ?? '').replace(',', '.').trim();
  if (!raw) return 0;
  const num = Number(raw);
  if (Number.isNaN(num) || num < 0) return 0;
  return num;
}

function asegurarCampoDescuentoCotizacion() {
  const totalInput = document.getElementById('cot-total');
  const form = document.getElementById('form-cotizacion-rapida');
  let descInput = document.getElementById('cot-descuento');

  if (!descInput && totalInput) {
    const parentCol = totalInput.parentElement;
    if (parentCol) {
      let anchorEl = totalInput;
      const wrapper = totalInput.closest('.input-group, .field-wrapper, .form-field, .cot-monto-wrap');
      if (wrapper && wrapper.parentElement === parentCol) {
        anchorEl = wrapper;
      }

      const grupoDesc = document.createElement('div');
      grupoDesc.id = 'cot-descuento-grupo';
      grupoDesc.style.display = 'flex';
      grupoDesc.style.flexDirection = 'column';
      grupoDesc.style.alignItems = 'stretch';
      grupoDesc.style.gap = '5px';
      grupoDesc.style.marginTop = '10px';

      const labelDesc = document.createElement('label');
      labelDesc.htmlFor = 'cot-descuento';
      labelDesc.textContent = 'Descuento';
      labelDesc.style.margin = '0';
      labelDesc.style.fontSize = '0.85rem';
      labelDesc.style.fontWeight = '600';

      descInput = document.createElement('input');
      descInput.type = 'number';
      descInput.id = 'cot-descuento';
      descInput.name = 'cot_descuento';
      descInput.min = '0';
      descInput.step = '0.10';
      descInput.placeholder = '0.00';
      descInput.className = totalInput.className || '';
      descInput.style.width = '100%';
      descInput.style.minWidth = '0';
      descInput.style.margin = '0';
      descInput.setAttribute('aria-label', 'Descuento');

      grupoDesc.appendChild(labelDesc);
      grupoDesc.appendChild(descInput);
      anchorEl.insertAdjacentElement('afterend', grupoDesc);
    } else if (form) {
      descInput = document.createElement('input');
      descInput.type = 'number';
      descInput.id = 'cot-descuento';
      descInput.name = 'cot_descuento';
      descInput.min = '0';
      descInput.step = '0.10';
      descInput.placeholder = '0.00';
      form.appendChild(descInput);
    }
  }

  return descInput;
}

function sincronizarDetalleYTotalDesdeSeleccion({ forzar = false } = {}) {
  const detalleInput = convertirDetalleATextarea();
  const totalInput = document.getElementById('cot-total');
  const descInput = asegurarCampoDescuentoCotizacion();
  const resumenEl = document.getElementById('cot-seleccion-resumen');

  const { lista, sumaTotal } = obtenerSeleccionDetallada();

  if (resumenEl) {
    const totalItems = lista.length;
    resumenEl.textContent = `${totalItems} ${totalItems === 1 ? 'accesorio seleccionado' : 'accesorios seleccionados'}`;
  }

  if (lista.length > 0) {
    if (detalleInput && (forzar || !detalleEditadoManualmente)) {
      detalleInput.value = lista
        .map((it) => {
          const tagColor = it.color ? ` · Color: ${it.color}` : '';
          return `${it.nombre} (${it.cantidad} x ${it.unidad}${tagColor}) · ${monedaSimboloCache} ${it.subtotal.toFixed(2)}`;
        })
        .join('\n');
    }
    if (totalInput && (forzar || !montoEditadoManualmente)) {
      const descuentoAplicado = Math.min(sumaTotal, obtenerDescuentoActualNumero());
      const montoFinalConDescuento = Math.max(0, sumaTotal - descuentoAplicado);
      totalInput.value = montoFinalConDescuento.toFixed(2);
    }
  } else if (forzar) {
    if (detalleInput) detalleInput.value = '';
    if (descInput) descInput.value = '0';
    if (totalInput) totalInput.value = '';
    detalleEditadoManualmente = false;
    montoEditadoManualmente = false;
    descuentoEditadoManualmente = false;
  }
}

function renderListaAccesoriosCotizacion() {
  const contenedor = document.getElementById('cot-lista-accesorios');
  if (!contenedor) return;

  const termino = obtenerTextoBusqueda(document.getElementById('cot-buscar-accesorio')?.value || '');

  const filtrados = productosCache.filter((p) => {
    if (!termino) return true;
    const catNombre = obtenerNombreCategoriaProducto(p);
    const listaPres = normalizarListaPresentacionesProducto(p).map((pr) => pr.presentacion).join(' ');
    const listaCol = normalizarListaColoresProducto(p).join(' ');
    const texto = obtenerTextoBusqueda(`${p.nombre} ${listaPres} ${listaCol} ${catNombre}`);
    return texto.includes(termino);
  });

  if (!filtrados.length) {
    contenedor.innerHTML = '<p class="cot-picker-empty">No se encontraron accesorios con ese texto.</p>';
    return;
  }

  contenedor.innerHTML = filtrados.map((p) => {
    const prodId = Number(p.id);
    const { cfg, presentaciones, colores } = obtenerConfiguracionPickerProducto(p);
    const presActiva = presentaciones[cfg.presIdx] || presentaciones[0];
    const nombreFmt = formatearNombreAccesorio(p.nombre);
    const precioFmt = `${monedaSimboloCache} ${Number(presActiva?.precio || 0).toFixed(2)}`;
    const unidadFmt = formatearUnidadAccesorio(presActiva?.presentacion);
    const etiquetaLinea = `${nombreFmt} - ${precioFmt} x ${unidadFmt}`;

    const variantesSeleccionadas = Array.from(itemsCotizacionSeleccionados.values()).filter(
      (v) => v && Number(v.prodId) === prodId
    );
    const tieneAlgunaSeleccion = variantesSeleccionadas.length > 0;

    const tieneMultiplesPres = presentaciones.length > 1;
    const tieneColores = colores.length > 0;

    const presPillsHtml = tieneMultiplesPres
      ? `<div class="cot-picker-pres-group" role="radiogroup" aria-label="Presentaciones de ${escapeHtml(nombreFmt)}">
          ${presentaciones.map((pr, idx) => {
            const activa = idx === cfg.presIdx;
            const pMonto = `${monedaSimboloCache} ${Number(pr.precio || 0).toFixed(2)}`;
            const pUnidad = formatearUnidadAccesorio(pr.presentacion);
            return `
              <button
                type="button"
                class="cot-pres-pill ${activa ? 'is-active' : ''}"
                data-cot-pres-prod="${prodId}"
                data-cot-pres-idx="${idx}"
                aria-pressed="${activa}"
              >
                <span class="cot-pres-pill__dot" aria-hidden="true">${activa ? '✓' : ''}</span>
                <span><strong>${escapeHtml(pMonto)}</strong> x ${escapeHtml(pUnidad)}</span>
              </button>
            `;
          }).join('')}
        </div>`
      : '';

    const coloresDotsHtml = tieneColores
      ? `<div class="cot-picker-colors-group" role="group" aria-label="Colores de ${escapeHtml(nombreFmt)}">
          ${colores.map((colNombre) => {
            const activoCol = cfg.coloresSeleccionados.some(
              (c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(colNombre)
            );
            const hexCol = obtenerHexParaNombreColor(colNombre) || '#e41878';
            return `
              <button
                type="button"
                class="cot-color-dot-btn ${activoCol ? 'is-active' : ''}"
                data-cot-color-prod="${prodId}"
                data-cot-color-val="${escapeHtml(colNombre)}"
                style="background-color:${escapeHtml(hexCol)}"
                title="${escapeHtml(colNombre)}"
                aria-label="Color ${escapeHtml(colNombre)}"
                aria-pressed="${activoCol}"
              ></button>
            `;
          }).join('')}
          ${cfg.coloresSeleccionados.length
            ? `<span class="cot-color-selected-label">${escapeHtml(cfg.coloresSeleccionados.join(', '))}</span>`
            : ''}
        </div>`
      : '';

    return `
      <div class="cot-picker-row ${tieneAlgunaSeleccion ? 'is-selected' : ''}">
        <div class="cot-picker-main">
          <label class="cot-picker-check">
            <input
              type="checkbox"
              data-cot-check="${prodId}"
              ${tieneAlgunaSeleccion ? 'checked' : ''}
            />
            <span class="cot-picker-line" title="${escapeHtml(etiquetaLinea)}">${escapeHtml(etiquetaLinea)}</span>
          </label>

          <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
            <input
              type="number"
              min="1"
              step="1"
              class="cot-picker-qty"
              data-cot-qty="${prodId}"
              value="${cfg.cantidad}"
              aria-label="Cantidad de ${escapeHtml(nombreFmt)}"
            />
          </div>
        </div>

        ${(tieneMultiplesPres || tieneColores)
          ? `<div class="cot-picker-options">
              ${presPillsHtml}
              ${coloresDotsHtml}
            </div>`
          : ''}
      </div>
    `;
  }).join('');

  contenedor.querySelectorAll('[data-cot-pres-prod]').forEach((btnPres) => {
    btnPres.addEventListener('click', () => {
      const prodId = Number(btnPres.dataset.cotPresProd);
      const nuevoPresIdx = Number(btnPres.dataset.cotPresIdx);
      const prod = productosCache.find((p) => Number(p.id) === prodId);
      if (!prod) return;

      const { cfg } = obtenerConfiguracionPickerProducto(prod);
      cfg.presIdx = nuevoPresIdx;

      const yaSeleccionado = Array.from(itemsCotizacionSeleccionados.values()).some(
        (v) => v && Number(v.prodId) === prodId
      );
      if (yaSeleccionado) {
        sincronizarVariantesProductoEnSeleccion(prod, cfg);
      }

      detalleEditadoManualmente = false;
      montoEditadoManualmente = false;
      renderListaAccesoriosCotizacion();
      sincronizarDetalleYTotalDesdeSeleccion();
    });
  });

  contenedor.querySelectorAll('[data-cot-color-prod]').forEach((btnCol) => {
    btnCol.addEventListener('click', () => {
      const prodId = Number(btnCol.dataset.cotColorProd);
      const colorClicado = btnCol.dataset.cotColorVal || '';
      const prod = productosCache.find((p) => Number(p.id) === prodId);
      if (!prod) return;

      const { cfg } = obtenerConfiguracionPickerProducto(prod);
      const idxExistente = cfg.coloresSeleccionados.findIndex(
        (c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(colorClicado)
      );

      if (idxExistente !== -1) {
        if (cfg.coloresSeleccionados.length > 1) {
          cfg.coloresSeleccionados.splice(idxExistente, 1);
          cfg.ultimoColorActivo = cfg.coloresSeleccionados[cfg.coloresSeleccionados.length - 1] || '';
        }
      } else {
        cfg.coloresSeleccionados.push(colorClicado);
        cfg.ultimoColorActivo = colorClicado;
      }

      const yaSeleccionado = Array.from(itemsCotizacionSeleccionados.values()).some(
        (v) => v && Number(v.prodId) === prodId
      );
      if (yaSeleccionado) {
        sincronizarVariantesProductoEnSeleccion(prod, cfg);
      }

      detalleEditadoManualmente = false;
      montoEditadoManualmente = false;
      renderListaAccesoriosCotizacion();
      sincronizarDetalleYTotalDesdeSeleccion();
    });
  });

  contenedor.querySelectorAll('[data-cot-check]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const prodId = Number(chk.dataset.cotCheck);
      const prod = productosCache.find((p) => Number(p.id) === prodId);
      if (!prod) return;

      const { cfg, colores } = obtenerConfiguracionPickerProducto(prod);
      const qtyInput = contenedor.querySelector(`[data-cot-qty="${prodId}"]`);

      if (chk.checked) {
        const cant = Math.max(1, Number(qtyInput?.value) || cfg.cantidad || 1);
        cfg.cantidad = cant;
        if (!cfg.coloresSeleccionados.length && colores.length > 0) {
          cfg.coloresSeleccionados = [colores[0]];
        }
        sincronizarVariantesProductoEnSeleccion(prod, cfg);
      } else {
        Array.from(itemsCotizacionSeleccionados.entries()).forEach(([k, val]) => {
          if (val && Number(val.prodId) === prodId) {
            itemsCotizacionSeleccionados.delete(k);
          }
        });
        estadoConfiguracionPickerCot.set(prodId, crearEstadoInicialPickerProducto(prod));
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
      const prod = productosCache.find((p) => Number(p.id) === prodId);
      if (!prod) return;

      const { cfg } = obtenerConfiguracionPickerProducto(prod);
      const cant = Math.max(1, Number(qtyInput.value) || 1);
      cfg.cantidad = cant;

      const yaSeleccionado = Array.from(itemsCotizacionSeleccionados.values()).some(
        (v) => v && Number(v.prodId) === prodId
      );
      if (yaSeleccionado) {
        sincronizarVariantesProductoEnSeleccion(prod, cfg);
        detalleEditadoManualmente = false;
        montoEditadoManualmente = false;
        sincronizarDetalleYTotalDesdeSeleccion();
      }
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
      const colorTxt = formatearTextoCapitalizado(it.color || '') || '';
      const sub = Number(it.subtotal ?? (cant * Number(it.precioUnit ?? prodMatch?.precio ?? 0)));
      return {
        accesorio: colorTxt ? `${nombre} (${colorTxt})` : nombre,
        cantidadUnidad: `${cant} x ${unidad}`,
        montoItem: `${monedaSimboloCache} ${sub.toFixed(2)}`
      };
    });
  }

  const rawDetalle = limpiarDescuentoDeTextoDetalle(String(item.detalle || '').trim());
  const partes = rawDetalle
    .split(/\s*\r?\n\s*|\s*\|\s*|\s*,\s*(?=\d+\s*x\s+|[^,|]+\s*\(\d+\s*x\s+)/i)
    .map((s) => s.trim())
    .filter((s) => Boolean(s) && !/^descuento\s*:/i.test(s));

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
      const interiorParen = matchFormatoNuevo[3].trim();
      const partesParen = interiorParen.split(/\s*·\s*Color:\s*/i);
      const unidad = formatearUnidadAccesorio(partesParen[0]);
      const colorDetectado = partesParen[1] ? formatearTextoCapitalizado(partesParen[1]) : '';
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
        accesorio: colorDetectado ? `${accesorio} (${colorDetectado})` : accesorio,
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
    presentacionCache.logo_url,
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
  const descNumPdf = Number(cotizacion.descuento ?? extraerDescuentoDesdeTextoDetalle(cotizacion.detalle || '') ?? 0);

  if (descNumPdf > 0) {
    const subtotalBrutoPdf = totalNum + descNumPdf;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(80, 74, 88);
    doc.text(`Subtotal: ${monedaSimboloCache} ${subtotalBrutoPdf.toFixed(2)}`, pageWidth - margin - 4, y + 4, { align: 'right' });
    y += 5.5;
    doc.setTextColor(228, 24, 120);
    doc.text(`Descuento: -${monedaSimboloCache} ${descNumPdf.toFixed(2)}`, pageWidth - margin - 4, y + 4, { align: 'right' });
    y += 6.5;
  }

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
    const totalNum = Number(item.total || 0);
    const descNum = Number(item.descuento ?? extraerDescuentoDesdeTextoDetalle(item.detalle || '') ?? 0);
    const totalFmt = `${monedaSimboloCache} ${totalNum.toFixed(2)}`;
    const descFmt = `-${monedaSimboloCache} ${descNum.toFixed(2)}`;

    const detalleHtml = lineas.map((ln) => `
      <div class="cot-linea-item">
        <span class="cot-linea-accesorio">${escapeHtml(ln.accesorio)}</span>
        <span class="cot-linea-cant-unidad">${escapeHtml(ln.cantidadUnidad)}</span>
        <span class="cot-linea-subtotal">${escapeHtml(ln.montoItem)}</span>
      </div>
    `).join('') + (descNum > 0 ? `
      <div class="cot-linea-item cot-linea-descuento" style="margin-top:4px; padding-top:4px; border-top:1px dashed var(--border, #ebd8e3); font-size:0.84rem; color:var(--primary, #e41878); font-weight:600;">
        <span class="cot-linea-accesorio">Descuento</span>
        <span class="cot-linea-cant-unidad"></span>
        <span class="cot-linea-subtotal">${escapeHtml(descFmt)}</span>
      </div>
    ` : '');

    return `
      <tr>
        <td><small>${escapeHtml(formatearFechaCorta(item.fecha))}</small></td>
        <td>${escapeHtml(item.cliente || 'Cliente WhatsApp')}</td>
        <td class="cot-detalle-col">${detalleHtml}</td>
        <td class="cot-monto-total-col"><strong>${escapeHtml(totalFmt)}</strong></td>
        <td>
          <select class="cot-estado-inline" data-cot-estado="${escapeHtml(String(item.id))}" aria-label="Estado de cotización">
            <option value="cotizado" ${estado === 'cotizado' ? 'selected' : ''}>Cotizado</option>
            <option value="confirmado" ${estado === 'confirmado' ? 'selected' : ''}>Confirmado</option>
            <option value="cancelado" ${estado === 'cancelado' ? 'selected' : ''}>Cancelado</option>
          </select>
        </td>
        <td>
          <button type="button" class="btn btn-outline btn-sm cot-btn-pdf" data-cot-pdf="${escapeHtml(String(item.id))}">Generar PDF</button>
          <button type="button" class="btn btn-danger btn-sm" data-cot-del="${escapeHtml(String(item.id))}">Eliminar</button>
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

function recalcularTotalConDescuento() {
  const totalInput = document.getElementById('cot-total');
  if (!totalInput) return;

  const { lista, sumaTotal } = obtenerSeleccionDetallada();
  const descNum = obtenerDescuentoActualNumero();

  if (lista.length > 0) {
    const descAplicado = Math.min(sumaTotal, descNum);
    totalInput.value = Math.max(0, sumaTotal - descAplicado).toFixed(2);
    montoEditadoManualmente = false;
  } else if (montoEditadoManualmente) {
    const montoBaseManual = Math.max(0, Number(totalInput.value || 0));
    totalInput.value = Math.max(0, montoBaseManual - descNum).toFixed(2);
  } else if (descNum > 0) {
    totalInput.value = '0.00';
  }
}

function registrarEventosCotizaciones() {
  const buscarAccesorioInput = document.getElementById('cot-buscar-accesorio');
  const detalleInput = convertirDetalleATextarea();
  const totalInput = document.getElementById('cot-total');
  const descInput = asegurarCampoDescuentoCotizacion();

  buscarAccesorioInput?.addEventListener('input', renderListaAccesoriosCotizacion);

  detalleInput?.addEventListener('input', () => {
    detalleEditadoManualmente = true;
  });

  totalInput?.addEventListener('input', () => {
    montoEditadoManualmente = true;
  });

  descInput?.addEventListener('input', () => {
    descuentoEditadoManualmente = String(descInput.value || '').trim().length > 0;
    recalcularTotalConDescuento();
  });

  descInput?.addEventListener('change', () => {
    descuentoEditadoManualmente = String(descInput.value || '').trim().length > 0;
    recalcularTotalConDescuento();
  });

  document.getElementById('btn-cot-limpiar-items')?.addEventListener('click', () => {
    itemsCotizacionSeleccionados.clear();
    resetearConfiguracionesPickerCotizacion();
    descuentoEditadoManualmente = false;
    const campoDesc = asegurarCampoDescuentoCotizacion();
    if (campoDesc) campoDesc.value = '0';
    renderListaAccesoriosCotizacion();
    sincronizarDetalleYTotalDesdeSeleccion({ forzar: true });
  });

  document.getElementById('form-cotizacion-rapida')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const campoDetalle = convertirDetalleATextarea();
    const campoDescuento = asegurarCampoDescuentoCotizacion();
    const cliente = (document.getElementById('cot-cliente')?.value || '').trim() || 'Cliente WhatsApp';
    const detalleBase = (campoDetalle?.value || '').trim();
    const descuentoNum = obtenerDescuentoActualNumero();
    const total = Number(totalInput?.value || 0);
    const estado = document.getElementById('cot-estado')?.value || 'cotizado';

    if (!detalleBase || Number.isNaN(total) || total < 0) {
      alert('Completa el detalle y un monto válido.');
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    try {
      const { lista } = obtenerSeleccionDetallada();
      const detalleLimpio = limpiarDescuentoDeTextoDetalle(detalleBase);
      const detalleFinal = descuentoNum > 0
        ? `${detalleLimpio}\nDescuento: -${monedaSimboloCache} ${descuentoNum.toFixed(2)}`
        : detalleLimpio;

      const payload = {
        fecha: new Date().toISOString(),
        cliente,
        detalle: detalleFinal,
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

      const registroNormalizado = normalizarCotizacionBD(data);
      if (descuentoNum > 0 && (!registroNormalizado.descuento || registroNormalizado.descuento <= 0)) {
        registroNormalizado.descuento = descuentoNum;
      }

      cotizacionesCache.unshift(registroNormalizado);
      renderTablaCotizaciones();

      itemsCotizacionSeleccionados.clear();
      resetearConfiguracionesPickerCotizacion();
      detalleEditadoManualmente = false;
      montoEditadoManualmente = false;
      descuentoEditadoManualmente = false;
      e.target.reset();
      if (campoDetalle) campoDetalle.value = '';
      if (campoDescuento) campoDescuento.value = '';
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
    'sec-atributos': 'Buscar color o presentación...',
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

  const esPanelProductos =
    panelActivo.id === 'sec-productos' || Boolean(panelActivo.querySelector('#tbody-productos'));

  if (esPanelProductos) {
    renderTablaProductos();
  }

  const filas = panelActivo.querySelectorAll(
    '#tbody-cotizaciones tr, #sec-categorias tbody tr, #sec-atributos tbody tr, #sec-usuarios tbody tr'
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

  input.addEventListener('input', () => {
    paginaActualProductosAdmin = 1;
    aplicarFiltroBuscador();
  });

  btnLimpiar?.addEventListener('click', () => {
    input.value = '';
    paginaActualProductosAdmin = 1;
    aplicarFiltroBuscador();
    input.focus();
  });
}

async function cargarTodo() {
  await Promise.all([
    cargarCategorias(),
    cargarColoresDesdeBD(),
    cargarPresentacionesDesdeBD(),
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
function obtenerNombreCategoriaProducto(p) {
  const catPadreObj = p.categoria_id
    ? categoriasCache.find((c) => Number(c.id) === Number(p.categoria_id))
    : null;
  const subcatObj = p.subcategoria_id
    ? categoriasCache.find((c) => Number(c.id) === Number(p.subcategoria_id))
    : null;

  const nombrePadre = catPadreObj?.nombre || p.categorias?.nombre || p.categoria || '';
  const nombreSub = subcatObj?.nombre || '';

  if (nombrePadre && nombreSub) return `${nombrePadre} › ${nombreSub}`;
  return nombrePadre || nombreSub || 'Sin categoría';
}

async function cargarProductos() {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .order('orden', { ascending: true })
    .order('id', { ascending: false });

  if (error) {
    console.error('Error cargando productos:', error);
    return;
  }

  productosCache = data || [];
  const idsValidos = new Set(productosCache.map((p) => Number(p.id)));
  Array.from(itemsCotizacionSeleccionados.entries()).forEach(([key, entry]) => {
    const prodId = typeof entry === 'object' && entry !== null ? Number(entry.prodId) : Number(key);
    if (!idsValidos.has(prodId)) {
      itemsCotizacionSeleccionados.delete(key);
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

  inyectarEstilosPaginacionAdmin();

  const tablaEl = tbody.closest('table');
  const { topSlot, bottomSlot } = asegurarContenedoresPaginacionProductosAdmin(tablaEl);
  if (topSlot) topSlot.innerHTML = '';
  if (bottomSlot) bottomSlot.innerHTML = '';

  const filtrados = obtenerProductosFiltradosAdmin();
  const totalItems = filtrados.length;
  const totalPaginas = Math.max(1, Math.ceil(totalItems / ITEMS_POR_PAGINA_ADMIN));

  if (paginaActualProductosAdmin > totalPaginas) {
    paginaActualProductosAdmin = totalPaginas;
  }
  if (paginaActualProductosAdmin < 1) {
    paginaActualProductosAdmin = 1;
  }

  const inicioIdx = (paginaActualProductosAdmin - 1) * ITEMS_POR_PAGINA_ADMIN;
  const finIdx = Math.min(inicioIdx + ITEMS_POR_PAGINA_ADMIN, totalItems);
  const paginaItems = filtrados.slice(inicioIdx, finIdx);

  if (!paginaItems.length) {
    const mensajeVacio = productosCache.length
      ? 'No hay productos que coincidan con la búsqueda.'
      : 'No hay productos registrados.';
    tbody.innerHTML = `<tr><td colspan="6">${escapeHtml(mensajeVacio)}</td></tr>`;
    return;
  }

  if (totalPaginas > 1 && topSlot && bottomSlot) {
    topSlot.innerHTML = construirBarraPaginacionProductosAdmin(
      'top',
      inicioIdx,
      finIdx,
      totalItems,
      paginaActualProductosAdmin,
      totalPaginas
    );
    bottomSlot.innerHTML = construirBarraPaginacionProductosAdmin(
      'bottom',
      inicioIdx,
      finIdx,
      totalItems,
      paginaActualProductosAdmin,
      totalPaginas
    );
    vincularEventosPaginacionProductosAdmin(topSlot, totalPaginas);
    vincularEventosPaginacionProductosAdmin(bottomSlot, totalPaginas);
  }

  const bloqueadoAttr = edicionRapidaActiva ? '' : 'disabled';
  const claseBloqueado = edicionRapidaActiva ? '' : 'is-locked';

  tbody.innerHTML = paginaItems.map((p) => {
    const catNombre = obtenerNombreCategoriaProducto(p);
    const esNovedad = Boolean(p.destacado || p.novedad || p.es_novedad);
    const estadoInfo = obtenerInfoEstadoProducto(p.estado);
    const listaPres = normalizarListaPresentacionesProducto(p);
    const listaColores = normalizarListaColoresProducto(p);
    const textoColores = listaColores.length ? listaColores.join(', ') : (p.color || '');

    const presentacionesHtml = listaPres.map((item, idx) => {
      const montoTxt = Number(item.precio || 0).toFixed(2);
      const unidadTxt = String(item.presentacion || 'unidad').trim().toLowerCase() || 'unidad';

      if (edicionRapidaActiva) {
        return `
          <div class="inline-price-item">
            <input
              type="number"
              class="inline-price-input ${claseBloqueado}"
              data-inline-precio="${p.id}"
              data-pres-idx="${idx}"
              min="0"
              step="0.50"
              value="${montoTxt}"
              ${bloqueadoAttr}
              aria-label="Precio ${idx + 1} (${escapeHtml(unidadTxt)}) de ${escapeHtml(p.nombre)}"
              title="Editar precio y presionar Enter"
            />
            <span class="inline-price-unit">${escapeHtml(unidadTxt)}</span>
          </div>
        `;
      }

      return `
        <div class="inline-price-item">
          <span class="inline-price-amount">${escapeHtml(montoTxt)}</span>
          <span class="inline-price-unit">${escapeHtml(unidadTxt)}</span>
        </div>
      `;
    }).join('');

    return `
      <tr>
        <td>
          ${p.imagen_url
            ? `<img src="${escapeHtml(p.imagen_url)}" alt="${escapeHtml(p.nombre)}" />`
            : '<span>—</span>'}
        </td>
        <td>
          <strong>${escapeHtml(p.nombre)}</strong>
          ${textoColores ? `<br><small>Color: ${escapeHtml(textoColores)}</small>` : ''}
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
        <td class="inline-price-cell">
          <div class="inline-price-stack">${presentacionesHtml}</div>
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
        const presIdx = Math.max(0, Number(input.dataset.presIdx || 0));
        const prod = productosCache.find((item) => item.id === id);
        if (!prod) return;

        const listaActual = normalizarListaPresentacionesProducto(prod);
        const precioAnterior = Number(listaActual[presIdx]?.precio ?? (presIdx === 0 ? prod.precio : 0) ?? 0);

        const nuevoPrecio = Number(input.value);
        if (Number.isNaN(nuevoPrecio) || nuevoPrecio < 0) {
          input.value = precioAnterior.toFixed(2);
          return;
        }

        if (Math.abs(nuevoPrecio - precioAnterior) < 0.001) {
          input.value = precioAnterior.toFixed(2);
          return;
        }

        if (listaActual[presIdx]) {
          listaActual[presIdx] = { ...listaActual[presIdx], precio: nuevoPrecio };
        }

        const payloadActualizacion = {
          presentaciones: listaActual
        };
        if (presIdx === 0) {
          payloadActualizacion.precio = nuevoPrecio;
        }

        input.disabled = true;
        await actualizarCampoRapidoProducto(
          id,
          payloadActualizacion,
          `Precio actualizado a ${nuevoPrecio.toFixed(2)}`
        );
      };

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          input.blur();
        } else if (e.key === 'Escape') {
          const id = Number(input.dataset.inlinePrecio);
          const presIdx = Math.max(0, Number(input.dataset.presIdx || 0));
          const prod = productosCache.find((item) => item.id === id);
          if (prod) {
            const listaActual = normalizarListaPresentacionesProducto(prod);
            const precioAnterior = Number(listaActual[presIdx]?.precio ?? (presIdx === 0 ? prod.precio : 0) ?? 0);
            input.value = precioAnterior.toFixed(2);
          }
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

  let categoriaPadreId = prod.categoria_id || '';
  let subcategoriaId = prod.subcategoria_id || '';

  if (categoriaPadreId && !subcategoriaId) {
    const catAsignada = categoriasCache.find((c) => Number(c.id) === Number(categoriaPadreId));
    if (catAsignada && catAsignada.parent_id) {
      subcategoriaId = catAsignada.id;
      categoriaPadreId = catAsignada.parent_id;
    }
  }

  document.getElementById('prod-categoria').value = categoriaPadreId ? String(categoriaPadreId) : '';
  poblarSelectSubcategoriasProducto(categoriaPadreId, subcategoriaId);

  const listaPres = normalizarListaPresentacionesProducto(prod);
  const primeraPres = listaPres[0] || {
    presentacion: prod.presentacion || '',
    precio: prod.precio ?? 0
  };

  document.getElementById('prod-precio').value = primeraPres.precio ?? 0;
  document.getElementById('prod-estado').value = normalizarEstadoProducto(prod.estado);
  document.getElementById('prod-orden').value = prod.orden ?? 0;
  document.getElementById('prod-es-desde').checked = Boolean(prod.es_desde || prod.mostrar_desde);
  document.getElementById('prod-destacado').checked = Boolean(prod.destacado || prod.novedad || prod.es_novedad);
  document.getElementById('prod-descripcion').value = prod.descripcion || '';
  document.getElementById('prod-imagen-url').value = prod.imagen_url || '';
  document.getElementById('prod-archivo').value = '';

  const listaColores = normalizarListaColoresProducto(prod);
  const colorInput = document.getElementById('prod-color');
  if (colorInput) colorInput.value = '';
  coloresProductoDraft = [...listaColores];
  actualizarCirculoColorInputProducto();
  renderColoresProducto();

  const presentacionInput = document.getElementById('prod-presentacion');
  if (presentacionInput) presentacionInput.value = primeraPres.presentacion || '';

  presentacionesProductoDraft = listaPres.slice(1).map((item) => ({ ...item }));
  renderPresentacionesAdicionalesProducto();

  activarPestana('sec-productos');
  actualizarVistaPreviaProducto();

  const formEl = document.getElementById('form-producto');
  formEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  requestAnimationFrame(() => {
    nombreInput?.focus({ preventScroll: true });
    if (modoClon) {
      nombreInput?.select();
    }
  });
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
  poblarSelectSubcategoriasProducto('', '');

  const colorInput = document.getElementById('prod-color');
  if (colorInput) colorInput.value = '';
  coloresProductoDraft = [];
  actualizarCirculoColorInputProducto();
  renderColoresProducto();

  const presentacionInput = document.getElementById('prod-presentacion');
  if (presentacionInput) presentacionInput.value = '';

  presentacionesProductoDraft = [];
  renderPresentacionesAdicionalesProducto();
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
// 2. CATEGORÍAS Y SUBCATEGORÍAS (parent_id)
// ==========================================
let editandoModoCategoria = 'subcategoria';

function obtenerCategoriasPrincipales() {
  return categoriasCache.filter((c) => c.parent_id === null || c.parent_id === undefined || c.parent_id === '');
}

function obtenerSubcategoriasDe(parentId) {
  const pid = Number(parentId);
  if (!pid) return [];
  return categoriasCache.filter((c) => Number(c.parent_id) === pid);
}

function resetBloqueCategoriaPrincipal() {
  const idActual = document.getElementById('cat-id')?.value || '';
  if (idActual && editandoModoCategoria === 'principal') {
    document.getElementById('cat-id').value = '';
  }
  const nom = document.getElementById('cat-principal-nombre');
  const slug = document.getElementById('cat-principal-slug');
  const orden = document.getElementById('cat-principal-orden');
  const activa = document.getElementById('cat-principal-activa');
  const titulo = document.getElementById('titulo-bloque-cat-principal');
  const btn = document.getElementById('btn-guardar-cat-principal');
  if (nom) nom.value = '';
  if (slug) slug.value = '';
  if (orden) orden.value = '0';
  if (activa) activa.value = 'true';
  if (titulo) titulo.textContent = 'Categoría principal';
  if (btn) btn.textContent = 'Guardar categoría';
}

function resetBloqueSubcategoria() {
  const idActual = document.getElementById('cat-id')?.value || '';
  if (idActual && editandoModoCategoria === 'subcategoria') {
    document.getElementById('cat-id').value = '';
  }
  const padre = document.getElementById('cat-parent');
  const nom = document.getElementById('cat-nombre');
  const slug = document.getElementById('cat-slug');
  const orden = document.getElementById('cat-orden');
  const activa = document.getElementById('cat-activa');
  const titulo = document.getElementById('titulo-bloque-subcategoria');
  const btn = document.getElementById('btn-guardar-subcategoria');
  if (padre) padre.value = '';
  if (nom) nom.value = '';
  if (slug) slug.value = '';
  if (orden) orden.value = '0';
  if (activa) activa.value = 'true';
  if (titulo) titulo.textContent = 'Subcategoría';
  if (btn) btn.textContent = 'Guardar subcategoría';
}

function resetFormulariosCategorias() {
  document.getElementById('cat-id').value = '';
  editandoModoCategoria = 'subcategoria';
  resetBloqueCategoriaPrincipal();
  resetBloqueSubcategoria();
  poblarSelectCategoriasPadreForm();
}

async function guardarCategoriaPrincipalDesdeBloque() {
  const idActual = document.getElementById('cat-id')?.value || '';
  const idEdicion = idActual && editandoModoCategoria === 'principal' ? Number(idActual) : null;

  const nombre = (document.getElementById('cat-principal-nombre')?.value || '').trim();
  if (!nombre) {
    mostrarToastAdmin('Ingresa el nombre de la categoría principal.', true);
    document.getElementById('cat-principal-nombre')?.focus();
    return;
  }

  const slugRaw = (document.getElementById('cat-principal-slug')?.value || '').trim();
  const slug = generarSlug(slugRaw || nombre);
  const payload = {
    nombre,
    slug,
    parent_id: null,
    orden: Number(document.getElementById('cat-principal-orden')?.value || 0),
    activa: (document.getElementById('cat-principal-activa')?.value || 'true') === 'true'
  };

  const { error } = idEdicion
    ? await supabase.from('categorias').update(payload).eq('id', idEdicion)
    : await supabase.from('categorias').insert([payload]);

  if (error) {
    alert('Error al guardar categoría: ' + error.message);
    return;
  }

  resetFormulariosCategorias();
  await cargarCategorias();
  mostrarToastAdmin(idEdicion ? 'Categoría principal actualizada.' : 'Categoría principal guardada.');
}

async function guardarSubcategoriaDesdeBloque() {
  const idActual = document.getElementById('cat-id')?.value || '';
  const idEdicion = idActual && editandoModoCategoria === 'subcategoria' ? Number(idActual) : null;

  const parentRaw = document.getElementById('cat-parent')?.value || '';
  const parentId = parentRaw ? Number(parentRaw) : null;

  if (!parentId) {
    mostrarToastAdmin('Selecciona una categoría padre para la subcategoría.', true);
    document.getElementById('cat-parent')?.focus();
    return;
  }

  const nombre = (document.getElementById('cat-nombre')?.value || '').trim();
  if (!nombre) {
    mostrarToastAdmin('Ingresa el nombre de la subcategoría.', true);
    document.getElementById('cat-nombre')?.focus();
    return;
  }

  if (idEdicion && idEdicion === parentId) {
    alert('Una subcategoría no puede ser su propia categoría padre.');
    return;
  }

  if (idEdicion && obtenerSubcategoriasDe(idEdicion).length > 0) {
    alert('Esta categoría ya tiene subcategorías asignadas. No puede convertirse en subcategoría.');
    return;
  }

  const slugRaw = (document.getElementById('cat-slug')?.value || '').trim();
  const slug = generarSlug(slugRaw || nombre);
  const payload = {
    nombre,
    slug,
    parent_id: parentId,
    orden: Number(document.getElementById('cat-orden')?.value || 0),
    activa: (document.getElementById('cat-activa')?.value || 'true') === 'true'
  };

  const { error } = idEdicion
    ? await supabase.from('categorias').update(payload).eq('id', idEdicion)
    : await supabase.from('categorias').insert([payload]);

  if (error) {
    alert('Error al guardar subcategoría: ' + error.message);
    return;
  }

  resetFormulariosCategorias();
  await cargarCategorias();
  mostrarToastAdmin(idEdicion ? 'Subcategoría actualizada.' : 'Subcategoría guardada.');
}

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

  categoriasCache = (data || []).slice().sort((a, b) => {
    const ordA = Number(a.orden ?? 0);
    const ordB = Number(b.orden ?? 0);
    if (ordA !== ordB) return ordA - ordB;
    return Number(a.id ?? 0) - Number(b.id ?? 0);
  });
  poblarSelectCategoriasPadreForm();
  poblarSelectCategorias();
  renderTablaCategorias();
  renderTablaProductos();
}

function poblarSelectCategoriasPadreForm(excluirId = null) {
  const selectPadre = document.getElementById('cat-parent');
  if (!selectPadre) return;

  const valorActual = selectPadre.value;
  const principales = obtenerCategoriasPrincipales().filter(
    (c) => !excluirId || Number(c.id) !== Number(excluirId)
  );

  selectPadre.innerHTML =
    '<option value="">Selecciona una categoría padre</option>' +
    principales.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');

  if (valorActual && (!excluirId || Number(valorActual) !== Number(excluirId))) {
    selectPadre.value = valorActual;
  }
}

function poblarSelectSubcategoriasProducto(parentId, valorSeleccionado = '') {
  const selectSub = document.getElementById('prod-subcategoria');
  if (!selectSub) return;

  const pid = Number(parentId);
  const subcategorias = pid ? obtenerSubcategoriasDe(pid) : [];

  selectSub.innerHTML =
    `<option value="">${subcategorias.length ? 'Sin subcategoría' : (pid ? 'Sin subcategorías en esta categoría' : 'Elige primero una categoría')}</option>` +
    subcategorias.map((s) => `<option value="${s.id}">${escapeHtml(s.nombre)}</option>`).join('');

  selectSub.disabled = !pid || subcategorias.length === 0;

  if (valorSeleccionado && subcategorias.some((s) => Number(s.id) === Number(valorSeleccionado))) {
    selectSub.value = String(valorSeleccionado);
  } else {
    selectSub.value = '';
  }
}

function poblarSelectCategorias() {
  const select = document.getElementById('prod-categoria');
  if (!select) return;

  const valorActual = select.value;
  const subActual = document.getElementById('prod-subcategoria')?.value || '';
  const principales = obtenerCategoriasPrincipales();

  select.innerHTML = '<option value="">Sin categoría</option>' +
    principales.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');

  if (valorActual) {
    select.value = valorActual;
  }

  poblarSelectSubcategoriasProducto(select.value, subActual);
  actualizarVistaPreviaProducto();
}

function construirFilasJerarquicasCategorias() {
  const principales = obtenerCategoriasPrincipales();
  const idsPrincipales = new Set(principales.map((c) => Number(c.id)));
  const resultado = [];

  principales.forEach((padre) => {
    const hijas = obtenerSubcategoriasDe(padre.id);
    resultado.push({
      cat: padre,
      esSub: false,
      nombrePadre: null,
      totalSubcategorias: hijas.length
    });

    hijas.forEach((hija) => {
      resultado.push({
        cat: hija,
        esSub: true,
        nombrePadre: padre.nombre,
        totalSubcategorias: 0
      });
    });
  });

  categoriasCache.forEach((c) => {
    if (c.parent_id && !idsPrincipales.has(Number(c.parent_id))) {
      const padre = categoriasCache.find((p) => Number(p.id) === Number(c.parent_id));
      resultado.push({
        cat: c,
        esSub: true,
        nombrePadre: padre ? padre.nombre : `ID #${c.parent_id}`,
        totalSubcategorias: 0
      });
    }
  });

  return resultado;
}

function renderTablaCategorias() {
  const tbodyPrincipales = document.getElementById('tbody-categorias-principales');
  const tbodySubcategorias = document.getElementById('tbody-subcategorias');
  const tbodyLegacy = document.getElementById('tbody-categorias');

  const principales = obtenerCategoriasPrincipales();
  const subcategorias = categoriasCache.filter((c) => c.parent_id !== null && c.parent_id !== undefined && c.parent_id !== '');

  if (tbodyPrincipales) {
    if (!principales.length) {
      tbodyPrincipales.innerHTML = '<tr><td colspan="5">No hay categorías principales registradas.</td></tr>';
    } else {
      tbodyPrincipales.innerHTML = principales.map((c) => {
        const totalSub = obtenerSubcategoriasDe(c.id).length;
        return `
          <tr>
            <td>
              <strong>${escapeHtml(c.nombre)}</strong>
              ${totalSub > 0 ? `<span class="cat-parent-pill">${totalSub} ${totalSub === 1 ? 'subcategoría' : 'subcategorías'}</span>` : ''}
            </td>
            <td><code>${escapeHtml(c.slug)}</code></td>
            <td>${c.orden}</td>
            <td>${c.activa ? 'Activa' : 'Inactiva'}</td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" data-edit-cat="${c.id}">Editar</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-cat="${c.id}">Eliminar</button>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  if (tbodySubcategorias) {
    if (!subcategorias.length) {
      tbodySubcategorias.innerHTML = '<tr><td colspan="6">No hay subcategorías registradas.</td></tr>';
    } else {
      tbodySubcategorias.innerHTML = subcategorias.map((s) => {
        const padreObj = categoriasCache.find((p) => Number(p.id) === Number(s.parent_id));
        const nombrePadre = padreObj ? padreObj.nombre : `ID #${s.parent_id}`;
        return `
          <tr>
            <td><strong>${escapeHtml(s.nombre)}</strong></td>
            <td><span class="cat-parent-pill">${escapeHtml(nombrePadre)}</span></td>
            <td><code>${escapeHtml(s.slug)}</code></td>
            <td>${s.orden}</td>
            <td>${s.activa ? 'Activa' : 'Inactiva'}</td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" data-edit-cat="${s.id}">Editar</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-cat="${s.id}">Eliminar</button>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  if (!tbodyPrincipales && !tbodySubcategorias && tbodyLegacy) {
    if (!categoriasCache.length) {
      tbodyLegacy.innerHTML = '<tr><td colspan="5">No hay categorías registradas.</td></tr>';
    } else {
      const filas = construirFilasJerarquicasCategorias();
      tbodyLegacy.innerHTML = filas.map(({ cat: c, esSub, nombrePadre, totalSubcategorias }) => `
        <tr class="${esSub ? 'cat-sub-row' : ''}">
          <td>
            ${esSub
              ? `<span class="cat-tree-branch" aria-hidden="true">↳</span>${escapeHtml(c.nombre)}<span class="cat-parent-pill">${escapeHtml(nombrePadre || '')}</span>`
              : `<strong>${escapeHtml(c.nombre)}</strong>${totalSubcategorias > 0 ? `<span class="cat-parent-pill">${totalSubcategorias} ${totalSubcategorias === 1 ? 'subcategoría' : 'subcategorías'}</span>` : ''}`
            }
          </td>
          <td><code>${escapeHtml(c.slug)}</code></td>
          <td>${c.orden}</td>
          <td>${c.activa ? 'Activa' : 'Inactiva'}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" data-edit-cat="${c.id}">Editar</button>
            <button type="button" class="btn btn-danger btn-sm" data-del-cat="${c.id}">Eliminar</button>
          </td>
        </tr>
      `).join('');
    }
  }

  const contCat = document.getElementById('sec-categorias');
  if (!contCat) return;

  contCat.querySelectorAll('[data-edit-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = categoriasCache.find((item) => item.id === Number(btn.dataset.editCat));
      if (!cat) return;

      document.getElementById('cat-id').value = cat.id;

      if (cat.parent_id) {
        editandoModoCategoria = 'subcategoria';
        poblarSelectCategoriasPadreForm(cat.id);
        const selectPadre = document.getElementById('cat-parent');
        if (selectPadre) selectPadre.value = String(cat.parent_id);
        document.getElementById('cat-nombre').value = cat.nombre;
        document.getElementById('cat-slug').value = cat.slug;
        document.getElementById('cat-orden').value = cat.orden;
        document.getElementById('cat-activa').value = String(cat.activa);
        const tituloSub = document.getElementById('titulo-bloque-subcategoria');
        const btnSub = document.getElementById('btn-guardar-subcategoria');
        if (tituloSub) tituloSub.textContent = 'Editar subcategoría';
        if (btnSub) btnSub.textContent = 'Actualizar subcategoría';
        document.getElementById('bloque-subcategoria')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        editandoModoCategoria = 'principal';
        poblarSelectCategoriasPadreForm(cat.id);
        const pNom = document.getElementById('cat-principal-nombre');
        const pSlug = document.getElementById('cat-principal-slug');
        const pOrden = document.getElementById('cat-principal-orden');
        const pActiva = document.getElementById('cat-principal-activa');
        const tituloPri = document.getElementById('titulo-bloque-cat-principal');
        const btnPri = document.getElementById('btn-guardar-cat-principal');
        if (pNom) pNom.value = cat.nombre;
        if (pSlug) pSlug.value = cat.slug;
        if (pOrden) pOrden.value = cat.orden;
        if (pActiva) pActiva.value = String(cat.activa);
        if (tituloPri) tituloPri.textContent = 'Editar categoría principal';
        if (btnPri) btnPri.textContent = 'Actualizar categoría';
        document.getElementById('bloque-categoria-principal')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });

  contCat.querySelectorAll('[data-del-cat]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const catId = Number(btn.dataset.delCat);
      const tieneHijas = obtenerSubcategoriasDe(catId).length > 0;
      const msgConfirm = tieneHijas
        ? 'Esta categoría tiene subcategorías. Si la eliminas, sus subcategorías pasarán a ser categorías principales. ¿Continuar?'
        : '¿Eliminar esta categoría?';
      if (!confirm(msgConfirm)) return;

      const { error } = await supabase.from('categorias').delete().eq('id', catId);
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
  const [
    { data: sitioRows },
    { data: cfgRows },
    { data: presTiendaRows }
  ] = await Promise.all([
    supabase.from('configuracion_sitio').select('*').order('id', { ascending: true }).limit(1),
    supabase.from('configuracion').select('*').limit(1),
    supabase.from('presentacion_tienda').select('*').limit(1)
  ]);
  const data = Array.isArray(sitioRows) && sitioRows.length ? sitioRows[0] : null;
  const cfgRow = Array.isArray(cfgRows) && cfgRows.length ? cfgRows[0] : null;
  const presTiendaRow = Array.isArray(presTiendaRows) && presTiendaRows.length ? presTiendaRows[0] : null;

  if (!data || !Object.keys(data).length) {
    if (cfgRow) {
      presentacionCache = {
        ...presentacionCache,
        ...extraerPresentacionDeFilaBD(cfgRow)
      };
    }
    if (presTiendaRow) {
      presentacionCache = {
        ...presentacionCache,
        ...extraerPresentacionDeFilaBD(presTiendaRow)
      };
    }
    guardarPresentacionEnLocalStorage(presentacionCache);
    rellenarFormularioPresentacion(presentacionCache);
    rellenarFormularioColoresTienda(coloresTiendaCache);
    return;
  }

  monedaSimboloCache = (data.moneda_simbolo || data.moneda || 'S/').trim() || 'S/';
  nombreMarcaCache = (data.nombre_marca || data.nombre_negocio || 'Camila Accesorios').trim() || 'Camila Accesorios';
  lemaMarcaCache = (data.lema || '').trim();
  whatsappMarcaCache = (data.whatsapp_numero || data.whatsapp || '').trim();
  logoUrlCache = (presTiendaRow?.logo_url || data.logo_url || data.imagen_logo || presentacionCache.logo_url || 'img/logo.jpeg').trim();

  document.getElementById('cfg-marca').value = nombreMarcaCache;
  document.getElementById('cfg-lema').value = lemaMarcaCache;
  document.getElementById('cfg-wa').value = whatsappMarcaCache;
  document.getElementById('cfg-moneda').value = monedaSimboloCache;
  document.getElementById('cfg-mensaje-wa').value = data.mensaje_base_wa || '';
  document.getElementById('cfg-fb').value = data.url_facebook || data.facebook || '';
  document.getElementById('cfg-ig').value = data.url_instagram || data.instagram || '';
  document.getElementById('cfg-tt').value = data.url_tiktok || data.tiktok || '';

  const presDesdeSitio = extraerPresentacionDeFilaBD(data);
  const presDesdeCfg = cfgRow ? extraerPresentacionDeFilaBD(cfgRow) : {};
  const presDesdeTienda = presTiendaRow ? extraerPresentacionDeFilaBD(presTiendaRow) : {};

  presentacionCache = {
    ...presDesdeSitio,
    ...(cfgRow?.hero_titulo ? { hero_titulo: String(cfgRow.hero_titulo).trim() } : {}),
    ...(cfgRow?.hero_subtitulo ? { hero_subtitulo: String(cfgRow.hero_subtitulo).trim() } : {}),
    ...(cfgRow?.hero_imagen && !data.banner_url && !data.hero_imagen ? { banner_url: presDesdeCfg.banner_url } : {}),
    ...presDesdeTienda
  };

  guardarPresentacionEnLocalStorage(presentacionCache);
  rellenarFormularioPresentacion(presentacionCache);

  coloresTiendaCache = extraerColoresTiendaDeFilaBD(data);
  guardarColoresTiendaEnLocalStorage(coloresTiendaCache);
  rellenarFormularioColoresTienda(coloresTiendaCache);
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
  const inputPriNombre = document.getElementById('cat-principal-nombre');
  const inputPriSlug = document.getElementById('cat-principal-slug');
  inputPriNombre?.addEventListener('input', () => {
    const idVal = document.getElementById('cat-id')?.value || '';
    if (!idVal || editandoModoCategoria !== 'principal') {
      if (inputPriSlug) inputPriSlug.value = generarSlug(inputPriNombre.value);
    }
  });

  const inputCatNombre = document.getElementById('cat-nombre');
  const inputCatSlug = document.getElementById('cat-slug');
  inputCatNombre?.addEventListener('input', () => {
    const idVal = document.getElementById('cat-id')?.value || '';
    if (!idVal || editandoModoCategoria !== 'subcategoria') {
      if (inputCatSlug) inputCatSlug.value = generarSlug(inputCatNombre.value);
    }
  });

  document.getElementById('btn-guardar-cat-principal')?.addEventListener('click', guardarCategoriaPrincipalDesdeBloque);
  document.getElementById('btn-cancelar-cat-principal')?.addEventListener('click', resetFormulariosCategorias);

  document.getElementById('form-producto')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');

    const presInputRaw = (document.getElementById('prod-presentacion')?.value || '').trim();
    const precioInputRaw = (document.getElementById('prod-precio')?.value ?? '').toString().trim();

    const tienePrecioIngresado = precioInputRaw !== '' && !Number.isNaN(Number(precioInputRaw)) && Number(precioInputRaw) >= 0;
    const tienePresIngresada = presInputRaw.length > 0;
    const tieneDraft = presentacionesProductoDraft.length > 0;

    if (!tienePrecioIngresado && !tienePresIngresada && !tieneDraft) {
      mostrarToastAdmin('Ingresa un precio o agrega una presentación con +', true);
      document.getElementById('prod-precio')?.focus();
      return;
    }

    submitBtn.disabled = true;

    try {
      const id = document.getElementById('prod-id').value;
      const archivo = document.getElementById('prod-archivo').files[0];
      let imagen_url = document.getElementById('prod-imagen-url').value.trim() || null;

      if (archivo) {
        imagen_url = await subirImagenMedia(archivo, 'productos');
      }

      const categoriaRaw = document.getElementById('prod-categoria').value;
      const subcategoriaRaw = document.getElementById('prod-subcategoria')?.value || '';
      const esDesde = document.getElementById('prod-es-desde').checked;
      const destacado = document.getElementById('prod-destacado').checked;

      const coloresFinales = [];
      const addColorFinal = (rawVal) => {
        String(rawVal || '')
          .split(',')
          .forEach((parte) => {
            const fmt = formatearTextoCapitalizado(parte);
            if (!fmt) return;
            if (!coloresFinales.some((c) => obtenerTextoBusqueda(c) === obtenerTextoBusqueda(fmt))) {
              coloresFinales.push(fmt);
            }
          });
      };
      coloresProductoDraft.forEach(addColorFinal);
      addColorFinal(document.getElementById('prod-color')?.value || '');
      const colorVal = coloresFinales.length ? coloresFinales.join(', ') : null;

      let presentacionesFinales = [];

      if (tienePrecioIngresado || tienePresIngresada) {
        const presPrincipal = formatearTextoCapitalizado(presInputRaw) || 'Unidad';
        const precioPrincipal = tienePrecioIngresado ? Number(precioInputRaw) : 0;
        presentacionesFinales.push({ presentacion: presPrincipal, precio: precioPrincipal });
      }

      presentacionesProductoDraft.forEach((item) => {
        const idx = presentacionesFinales.findIndex(
          (p) => obtenerTextoBusqueda(p.presentacion) === obtenerTextoBusqueda(item.presentacion)
        );
        if (idx === -1) {
          presentacionesFinales.push({
            presentacion: formatearTextoCapitalizado(item.presentacion) || 'Unidad',
            precio: Number(item.precio) || 0
          });
        }
      });

      if (!presentacionesFinales.length) {
        presentacionesFinales = [{ presentacion: 'Unidad', precio: 0 }];
      }

      const presentacionPrincipalVal = presentacionesFinales[0].presentacion;
      const precioPrincipalNum = Number(presentacionesFinales[0].precio) || 0;

      for (const presItem of presentacionesFinales) {
        if (
          presItem.presentacion &&
          !presentacionesBDCache.some(
            (p) => obtenerTextoBusqueda(p.nombre || '') === obtenerTextoBusqueda(presItem.presentacion)
          )
        ) {
          const { error: presErr } = await supabase
            .from('presentacion')
            .insert([{
              nombre: presItem.presentacion,
              etiqueta_corta: presItem.presentacion.toLowerCase(),
              unidades: 1,
              orden: presentacionesBDCache.length,
              activa: true
            }]);
          if (!presErr) {
            await cargarPresentacionesDesdeBD();
          }
        }
      }

      const payload = {
        nombre: document.getElementById('prod-nombre').value.trim(),
        categoria_id: categoriaRaw ? Number(categoriaRaw) : null,
        subcategoria_id: categoriaRaw && subcategoriaRaw ? Number(subcategoriaRaw) : null,
        precio: precioPrincipalNum,
        estado: normalizarEstadoProducto(document.getElementById('prod-estado').value),
        orden: Number(document.getElementById('prod-orden').value || 0),
        es_desde: esDesde,
        mostrar_desde: esDesde,
        destacado,
        novedad: destacado,
        es_novedad: destacado,
        color: colorVal,
        presentacion: presentacionPrincipalVal,
        presentaciones: presentacionesFinales,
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
    await guardarSubcategoriaDesdeBloque();
  });

  document.getElementById('btn-guardar-subcategoria')?.addEventListener('click', async (e) => {
    e.preventDefault();
    await guardarSubcategoriaDesdeBloque();
  });

  document.getElementById('bloque-subcategoria')?.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') {
      e.preventDefault();
      await guardarSubcategoriaDesdeBloque();
    }
  });

  document.getElementById('btn-cancelar-cat')?.addEventListener('click', resetFormulariosCategorias);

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
