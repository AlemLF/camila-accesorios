const CLAVE_BOLSA = 'camila_accesorios_bolsa_sesion_v1';
const CLAVE_BOLSA_LEGADO = 'camila_accesorios_bolsa_v1';
const DEFAULT_WHATSAPP = '51900000000';
const DEFAULT_MONEDA = 'S/';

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
  const normalizados = (Array.isArray(items) ? items : []).map((item) => ({
    id: item.id,
    nombre: String(item.nombre || 'Accesorio'),
    precio: Number(item.precio) || 0,
    es_desde: Boolean(item.es_desde),
    presentacion: String(item.presentacion || '').trim(),
    color: String(item.color || '').trim(),
    imagen: item.imagen || item.imagen_url || item.foto || '',
    moneda: String(item.moneda || DEFAULT_MONEDA).trim() || DEFAULT_MONEDA,
    cantidad: Math.max(1, Number(item.cantidad) || 1)
  }));

  try {
    sessionStorage.setItem(CLAVE_BOLSA, JSON.stringify(normalizados));
  } catch (_) {}

  window.dispatchEvent(new CustomEvent('bolsa-actualizada', { detail: normalizados }));
  return normalizados;
}

function vaciarBolsa() {
  limpiarBolsaLegada();
  try {
    sessionStorage.removeItem(CLAVE_BOLSA);
  } catch (_) {}
  window.dispatchEvent(new CustomEvent('bolsa-actualizada', { detail: [] }));
  renderBolsa();
}

function obtenerMoneda(items = []) {
  const encontrada = items.find((i) => i && String(i.moneda || '').trim());
  return encontrada ? String(encontrada.moneda).trim() : DEFAULT_MONEDA;
}

function formatearMonto(monto, moneda = DEFAULT_MONEDA) {
  return `${moneda} ${(Number(monto) || 0).toFixed(2)}`;
}

function obtenerNumeroWhatsapp() {
  const elWa = document.getElementById('footer-whatsapp') || document.getElementById('topbar-whatsapp-link');
  if (elWa && elWa.href) {
    const match = elWa.href.match(/wa\.me\/(\d+)/);
    if (match && match[1]) return match[1];
  }
  return DEFAULT_WHATSAPP;
}

function renderBolsa() {
  const contenedor = document.getElementById('items-bolsa');
  const totalEl = document.getElementById('total-bolsa');
  const contadorEl = document.getElementById('contador-bolsa');
  const items = leerBolsa();
  const moneda = obtenerMoneda(items);

  const totalUnidades = items.reduce((acc, item) => acc + (Number(item.cantidad) || 1), 0);
  if (contadorEl) contadorEl.textContent = String(totalUnidades);

  if (!contenedor) return;

  if (!items.length) {
    contenedor.innerHTML = '<p class="empty-state">Tu bolsa está vacía.</p>';
    if (totalEl) totalEl.textContent = formatearMonto(0, moneda);
    return;
  }

  let total = 0;
  contenedor.innerHTML = items.map((item, idx) => {
    const cant = Number(item.cantidad) || 1;
    const precioUnit = Number(item.precio) || 0;
    const subtotal = precioUnit * cant;
    total += subtotal;

    const prefijo = item.es_desde ? 'Desde ' : '';
    const presEtiqueta = item.presentacion
      ? `${prefijo}${formatearMonto(precioUnit, item.moneda || moneda)} x ${item.presentacion}`
      : `${prefijo}${formatearMonto(precioUnit, item.moneda || moneda)} c/u`;
    const colorEtiqueta = item.color ? ` · Color: ${item.color}` : '';

    return `
      <div class="bolsa-item">
        <div class="bolsa-item__info">
          ${item.imagen ? `<img src="${item.imagen}" alt="${item.nombre}" class="bolsa-item__img" />` : ''}
          <div class="bolsa-item__meta">
            <strong class="bolsa-item__nombre">${item.nombre}</strong>
            <span class="bolsa-item__unit">${presEtiqueta}${colorEtiqueta} · Cant: ${cant}</span>
            <small class="bolsa-item__subtotal">${formatearMonto(subtotal, item.moneda || moneda)}</small>
          </div>
        </div>
        <div class="bolsa-item__controls">
          <button type="button" data-bolsa-dec="${idx}" aria-label="Disminuir cantidad">−</button>
          <button type="button" data-bolsa-inc="${idx}" aria-label="Aumentar cantidad">+</button>
          <button type="button" data-bolsa-del="${idx}" aria-label="Eliminar producto">✕</button>
        </div>
      </div>
    `;
  }).join('');

  if (totalEl) totalEl.textContent = formatearMonto(total, moneda);

  contenedor.querySelectorAll('[data-bolsa-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lista = leerBolsa();
      const idx = Number(btn.dataset.bolsaInc);
      if (lista[idx]) {
        lista[idx].cantidad = (Number(lista[idx].cantidad) || 1) + 1;
        guardarBolsa(lista);
        renderBolsa();
      }
    });
  });

  contenedor.querySelectorAll('[data-bolsa-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lista = leerBolsa();
      const idx = Number(btn.dataset.bolsaDec);
      if (lista[idx]) {
        const cantActual = Number(lista[idx].cantidad) || 1;
        if (cantActual > 1) {
          lista[idx].cantidad = cantActual - 1;
        } else {
          lista.splice(idx, 1);
        }
        guardarBolsa(lista);
        renderBolsa();
      }
    });
  });

  contenedor.querySelectorAll('[data-bolsa-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lista = leerBolsa();
      const idx = Number(btn.dataset.bolsaDel);
      if (idx >= 0 && idx < lista.length) {
        lista.splice(idx, 1);
        guardarBolsa(lista);
        renderBolsa();
      }
    });
  });
}

function enviarPedidoWhatsapp() {
  const items = leerBolsa();
  if (!items.length) return;

  const moneda = obtenerMoneda(items);
  const numero = obtenerNumeroWhatsapp();

  const lineas = items.map((item) => {
    const cant = Number(item.cantidad) || 1;
    const precioUnit = Number(item.precio) || 0;
    const subtotal = precioUnit * cant;
    const prefijo = item.es_desde ? 'Desde ' : '';
    const presEtiqueta = item.presentacion
      ? ` [${prefijo}${formatearMonto(precioUnit, item.moneda || moneda)} x ${item.presentacion}]`
      : ` [${prefijo}${formatearMonto(precioUnit, item.moneda || moneda)} c/u]`;
    const colorEtiqueta = item.color ? `\n  Color: ${item.color}` : '';
    const imgUrl = String(item.imagen || item.imagen_url || item.foto || '').trim();
    const lineaFoto = /^https?:\/\//i.test(imgUrl) ? `\n  Foto: ${imgUrl}` : '';
    return `• ${cant}x ${item.nombre}${presEtiqueta}${colorEtiqueta} → ${formatearMonto(subtotal, item.moneda || moneda)}${lineaFoto}`;
  });

  const total = items.reduce((acc, item) => acc + (Number(item.precio) || 0) * (Number(item.cantidad) || 1), 0);
  const mensaje = `Hola Camila Accesorios, deseo realizar el siguiente pedido:\n\n${lineas.join('\n\n')}\n\nTotal estimado: ${formatearMonto(total, moneda)}`;
  const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

  window.open(url, '_blank', 'noopener,noreferrer');
  vaciarBolsa();
}

document.addEventListener('DOMContentLoaded', () => {
  limpiarBolsaLegada();
  renderBolsa();
  window.addEventListener('bolsa-actualizada', renderBolsa);
  document.getElementById('btn-enviar-whatsapp')?.addEventListener('click', enviarPedidoWhatsapp);
});