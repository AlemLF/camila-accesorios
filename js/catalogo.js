import { supabase } from './supabase.js';

const CLAVE_BOLSA = 'camila_accesorios_bolsa_sesion_v1';
const CLAVE_BOLSA_LEGADO = 'camila_accesorios_bolsa_v1';
const CLAVE_FAVORITOS = 'camila_accesorios_favoritos_v1';
const CLAVE_VISTOS = 'camila_accesorios_vistos_v1';
const MAX_VISTOS = 4;

const PALETA_COLORES = [
  'Rojo',
  'Dorado',
  'Plateado',
  'Rosado',
  'Fucsia',
  'Celeste',
  'Azul',
  'Blanco',
  'Negro',
  'Verde',
  'Morado',
  'Lila',
  'Amarillo',
  'Coral',
  'Beige'
];

const state = {
  productos: [],
  categorias: [],
  categoriaActiva: 'todas',
  precioMin: 0,
  precioMax: 100,
  colorActivo: 'todos',
  busqueda: '',
  orden: 'recientes',
  soloNovedades: false,
  soloFavoritos: false,
  favoritosIds: [],
  vistosIds: [],
  moneda: 'S/',
  whatsapp: '51900000000',
  mensajeBaseWa: 'Hola, deseo consultar sobre sus accesorios.',
  productoSeleccionado: null
};

const els = {
  grid: document.getElementById('grid-productos'),
  listaCategorias: document.getElementById('lista-categorias'),
  countTodas: document.getElementById('count-todas'),
  contadorResultados: document.getElementById('contador-resultados'),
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
      consultarModeloPorWhatsApp(state.productoSeleccionado);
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

function consultarModeloPorWhatsApp(prod) {
  if (!prod) return;
  const precioTexto = formatearPrecioConPresentacion(prod);
  const pres = obtenerPresentacionProducto(prod);
  const imgUrl = String(prod.imagen_url || prod.imagen || prod.foto || '').trim();
  const lineaFoto = /^https?:\/\//i.test(imgUrl) ? `\nFoto: ${imgUrl}` : '';
  const detallePres = pres ? `\nPresentación: ${pres}` : '';

  const mensaje =
    `Hola Camila Accesorios, deseo consultar sobre este modelo:\n\n` +
    `• Modelo: ${prod.nombre}\n` +
    `• Precio: ${precioTexto}${detallePres}${lineaFoto}\n\n` +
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

function agregarProductoRapido(prod, cantidad = 1) {
  if (!prod) return;
  const imgProducto = prod.imagen_url || prod.imagen || prod.foto || '';
  const presentacionProd = obtenerPresentacionProducto(prod);
  const lista = leerBolsa();

  const existente = lista.find(
    (i) =>
      String(i.id) === String(prod.id) &&
      String(i.presentacion || '').toLowerCase() === presentacionProd.toLowerCase()
  );

  if (existente) {
    existente.cantidad = (Number(existente.cantidad) || 1) + Number(cantidad || 1);
    if (!existente.imagen && imgProducto) {
      existente.imagen = imgProducto;
    }
    if (!existente.presentacion && presentacionProd) {
      existente.presentacion = presentacionProd;
    }
  } else {
    lista.push({
      id: prod.id,
      nombre: prod.nombre,
      precio: Number(prod.precio) || 0,
      es_desde: esDesdePrecio(prod),
      presentacion: presentacionProd,
      imagen: imgProducto,
      moneda: state.moneda,
      cantidad: Math.max(1, Number(cantidad) || 1)
    });
  }

  guardarBolsa(lista);
  renderizarBolsa();

  const detallePres = presentacionProd ? ` (${presentacionProd})` : '';
  mostrarAvisoRapido(`Agregado: ${prod.nombre}${detallePres}`);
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

    return `
      <div class="bolsa-item">
        <div class="bolsa-item__info">
          ${item.imagen ? `<img src="${item.imagen}" alt="${item.nombre}" class="bolsa-item__img" />` : ''}
          <div class="bolsa-item__meta">
            <strong class="bolsa-item__nombre">${item.nombre}</strong>
            <span class="bolsa-item__unit">${presTexto} · Cant: ${cant}</span>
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

async function cargarConfiguracion() {
  aplicarEnlacesContacto();

  const rutaImagenLocal = 'img/banner.jpeg';
  const heroImg = document.getElementById('hero-imagen');
  if (heroImg) {
    heroImg.src = rutaImagenLocal;
  }

  try {
    const [{ data: sitio }, { data: cfg }] = await Promise.all([
      supabase.from('configuracion_sitio').select('*').limit(1).maybeSingle(),
      supabase.from('configuracion').select('*').limit(1).maybeSingle()
    ]);

    const data = { ...(cfg || {}), ...(sitio || {}) };
    if (!data || !Object.keys(data).length) return;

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

    if (data.hero_titulo) {
      const heroTitle = document.getElementById('hero-titulo');
      if (heroTitle) heroTitle.textContent = data.hero_titulo;
    }
    if (data.hero_subtitulo) {
      const heroSub = document.getElementById('hero-subtitulo');
      if (heroSub) heroSub.textContent = data.hero_subtitulo;
    }

    if (heroImg) {
      heroImg.src = rutaImagenLocal;
    }

    configurarEnlaceRedSocial('footer-instagram', data.url_instagram || data.instagram);
    configurarEnlaceRedSocial('footer-facebook', data.url_facebook || data.facebook);
    configurarEnlaceRedSocial('footer-tiktok', data.url_tiktok || data.tiktok);
  } catch (_) {
    aplicarEnlacesContacto();
  }
}

function esDesdePrecio(prod) {
  return Boolean(prod.es_desde || prod.mostrar_desde);
}

function esNovedad(prod) {
  return Boolean(prod.novedad || prod.es_novedad || prod.destacado);
}

function capitalizarTexto(texto = '') {
  const limpio = String(texto || '').trim().replace(/\s+/g, ' ');
  if (!limpio) return '';
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
}

function obtenerColoresProducto(prod) {
  const encontrados = new Set();

  if (prod.color) {
    String(prod.color)
      .split(/[,/|-]+/)
      .map((c) => capitalizarTexto(c))
      .filter(Boolean)
      .forEach((c) => encontrados.add(c));
  }

  const texto = `${prod.nombre || ''} ${prod.descripcion || ''}`.toLowerCase();
  PALETA_COLORES.forEach((color) => {
    const regex = new RegExp(`\\b${color.toLowerCase()}(?:a|as|os|s)?\\b`, 'i');
    if (regex.test(texto)) {
      encontrados.add(color);
    }
  });

  return [...encontrados];
}

function perteneceACategoria(prod, cat) {
  if (prod.categoria_id !== undefined && prod.categoria_id !== null) {
    return String(prod.categoria_id) === String(cat.id);
  }
  if (prod.categoria && cat.nombre) {
    return String(prod.categoria).toLowerCase().trim() === String(cat.nombre).toLowerCase().trim();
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

async function cargarDatos() {
  limpiarBolsaLegada();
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
    els.grid.innerHTML = `<p class="empty-state">Error al cargar productos: ${errProds.message}</p>`;
    els.contadorResultados.textContent = '0 productos encontrados';
    return;
  }

  if (errCats) {
    console.error('Error cargando categorías:', errCats);
  }

  state.categorias = (cats || []).filter((c) => c.activa !== false);
  state.productos = (prods || []).filter((p) => {
    const estado = (p.estado || '').toString().toLowerCase().trim();
    return estado !== 'agotado' && estado !== 'inactivo' && estado !== 'oculto';
  });

  configurarRangoPrecio();
  renderCategorias();
  renderColores();
  actualizarControlesFavoritosUI();
  renderCatalogo();
  renderizarVistosRecientes();
  renderizarBolsa();
}

function renderCategorias() {
  if (els.countTodas) {
    els.countTodas.textContent = String(state.productos.length);
  }

  const itemsHtml = state.categorias.map((cat) => {
    const cantidad = state.productos.filter((p) => perteneceACategoria(p, cat)).length;
    const activa = String(state.categoriaActiva) === String(cat.id) ? 'is-active' : '';
    return `
      <li>
        <button type="button" class="category-btn ${activa}" data-categoria="${cat.id}">
          <span>${cat.nombre}</span>
          <span class="category-count">${cantidad}</span>
        </button>
      </li>
    `;
  }).join('');

  const btnTodas = els.listaCategorias.querySelector('[data-categoria="todas"]')?.closest('li');
  els.listaCategorias.innerHTML = '';
  if (btnTodas) {
    btnTodas.querySelector('.category-btn').classList.toggle('is-active', state.categoriaActiva === 'todas');
    els.listaCategorias.appendChild(btnTodas);
  }
  els.listaCategorias.insertAdjacentHTML('beforeend', itemsHtml);

  els.listaCategorias.querySelectorAll('.category-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.categoriaActiva = btn.dataset.categoria;
      state.soloNovedades = false;
      state.soloFavoritos = false;
      actualizarControlesFavoritosUI();
      renderCategorias();
      renderCatalogo();
      renderizarVistosRecientes();
    });
  });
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
  return encontrada ? encontrada.nombre : (prod.categoria || 'Accesorios');
}

function actualizarEstadoBotonesFiltro() {
  if (!els.btnLimpiar) return;
  const maxActual = Number(els.rangoPrecio?.max) || state.precioMax;
  const hayFiltroActivo =
    state.categoriaActiva !== 'todas' ||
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

  const lista = state.productos.filter((prod) => {
    const precio = Number(prod.precio) || 0;
    const nombre = (prod.nombre || '').toLowerCase();
    const desc = (prod.descripcion || '').toLowerCase();
    const pres = (prod.presentacion || '').toLowerCase();
    const q = state.busqueda.trim().toLowerCase();

    const pasaCategoria =
      state.categoriaActiva === 'todas' ||
      (categoriaSeleccionada ? perteneceACategoria(prod, categoriaSeleccionada) : false);

    const pasaPrecio = precio <= Number(state.precioMax);

    const coloresProd = obtenerColoresProducto(prod).map((c) => c.toLowerCase());
    const pasaColor =
      state.colorActivo === 'todos' ||
      coloresProd.includes(state.colorActivo.toLowerCase().trim());

    const pasaBusqueda = !q || nombre.includes(q) || desc.includes(q) || pres.includes(q);
    const pasaNovedad = !state.soloNovedades || esNovedad(prod);
    const pasaFavorito = !state.soloFavoritos || esFavorito(prod.id);

    return pasaCategoria && pasaPrecio && pasaColor && pasaBusqueda && pasaNovedad && pasaFavorito;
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

function renderCatalogo() {
  const filtrados = filtrarYOrdenar();
  actualizarEstadoBotonesFiltro();

  if (els.contadorResultados) {
    const sufijo = state.soloFavoritos ? ' en favoritos' : '';
    els.contadorResultados.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'producto encontrado' : 'productos encontrados'}${sufijo}`;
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

  els.grid.innerHTML = filtrados.map((prod) => {
    const imgUrl = prod.imagen_url || 'https://via.placeholder.com/400x400?text=Camila+Accesorios';
    const precioTexto = formatearPrecioTarjeta(prod);
    const favActivo = esFavorito(prod.id);
    const estadoInfo = obtenerInfoEstadoProducto(prod.estado);

    return `
      <article class="product-card" data-id="${prod.id}">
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
}

function abrirDetalle(prod) {
  inicializarControlesFavoritosYRecientes();
  state.productoSeleccionado = prod;
  els.detalleImg.src = prod.imagen_url || 'https://via.placeholder.com/400x400?text=Camila+Accesorios';
  els.detalleImg.alt = prod.nombre;
  els.detalleCat.textContent = obtenerNombreCategoria(prod);
  els.detalleTitulo.textContent = prod.nombre;
  els.detallePrecio.textContent = formatearPrecioConPresentacion(prod);
  els.detalleDesc.textContent = prod.descripcion || 'Accesorio artesanal hecho con dedicación.';
  actualizarControlesFavoritosUI();
  els.modalDetalle.hidden = false;
  registrarProductoVisto(prod);
}

function actualizarEstadoMenu(seccionActiva) {
  document.querySelectorAll('.nav-menu .nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const esNovedadLink = link.id === 'nav-novedades';
    let activa = false;

    if (seccionActiva === 'inicio') {
      activa = href === '#inicio';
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
  actualizarControlesFavoritosUI();
  renderCategorias();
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
  els.modalDetalle.hidden = true;
});

els.modalDetalle?.addEventListener('click', (e) => {
  if (e.target === els.modalDetalle) els.modalDetalle.hidden = true;
});

els.detalleAgregar?.addEventListener('click', () => {
  if (!state.productoSeleccionado) return;
  agregarProductoRapido(state.productoSeleccionado, 1);
  els.modalDetalle.hidden = true;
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
    const imgUrl = String(i.imagen || i.imagen_url || i.foto || '').trim();
    const lineaFoto = /^https?:\/\//i.test(imgUrl) ? `\n  Foto: ${imgUrl}` : '';
    return `• ${cant}x ${i.nombre}${presTexto} → ${formatearPrecio(subtotalItem)}${lineaFoto}`;
  });

  const total = items.reduce((acc, i) => acc + (Number(i.precio) || 0) * (Number(i.cantidad) || 1), 0);
  const texto = `${state.mensajeBaseWa || 'Hola Camila Accesorios, deseo realizar el siguiente pedido:'}\n\n${lineas.join('\n\n')}\n\nTotal estimado: ${formatearPrecio(total)}`;

  window.open(construirUrlWhatsApp(texto), '_blank', 'noopener,noreferrer');
  vaciarBolsa();
  mostrarAvisoRapido('Pedido enviado por WhatsApp. Tu bolsa ahora está en 0.');
});

els.rangoPrecio?.addEventListener('input', (e) => {
  state.precioMax = Number(e.target.value);
  if (els.valorPrecio) {
    els.valorPrecio.textContent = formatearPrecio(state.precioMax);
  }
  renderCatalogo();
});

els.selectColor?.addEventListener('change', (e) => {
  state.colorActivo = e.target.value;
  renderCatalogo();
});

els.inputBuscar?.addEventListener('input', (e) => {
  state.busqueda = e.target.value;
  renderCatalogo();
});

els.selectOrden?.addEventListener('change', (e) => {
  state.orden = e.target.value;
  renderCatalogo();
});

document.querySelectorAll('.nav-menu .nav-link').forEach((link) => {
  const href = link.getAttribute('href') || '';
  const esNovedadLink = link.id === 'nav-novedades';

  if (esNovedadLink) {
    link.addEventListener('click', () => {
      state.soloNovedades = true;
      state.soloFavoritos = false;
      actualizarControlesFavoritosUI();
      renderCatalogo();
      renderizarVistosRecientes();
      actualizarEstadoMenu('novedades');
    });
  } else if (href === '#catalogo-seccion') {
    link.addEventListener('click', () => {
      mostrarCatalogoCompleto({ scroll: true });
    });
  } else if (href === '#inicio') {
    link.addEventListener('click', () => {
      state.soloNovedades = false;
      state.soloFavoritos = false;
      actualizarControlesFavoritosUI();
      renderCatalogo();
      renderizarVistosRecientes();
      actualizarEstadoMenu('inicio');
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
  state.colorActivo = 'todos';
  state.busqueda = '';
  state.orden = 'recientes';
  state.soloNovedades = false;
  state.soloFavoritos = false;
  state.precioMax = maxReset;

  if (els.rangoPrecio) els.rangoPrecio.value = String(maxReset);
  if (els.valorPrecio) els.valorPrecio.textContent = formatearPrecio(maxReset);
  if (els.selectColor) els.selectColor.value = 'todos';
  if (els.inputBuscar) els.inputBuscar.value = '';
  if (els.selectOrden) els.selectOrden.value = 'recientes';

  actualizarControlesFavoritosUI();
  renderCategorias();
  renderCatalogo();
  renderizarVistosRecientes();
  actualizarEstadoMenu('catalogo');
});

cargarDatos();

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

inicializarLupaDetalle(2.4);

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

inicializarVisorImagenAmpliada();