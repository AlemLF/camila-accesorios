const STORAGE_KEY = 'camila_accesorios_bolsa_v1';

export function obtenerBolsa() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function guardarBolsa(items) {
  const normalizados = (Array.isArray(items) ? items : []).map((item) => ({
    id: item.id,
    nombre: String(item.nombre || 'Accesorio'),
    precio: Number(item.precio) || 0,
    es_desde: Boolean(item.es_desde),
    presentacion: String(item.presentacion || '').trim(),
    imagen: item.imagen || item.imagen_url || item.foto || '',
    moneda: item.moneda || 'S/',
    cantidad: Math.max(1, Number(item.cantidad) || 1)
  }));

  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizados));
  actualizarContadorUI();
  window.dispatchEvent(new CustomEvent('bolsa-actualizada', { detail: normalizados }));
  return normalizados;
}

export function agregarProductoABolsa(producto, moneda = 'S/', cantidadASumar = 1) {
  if (!producto) return obtenerBolsa();
  const estado = String(producto.estado || '').toLowerCase().trim();
  if (estado === 'agotado') return obtenerBolsa();

  const incremento = Math.max(1, Number(cantidadASumar) || 1);
  const urlImagen = producto.imagen || producto.imagen_url || producto.foto || '';
  const presentacionProd = String(producto.presentacion || '').trim();
  const listaActual = obtenerBolsa();

  const existente = listaActual.find(
    (item) =>
      String(item.id) === String(producto.id) &&
      String(item.presentacion || '').toLowerCase() === presentacionProd.toLowerCase()
  );

  if (existente) {
    existente.cantidad = (Number(existente.cantidad) || 1) + incremento;
    if (!existente.imagen && urlImagen) {
      existente.imagen = urlImagen;
    }
    if (!existente.presentacion && presentacionProd) {
      existente.presentacion = presentacionProd;
    }
  } else {
    listaActual.push({
      id: producto.id,
      nombre: producto.nombre || producto.titulo || 'Accesorio',
      precio: Number(producto.precio) || 0,
      es_desde: Boolean(producto.es_desde || producto.mostrar_desde),
      presentacion: presentacionProd,
      imagen: urlImagen,
      moneda: producto.moneda || moneda || 'S/',
      cantidad: incremento
    });
  }

  return guardarBolsa(listaActual);
}

export function actualizarCantidadItem(indice, delta) {
  const listaActual = obtenerBolsa();
  const i = Number(indice);
  const item = listaActual[i];
  if (!item) return listaActual;

  const nuevaCantidad = (Number(item.cantidad) || 1) + Number(delta || 0);
  if (nuevaCantidad <= 0) {
    listaActual.splice(i, 1);
  } else {
    item.cantidad = nuevaCantidad;
  }

  return guardarBolsa(listaActual);
}

export function eliminarItemBolsa(indice) {
  const listaActual = obtenerBolsa();
  const i = Number(indice);
  if (i >= 0 && i < listaActual.length) {
    listaActual.splice(i, 1);
    return guardarBolsa(listaActual);
  }
  return listaActual;
}

export function vaciarBolsa() {
  return guardarBolsa([]);
}

export function calcularSubtotalBolsa(items = obtenerBolsa()) {
  return items.reduce((acc, item) => {
    const cant = Number(item.cantidad) || 1;
    const precio = Number(item.precio) || 0;
    return acc + cant * precio;
  }, 0);
}

export function generarLinkWhatsApp(numero, mensajeBase, items = obtenerBolsa(), monedaPorDefecto = 'S/') {
  const limpio = String(numero || '').replace(/\D/g, '') || '51900000000';
  const base = (mensajeBase || 'Hola Camila Accesorios, deseo realizar el siguiente pedido:').trim();
  const moneda = items[0]?.moneda || monedaPorDefecto || 'S/';

  const lineas = items.map((i) => {
    const cant = Number(i.cantidad) || 1;
    const precioUnit = Number(i.precio) || 0;
    const subtotalItem = precioUnit * cant;
    const mon = i.moneda || moneda;
    const prefijo = i.es_desde ? 'Desde ' : '';
    const presTexto = i.presentacion ? ` (${prefijo}${mon} ${precioUnit.toFixed(2)} x ${i.presentacion})` : ` (${prefijo}${mon} ${precioUnit.toFixed(2)} c/u)`;
    const imgUrl = String(i.imagen || i.imagen_url || i.foto || '').trim();
    const lineaFoto = /^https?:\/\//i.test(imgUrl) ? `\n  Foto: ${imgUrl}` : '';
    return `• ${cant}x ${i.nombre}${presTexto} → ${mon} ${subtotalItem.toFixed(2)}${lineaFoto}`;
  });

  const total = calcularSubtotalBolsa(items);
  const texto = `${base}\n\n${lineas.join('\n\n')}\n\nTotal estimado: ${mon} ${total.toFixed(2)}`;
  return `https://wa.me/${limpio}?text=${encodeURIComponent(texto)}`;
}

export function actualizarContadorUI() {
  const total = obtenerBolsa().reduce((acc, item) => acc + (Number(item.cantidad) || 1), 0);
  document.querySelectorAll('[data-contador-bolsa], #contador-bolsa').forEach((el) => {
    el.textContent = String(total);
  });
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', actualizarContadorUI);
}