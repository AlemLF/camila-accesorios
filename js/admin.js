import { supabase } from './supabase.js';
import { requerirSesionActiva, logout } from './auth.js';

const BUCKET_MEDIA = 'camila-media';

let perfilActual = null;
let categoriasCache = [];
let productosCache = [];
let usuariosCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  registrarEventosPestanas();
  registrarEventosBuscador();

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
});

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

  const filas = panelActivo.querySelectorAll('tbody tr');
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
    perfilActual.rol === 'admin' ? cargarUsuarios() : Promise.resolve()
  ]);
  aplicarFiltroBuscador();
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
// 1. PRODUCTOS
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
  renderTablaProductos();
}

function renderTablaProductos() {
  const tbody = document.getElementById('tbody-productos');
  if (!tbody) return;

  if (!productosCache.length) {
    tbody.innerHTML = '<tr><td colspan="6">No hay productos registrados.</td></tr>';
    return;
  }

  tbody.innerHTML = productosCache.map((p) => {
    const presentacionTxt = p.presentacion ? ` · ${escapeHtml(p.presentacion)}` : '';
    const precioFmt = `${p.es_desde ? 'Desde ' : ''}${Number(p.precio).toFixed(2)}${presentacionTxt}`;
    const catNombre = p.categorias?.nombre || p.categoria || 'Sin categoría';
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
          ${p.destacado ? '<br><small>★ Destacado</small>' : ''}
        </td>
        <td>${escapeHtml(catNombre)}</td>
        <td>${precioFmt}</td>
        <td>${p.estado === 'agotado' ? 'Agotado' : 'Disponible'}</td>
        <td>
          <button type="button" class="btn btn-outline btn-sm" data-edit-prod="${p.id}">Editar</button>
          <button type="button" class="btn btn-danger btn-sm" data-del-prod="${p.id}">Eliminar</button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => editarProducto(Number(btn.dataset.editProd)));
  });

  tbody.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', () => eliminarProducto(Number(btn.dataset.delProd)));
  });

  aplicarFiltroBuscador();
}

function editarProducto(id) {
  const prod = productosCache.find((item) => item.id === id);
  if (!prod) return;

  const tituloEl = document.getElementById('titulo-form-producto');
  if (tituloEl) tituloEl.textContent = 'Editar producto';

  document.getElementById('prod-id').value = prod.id;
  document.getElementById('prod-nombre').value = prod.nombre || '';
  document.getElementById('prod-categoria').value = prod.categoria_id || '';
  document.getElementById('prod-precio').value = prod.precio ?? 0;
  document.getElementById('prod-estado').value = prod.estado || 'disponible';
  document.getElementById('prod-orden').value = prod.orden ?? 0;
  document.getElementById('prod-es-desde').checked = Boolean(prod.es_desde);
  document.getElementById('prod-destacado').checked = Boolean(prod.destacado);
  document.getElementById('prod-descripcion').value = prod.descripcion || '';
  document.getElementById('prod-imagen-url').value = prod.imagen_url || '';
  document.getElementById('prod-archivo').value = '';

  const colorInput = document.getElementById('prod-color');
  if (colorInput) colorInput.value = prod.color || '';

  const presentacionInput = document.getElementById('prod-presentacion');
  if (presentacionInput) presentacionInput.value = prod.presentacion || '';

  activarPestana('sec-productos');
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

  select.innerHTML = `<option value="">Sin categoría</option>` +
    categoriasCache.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');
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

  document.getElementById('cfg-marca').value = data.nombre_marca || 'Camila Accesorios';
  document.getElementById('cfg-lema').value = data.lema || '';
  document.getElementById('cfg-wa').value = data.whatsapp_numero || '';
  document.getElementById('cfg-moneda').value = data.moneda_simbolo || 'S/';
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

  // Submit producto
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
        estado: document.getElementById('prod-estado').value,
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
      alert('Producto guardado correctamente.');
    } catch (err) {
      alert('Error al guardar producto: ' + err.message);
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.getElementById('btn-cancelar-prod')?.addEventListener('click', resetFormProducto);

  // Submit categoría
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
    alert('Categoría guardada.');
  });

  document.getElementById('btn-cancelar-cat')?.addEventListener('click', () => {
    document.getElementById('form-categoria')?.reset();
    document.getElementById('cat-id').value = '';
  });

  // Submit configuración
  document.getElementById('form-config')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      nombre_marca: document.getElementById('cfg-marca').value.trim(),
      lema: document.getElementById('cfg-lema').value.trim() || null,
      whatsapp_numero: document.getElementById('cfg-wa').value.trim(),
      moneda_simbolo: document.getElementById('cfg-moneda').value.trim() || 'S/',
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
    alert('Configuración actualizada.');
  });
}