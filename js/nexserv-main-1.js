// NEXSERV nexserv-main-1.js — Helpers, negocio parte 1
// Depende de: state.js, api.js, router.js, app.js

// ================================================
// NEXSERV nexserv-main.js
// Lógica de negocio principal
// Depende de: state.js, api.js, router.js, app.js
// Fase 2 partición — contiene todo el JS restante
// ================================================

// ── Lógica principal (parte 1: constantes y helpers de negocio) ──

  async function renderPromos() {
    const list = document.getElementById('promosList');
    if (!list) return;
    
    // Asegurar que PROMOS esté cargado
    await ensurePromosLoaded();

    document.getElementById('promoCount').textContent = PROMOS.filter(p => p.active).length;
    list.innerHTML = PROMOS.map((p, i) => `
      <div class="card" style="margin-bottom: 12px; position: relative;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
          <div style="flex: 1;">
            <div style="font-weight: 800; font-size: 16px; letter-spacing: -0.02em; margin-bottom: 3px;">${p.name}</div>
            <div style="font-size: 12px; color: var(--ink-soft); font-weight: 500;">${p.services}</div>
          </div>
          <div style="text-align: right; flex-shrink: 0; margin-left: 12px;">
            <div style="font-size: 24px; font-weight: 800; color: var(--accent-deep); letter-spacing: -0.03em;">$${p.price}</div>
            <div style="font-size: 11px; color: var(--ink-faint); text-decoration: line-through; font-weight: 500;">$${p.regular} sin promo</div>
          </div>
        </div>
        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px;">
          <span style="background: var(--success-bg); color: var(--success); font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: var(--radius-pill);">Ahorro $${p.regular - p.price}</span>
          <span style="background: var(--warning-bg); color: var(--warning); font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: var(--radius-pill);">💵 Solo efectivo/transfer.</span>
          <span style="font-size: 11px; font-weight: 600; color: var(--ink-faint); padding: 4px 0;">${p.from.slice(5)} → ${p.to.slice(5)}</span>
        </div>
        <div style="background: var(--bg); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 12px;">
          <div style="font-size: 11px; font-weight: 700; color: var(--ink-soft); margin-bottom: 6px;">División por área</div>
          ${p.division.map(d => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 5px 0; font-size: 12px; border-bottom: 1px solid var(--line);">
              <div>
                <span style="font-weight: 700;">${d.area}</span>
                <div style="font-size: 10px; color: var(--ink-faint); font-weight: 500; margin-top: 1px;">→ ${d.staff}</div>
              </div>
              <span style="font-weight: 800; font-size: 14px;">$${d.monto} <span style="color: var(--accent-deep); font-size: 11px; font-weight: 600;">(${d.comm})</span></span>
            </div>
          `).join('')}
        </div>
        <div style="display: flex; gap: 8px;">
          <button onclick="editPromo(${i})" style="flex: 1; padding: 12px; background: var(--bg); border: 1.5px solid var(--line); border-radius: var(--radius-pill); font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer;">✏️ Editar</button>
          <button onclick="togglePromoActive(${i})" style="flex: 1; padding: 12px; background: ${p.active ? 'var(--danger-bg)' : 'var(--success-bg)'}; border: none; border-radius: var(--radius-pill); font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; color: ${p.active ? 'var(--danger)' : 'var(--success)'};">${p.active ? '⏸ Pausar' : '▶ Activar'}</button>
        </div>
      </div>
    `).join('');
  }

  async function renderStaffPromos() {
    const list = document.getElementById('staffPromosList');
    if (!list) return;
    
    // Mostrar loading mientras carga
    list.innerHTML = '<div style="text-align: center; padding: 30px; color: var(--ink-faint);"><div style="animation: pulse 1.5s infinite; font-size: 13px;">⏳ Cargando promos...</div></div>';
    
    // Cargar promos desde el servidor
    try {
      const result = await apiGet('getPromos');
      if (result.success && result.promos && result.promos.length > 0) {
        // REEMPLAZAR completamente el array PROMOS con los datos del servidor
        PROMOS = result.promos.map(p => ({
          id: p.id || '',
          name: p.nombre || '',
          services: p.servicios || '',
          price: Number(p.precioCombo) || 0,
          regular: Number(p.sumaIndividual) || 0,
          from: p.desde || '',
          to: p.hasta || '',
          active: p.activa === 'Sí' || p.activa === true,
          division: p.division ? JSON.parse(p.division) : []
        }));
      }
    } catch (err) { 
      console.error('Error cargando promos:', err);
    }
    
    // Renderizar las promos
    const active = PROMOS.filter(p => p.active);
    if (active.length === 0) {
      list.innerHTML = '<div style="text-align: center; padding: 30px; color: var(--ink-faint);"><div style="font-size: 32px; margin-bottom: 8px;">🏷</div>No hay promos activas esta semana</div>';
      return;
    }
    list.innerHTML = active.map(p => `
      <div class="card" style="margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div style="flex: 1;">
            <div style="font-weight: 700; font-size: 15px; margin-bottom: 3px;">${p.name}</div>
            <div style="font-size: 12px; color: var(--ink-soft); font-weight: 500; margin-bottom: 8px;">${p.services}</div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
              <span style="background: var(--accent); color: white; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: var(--radius-pill);">💵 $${p.price} efectivo</span>
              <span style="font-size: 11px; font-weight: 600; color: var(--ink-faint); text-decoration: line-through; padding: 3px 0;">$${p.regular} sin promo</span>
            </div>
          </div>
          <div style="background: var(--success-bg); color: var(--success); font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: var(--radius-pill); flex-shrink: 0; margin-left: 8px;">-$${p.regular - p.price}</div>
        </div>
      </div>
    `).join('');
  }

  function openNewPromo() {
    document.getElementById('promoModalTitle').textContent = 'Nueva promo';
    document.getElementById('promoName').value = '';
    ['promoCejas1','promoCejas2','promoCejas3','promoCejas4','promoCejas5'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('promoDepilacion1').value = '';
    document.getElementById('promoDepilacion2').value = '';
    document.getElementById('promoDepilacion3').value = '';
    document.getElementById('promoPestanas').value = '';
    document.getElementById('promoFacial').value = '';
    document.getElementById('promoPrice').value = '';
    document.getElementById('promoRegular').value = '';
    document.getElementById('promoRegularDisplay').textContent = '$0';
    document.getElementById('promoSavingsDisplay').style.display = 'none';
    document.getElementById('promoFrom').value = '';
    document.getElementById('promoTo').value = '';
    document.getElementById('promoDivision').innerHTML = '';
    document.getElementById('newPromoModal').classList.add('active');
    window._editingPromo = -1;
  }

  function editPromo(idx) {
    const p = PROMOS[idx];
    document.getElementById('promoModalTitle').textContent = 'Editar promo';
    document.getElementById('promoName').value = p.name;
    document.getElementById('promoPrice').value = p.price;
    document.getElementById('promoFrom').value = p.from;
    document.getElementById('promoTo').value = p.to;
    
    // Resetear selects
    ['promoCejas1','promoCejas2','promoCejas3','promoCejas4','promoCejas5'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('promoDepilacion1').value = '';
    document.getElementById('promoDepilacion2').value = '';
    document.getElementById('promoDepilacion3').value = '';
    document.getElementById('promoPestanas').value = '';
    document.getElementById('promoFacial').value = '';
    
    // Preseleccionar servicios guardados
    if (p._selectedServices) {
      let depCount = 0;
      let cejaCount = 0;
      p._selectedServices.forEach(s => {
        let selId;
        if (s.area === 'depilacion') {
          depCount++;
          selId = 'promoDepilacion' + Math.min(depCount, 3);
        } else if (s.area === 'cejas') {
          cejaCount++;
          selId = 'promoCejas' + Math.min(cejaCount, 5);
        } else {
          const areaMap = { pestanas: 'promoPestanas', facial: 'promoFacial' };
          selId = areaMap[s.area];
        }
        if (selId) {
          const sel = document.getElementById(selId);
          for (let opt of sel.options) {
            if (opt.value && JSON.parse(opt.value).code === s.code) {
              sel.value = opt.value;
              break;
            }
          }
        }
      });
    }
    updatePromoTotal();
    
    // Rellenar montos de la división con los guardados
    if (p.division) {
      setTimeout(() => {
        const rows = document.getElementById('promoDivision').querySelectorAll('[data-area]');
        rows.forEach(row => {
          const key = row.dataset.area;
          const servicio = row.dataset.servicio;
          let match;
          if (key.startsWith('depi__') || key.startsWith('cejas__')) {
            // Buscar por nombre de servicio
            match = p.division.find(d => d.servicio === servicio || d.area === servicio);
          } else {
            const areaLabel = AREA_LABELS_TEXT[key] || key;
            match = p.division.find(d => d.area === areaLabel);
          }
          if (match) {
            const inp = row.querySelector('[data-field="promo"]') || row.querySelector('input');
            if (inp) inp.value = match.monto;
            // Prellenar el regular guardado; si la promo es vieja y no lo tiene,
            // dejar el que ya viene del catálogo (data-regular).
            const inpReg = row.querySelector('[data-field="regular"]');
            if (inpReg && match.regular != null && Number(match.regular) > 0) inpReg.value = match.regular;
          }
        });
        updateDepiSumaCheck();
      }, 50);
    }
    
    document.getElementById('newPromoModal').classList.add('active');
    window._editingPromo = idx;
  }

  async function savePromo() {
    const name = document.getElementById('promoName').value.trim();
    const selected = getSelectedServices();
    const price = parseInt(document.getElementById('promoPrice').value);
    const regular = parseInt(document.getElementById('promoRegular').value);
    
    if (!name) { alert('Ponele un nombre al combo'); return; }
    if (selected.length === 0) { alert('Seleccioná al menos un servicio'); return; }
    if (!price) { alert('Definí el precio del combo'); return; }

    const services = selected.map(s => s.name).join(' + ');

    // Leer división por área — con desglose individual para depilación
    const divRows = document.getElementById('promoDivision').querySelectorAll('[data-area]');
    const division = [];
    let divTotal = 0;
    divRows.forEach(row => {
      const key = row.dataset.area;
      const realArea = row.dataset.realarea || key;
      const servicio = row.dataset.servicio || '';
      const inp = row.querySelector('[data-field="promo"]') || row.querySelector('input');
      const monto = parseFloat(inp?.value) || 0;
      // Precio REGULAR por servicio: del campo editable; si está vacío, el que trae
      // el catálogo (data-regular); si tampoco, cae al monto promo. Se guarda en la
      // DIVISION para que el cobro con tarjeta use el regular real por servicio.
      const inpReg = row.querySelector('[data-field="regular"]');
      const regular = parseFloat(inpReg?.value) || parseFloat(row.dataset.regular) || monto;
      if (monto > 0) {
        if (key.startsWith('depi__')) {
          // Ítem individual de depilación: guardar con nombre del servicio
          division.push({
            area: servicio,           // nombre del servicio (ej: "Bikini completo")
            servicio: servicio,       // duplicado para compatibilidad
            realArea: 'depilacion',
            staff: AREA_STAFF['depilacion'] || AREA_STAFF['cejas'],
            monto: monto,
            regular: regular,
            comm: AREA_COMM['depilacion']
          });
        } else if (key.startsWith('cejas__')) {
          // Ítem individual de cejas: guardar con nombre del servicio
          division.push({
            area: servicio,
            servicio: servicio,
            realArea: 'cejas',
            staff: AREA_STAFF['cejas'],
            monto: monto,
            regular: regular,
            comm: AREA_COMM['cejas']
          });
        } else {
          division.push({
            area: AREA_LABELS_TEXT[key] || key,
            staff: AREA_STAFF[key],
            monto: monto,
            regular: regular,
            comm: AREA_COMM[key]
          });
        }
        divTotal += monto;
      }
    });

    if (division.length === 0) { alert('Definí el monto asignado a cada área'); return; }
    if (divTotal !== price) {
      if (!confirm('La suma de las áreas ($' + divTotal + ') no coincide con el precio combo ($' + price + '). ¿Guardar igual?')) return;
    }

    const promo = {
      id: 'P' + String(PROMOS.length + 1).padStart(3, '0'),
      name, services, price, regular,
      from: document.getElementById('promoFrom').value,
      to: document.getElementById('promoTo').value,
      active: true, division,
      _selectedServices: selected
    };

    // Preparar datos para enviar al servidor
    const dataToSave = {
      nombre: name,
      servicios: services,
      precio: price,
      regular: regular || price,
      desde: promo.from || '',
      hasta: promo.to || '',
      activa: true,
      division: JSON.stringify(division)
    };

    if (window._editingPromo >= 0) {
      // Actualizar promo existente
      promo.id = PROMOS[window._editingPromo].id;
      dataToSave.id = promo.id;
      
      const result = await apiPost('updatePromo', dataToSave);
      if (result.error) {
        alert('❌ Error al actualizar la promo en el servidor: ' + result.error);
        return;
      }
      
      PROMOS[window._editingPromo] = promo;
    } else {
      // Crear nueva promo
      const result = await apiPost('addPromo', dataToSave);
      if (result.error) {
        alert('❌ Error al guardar la promo en el servidor: ' + result.error);
        return;
      }
      
      // Actualizar el ID con el que devolvió el servidor
      if (result.id) {
        promo.id = result.id;
      }
      
      PROMOS.push(promo);
    }
    
    closeModal();
    renderPromos();
    alert('✓ Promo guardada en el servidor. Las chicas podrán verla en su sección de promos.');
  }

  async function togglePromoActive(idx) {
    PROMOS[idx].active = !PROMOS[idx].active;
    
    // Actualizar en el servidor
    const promo = PROMOS[idx];
    const dataToUpdate = {
      id: promo.id,
      nombre: promo.name,
      servicios: promo.services,
      precio: promo.price,
      regular: promo.regular,
      desde: promo.from || '',
      hasta: promo.to || '',
      activa: promo.active,
      division: JSON.stringify(promo.division || [])
    };
    
    const result = await apiPost('updatePromo', dataToUpdate);
    if (result.error) {
      alert('❌ Error al actualizar el estado de la promo: ' + result.error);
      // Revertir el cambio local si hubo error
      PROMOS[idx].active = !PROMOS[idx].active;
    }
    
    renderPromos();
  }

  const WAITLIST = [];

  // ÁREAS que cada grupo puede tomar:
  // Cejas (M/L/K/R): cejas, depilacion, retiro_lifting (lifting/retiros)
  // Pestañas (Y/D): pestanas
  // Facial (L): facial
  const AREA_FILTER = {
    'cejas': ['cejas', 'depilacion', 'retiro_lifting'],
    'pestanas': ['pestanas', 'retiro_lifting'],
    'facial': ['facial'],
  };

  // Tracking de clientas activas por chica (para doble atención de cejas)
  let activeClients = {};
  // ej: { 'Keyla': [{ name: 'Isabella Vera', service: '...', since: '10:52' }] }

  // === CARGAR DATOS DEL OWNER HOME ===
  // Refresco liviano del estado del salón (solo los 3 números, sin recargar el resto)
  // Cuenta CLIENTAS atendidas y ya pagadas hoy (únicas). Se acumulan a medida que se
  // cobran. Excluye productos y las partes aún no cobradas ('Pendiente cobro final').
  function _contarAtendidasHoy(histResult) {
    try {
      if (!histResult || !histResult.success || !Array.isArray(histResult.historial)) return 0;
      const pagadas = {};
      histResult.historial.forEach(function(h) {
        const mp = String(h.metodoPago || '').toLowerCase();
        if (!mp || mp === 'producto' || mp.indexOf('pendiente') >= 0) return; // aún no pagada / producto
        const clave = String(h.codigo || h.nombre || '').trim();
        if (clave) pagadas[clave] = true;
      });
      return Object.keys(pagadas).length;
    } catch (e) { return 0; }
  }
  window._contarAtendidasHoy = _contarAtendidasHoy;

  async function refreshEstadoSalon() {
    try {
      const [r, h] = await Promise.all([
        apiGet('getListaCompleta'),
        apiGet('getHistorial', { periodo: 'hoy' }).catch(() => ({ success: false }))
      ]);
      if (r && r.success) {
        const e = document.getElementById('ownerEsperando');
        const s = document.getElementById('ownerServicio');
        if (e) e.textContent = (r.esperando  || []).length;
        if (s) s.textContent = (r.enServicio || []).length;
      }
      const l = document.getElementById('ownerListas');
      if (l) l.textContent = _contarAtendidasHoy(h);
    } catch(e) {}
  }
  window.refreshEstadoSalon = refreshEstadoSalon;

  // OWNER HOME · Privacidad de montos (solo visual). El valor real queda en
  // data-valor; ocultar/mostrar NO recarga ni recalcula nada.
  function _ownerMontoSet_(id, texto) {
    const el = document.getElementById(id);
    if (!el) return;
    el.dataset.valor = texto;
    el.textContent = window._ownerPrivOculto ? '****' : texto;
  }
  function toggleOwnerPrivacidad() {
    window._ownerPrivOculto = !window._ownerPrivOculto;
    ['ownerTotalFact', 'ownerComm', 'ownerNeto'].forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.dataset.valor === undefined) el.dataset.valor = el.textContent;
      el.textContent = window._ownerPrivOculto ? '****' : el.dataset.valor;
    });
    const t = document.getElementById('ownerPrivToggle');
    if (t) t.textContent = window._ownerPrivOculto ? '✱' : '👁';
  }
  window.toggleOwnerPrivacidad = toggleOwnerPrivacidad;

  async function loadOwnerHome() {
    // Mostrar estado de carga inmediatamente
    const histContainer = document.getElementById('ownerHistorial');
    if (histContainer) histContainer.innerHTML = '<div style="text-align:center;padding:30px;color:var(--ink-faint);font-size:13px;">⏳ Cargando...</div>';

    try {
      // Cargar todo en paralelo
      const [listaResult, histResult] = await Promise.all([
        apiGet('getListaCompleta').catch(() => ({ success: false })),
        apiGet('getHistorial', { periodo: 'hoy' }).catch(() => ({ success: false }))
      ]);

      // Facturado / Comisiones / Neto de HOY — fuente: getHistorial(periodo:'hoy').
      // Solo COBRADO: excluye método vacío o 'Pendiente cobro'. Incluye servicios
      // de staff y productos; los productos no suman comisión.
      let totalFact = 0, totalComm = 0;
      if (histResult.success && Array.isArray(histResult.historial)) {
        histResult.historial.forEach(h => {
          const metL = String(h.metodoPago || '').trim().toLowerCase();
          if (!metL || metL.indexOf('pendiente') >= 0) return;             // sin cobro real
          if (String(h.notaAjuste || '').indexOf('[PILOTO') !== -1) return; // piloto
          const esProducto = metL === 'producto'
            || String(h.area || '').toLowerCase() === 'producto'
            || /^\s*🛍/.test(String(h.servicio || ''));
          totalFact += Number(h.precio) || 0;
          if (!esProducto) totalComm += Number(h.comision) || 0;
        });
      }
      _ownerMontoSet_('ownerTotalFact', '$' + totalFact.toFixed(0));
      _ownerMontoSet_('ownerComm', '$' + totalComm.toFixed(0));
      _ownerMontoSet_('ownerNeto', '$' + (totalFact - totalComm).toFixed(0));
      document.getElementById('ownerTrend').textContent = totalFact > 0 ? '↑ En curso' : '—';

      // TOP — clientas que vienen más de 2 veces en el mes (frecuentes)
      apiGet('getClientasFrecuentes').then(r => {
        if (r && r.success) {
          window._clientasFrecuentes = r.clientas || [];
          document.getElementById('ownerTop').textContent = window._clientasFrecuentes.length;
        }
      }).catch(() => {});

      // Estado del salón: Esperando + En servicio (ahora) desde getListaCompleta;
      // "Atendidas" = clientas ya cobradas hoy (acumulado) desde el historial de hoy.
      if (listaResult.success) {
        const esperando  = (listaResult.esperando  || []).length;
        const enServicio = (listaResult.enServicio || []).length;
        document.getElementById('ownerEsperando').textContent = esperando;
        document.getElementById('ownerServicio').textContent  = enServicio;
      }
      document.getElementById('ownerListas').textContent = _contarAtendidasHoy(histResult);

      // Historial
      if (histResult.success && histResult.porStaff && histResult.porStaff.length > 0) {
        histContainer.innerHTML = histResult.porStaff.map((s, idx) => `
          <div style="background: var(--bg-card); border-radius: 16px; margin-bottom: 10px; overflow: hidden; box-shadow: var(--shadow-card);">
            <div onclick="toggleStaffHistorial(${idx})" style="display: flex; align-items: center; padding: 14px 16px; cursor: pointer; gap: 12px;">
              <div style="width: 36px; height: 36px; border-radius: 50%; background: var(--chip); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; flex-shrink: 0;">${s.chica[0]}</div>
              <div style="flex: 1;">
                <div style="font-weight: 700; font-size: 15px;">${s.chica}</div>
                <div style="font-size: 11px; color: var(--ink-soft); margin-top: 2px;">${s.servicios.length} servicio${s.servicios.length !== 1 ? 's' : ''} hoy</div>
              </div>
              <div style="text-align: right; margin-right: 8px;">
                <div style="font-size: 18px; font-weight: 800; color: var(--ink);">$${Math.round(Number(s.totalFacturado || 0))}</div>
                <div style="font-size: 11px; color: var(--success);">+$${Math.round(Number(s.totalComision || 0))} com.</div>
              </div>
              <div id="arrow-${idx}" style="color: var(--ink-faint); font-size: 12px; transition: transform 0.2s;">▼</div>
            </div>
            <div id="staff-detail-${idx}" style="display: none; border-top: 1px solid var(--line); padding: 0 16px;">
              ${s.servicios.map((sv, si) => {
                // Sanitizar servicio: si es JSON crudo, extraer nombre legible
                let svcDisplay = sv.servicio || '';
                if (svcDisplay.trim().startsWith('[') || svcDisplay.trim().startsWith('{')) {
                  try {
                    const parsed = JSON.parse(svcDisplay);
                    if (Array.isArray(parsed)) svcDisplay = parsed.map(p => p.servicio || p.area || '').join(' + ');
                    else svcDisplay = parsed.servicio || parsed.nombre || svcDisplay;
                  } catch(e) { svcDisplay = svcDisplay.substring(0, 40); }
                }
                const svSafe = encodeURIComponent(JSON.stringify({...sv, servicio: svcDisplay}));
                return `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; ${si < s.servicios.length - 1 ? 'border-bottom: 1px solid var(--line);' : ''}">
                  <div style="flex:1;">
                    <div style="font-size: 13px; font-weight: 600;">${sv.cliente}</div>
                    <div style="font-size: 11px; color: var(--ink-soft); margin-top: 2px;">${svcDisplay} · ${(function(){var str=String(sv.hora||'').trim();var m=str.match(/(\d{1,2}):(\d{2})/);var hh=m?(('0'+m[1]).slice(-2)+':'+m[2]):str;var f=String(sv.fecha||'').trim();return f?(f+(hh?' · '+hh:'')):hh;})()}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <div style="font-size: 15px; font-weight: 700; color: var(--accent-deep);">$${Math.round(Number(sv.precio || 0))}</div>
                    <button onclick="confirmarEliminarOwner('${svSafe}')" style="background:none;border:1.5px solid var(--danger);color:var(--danger);border-radius:8px;width:28px;height:28px;cursor:pointer;font-size:13px;flex-shrink:0;">🗑</button>
                  </div>
                </div>`;
              }).join('')}
              <div style="display: flex; justify-content: space-between; padding: 10px 0; border-top: 2px solid var(--line); margin-top: 2px;">
                <div style="font-size: 12px; font-weight: 700; color: var(--ink-soft);">TOTAL</div>
                <div style="font-size: 16px; font-weight: 800;">$${Math.round(Number(s.totalFacturado || 0))}</div>
              </div>
            </div>
          </div>
        `).join('');

        // Sección separada de ventas de productos
        if (histResult.ventasProductos && histResult.ventasProductos.length > 0) {
          histContainer.innerHTML += `
            <div style="background:var(--bg-card);border-radius:16px;margin-bottom:10px;overflow:hidden;box-shadow:var(--shadow-card);border-left:4px solid var(--accent);">
              <div onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display==='none'?'block':'none'"
                style="display:flex;align-items:center;padding:14px 16px;cursor:pointer;gap:12px;">
                <div style="width:36px;height:36px;border-radius:50%;background:var(--accent-bg);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">🛍</div>
                <div style="flex:1;">
                  <div style="font-weight:700;font-size:15px;">Venta de productos</div>
                  <div style="font-size:11px;color:var(--ink-soft);margin-top:2px;">${histResult.ventasProductos.length} venta${histResult.ventasProductos.length!==1?'s':''} hoy · Sin comisión</div>
                </div>
                <div style="text-align:right;margin-right:8px;">
                  <div style="font-size:18px;font-weight:800;color:var(--accent-deep);">$${Math.round(Number(histResult.totalProductos||0))}</div>
                  <div style="font-size:11px;color:var(--ink-faint);">100% local</div>
                </div>
                <div style="color:var(--ink-faint);font-size:12px;">▼</div>
              </div>
              <div style="display:none;border-top:1px solid var(--line);padding:0 16px;">
                ${histResult.ventasProductos.map((p,pi)=>`
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;${pi<histResult.ventasProductos.length-1?'border-bottom:1px solid var(--line);':''}">
                    <div>
                      <div style="font-size:13px;font-weight:600;">${p.cliente||'Clienta'}</div>
                      <div style="font-size:11px;color:var(--ink-soft);margin-top:2px;">${(p.producto||'').replace('🛍 ','')} · ${_hhmm(p.hora)}</div>
                    </div>
                    <div style="font-size:15px;font-weight:700;color:var(--accent-deep);">$${Math.round(Number(p.precio||0))}</div>
                  </div>
                `).join('')}
                <div style="display:flex;justify-content:space-between;padding:10px 0;border-top:2px solid var(--line);margin-top:2px;">
                  <div style="font-size:12px;font-weight:700;color:var(--ink-soft);">TOTAL PRODUCTOS</div>
                  <div style="font-size:16px;font-weight:800;color:var(--accent-deep);">$${Math.round(Number(histResult.totalProductos||0))}</div>
                </div>
              </div>
            </div>
          `;
        }
      } else {
        histContainer.innerHTML = '<div class="card" style="text-align: center; padding: 20px; color: var(--ink-faint); font-size: 13px;">Sin servicios registrados hoy</div>';
      }
    } catch (err) {
      console.error('Error cargando owner home:', err);
      const _errContainer = document.getElementById('ownerHistorial');
      if (_errContainer) {
        _errContainer.innerHTML = '<div class="card" style="text-align:center;padding:20px;color:var(--ink-faint);font-size:13px;">⚠️ Error al cargar datos. Recargá la página.</div>';
      }
    }
  }

  function confirmarEliminarOwner(svJson) {
    let sv;
    try { sv = JSON.parse(decodeURIComponent(svJson)); } catch(e) { return; }
    const msg = `¿Eliminar este registro?\n\n• Cliente: ${sv.cliente}\n• Servicio: ${sv.servicio}\n• Monto: $${sv.precio}\n\nEsto revertirá la comisión y eliminará el registro. No se puede deshacer.`;
    if (!confirm(msg)) return;
    eliminarServicio({
      nombre:   sv.cliente || sv.nombre || '',
      servicio: sv.servicio || '',
      chica:    sv.staff || sv.chica || '',
      precio:   Number(sv.precio || 0),
      comision: Number(sv.comision || 0),
      fecha:    sv.fecha || '',
      hora:     sv.hora || '',
      lineaId:  sv.lineaId || ''
    });
  }

  function toggleStaffHistorial(idx) {
    const detail = document.getElementById('staff-detail-' + idx);
    const arrow = document.getElementById('arrow-' + idx);
    if (!detail) return;
    const isOpen = detail.style.display !== 'none';
    detail.style.display = isOpen ? 'none' : 'block';
    if (arrow) arrow.style.transform = isOpen ? '' : 'rotate(180deg)';
  }

  // ============================================
  // UTILITY: Client Key Normalization
  // ============================================
  // ============================================
  // HELPER: calcular precio de promo para un staff según su área
  // Si el staff puede hacer TODAS las partes de la promo, recibe el total completo
  // Si solo puede hacer algunas partes, recibe la suma de esas partes
  // ============================================
  // Áreas de la promo que NO puede hacer esta staff (las que hay que asignar a otra chica)
  // Categoría de un área (cejas/pestanas/facial) para mandar la división al backend.
  function _promoCatDe(areaTxt) {
    const a = String(areaTxt || '').toLowerCase();
    const MAP = {
      'pestanas': ['pestanas','pestañas','pestaña','volumen','pelo a pelo','efecto','clasicas','clásicas','natural','hawaiano','aura','brasil'],
      'facial':   ['facial','hidra','limpieza'],
      'cejas':    ['cejas','depilacion','bigote','depil','ceja','pigment','brow','retiro','lifting']
    };
    for (const cat of ['pestanas','facial','cejas']) {
      if (MAP[cat].some(k => a.includes(k))) return cat;
    }
    return 'cejas';
  }

  function getOtherPromoAreas(promo, myArea) {
    if (!promo || !Array.isArray(promo.division)) return [];
    const AREA_FILTER_MAP = {
      'cejas':    ['cejas', 'depilacion', 'bigote', 'depil', 'ceja', 'pigment', 'brow'],
      'pestanas': ['pestanas', 'pestañas', 'pestaña', 'lifting', 'volumen', 'retiro_lifting', 'retiro',
                   'pelo a pelo', 'efecto', 'clasicas', 'clásicas', 'natural', 'hawaiano', 'aura', 'brasil'],
      'facial':   ['facial', 'hidra', 'limpieza']
    };
    const myCaps = AREA_FILTER_MAP[myArea] || [myArea];
    function catDe(areaTxt) {
      const a = String(areaTxt || '').toLowerCase();
      for (const cat of Object.keys(AREA_FILTER_MAP)) {
        if (AREA_FILTER_MAP[cat].some(k => a.includes(k))) return cat;
      }
      return '';
    }
    const otras = [];
    promo.division.forEach(d => {
      const a = String(d.area || '').toLowerCase();
      const esMia = myCaps.some(c => a.includes(c.toLowerCase()));
      if (!esMia) {
        const cat = catDe(d.area);
        if (cat && cat !== myArea && otras.indexOf(cat) === -1) otras.push(cat);
      }
    });
    return otras;
  }

  function getMyPromoPrice(promo, myArea, completedAreas) {
    if (!promo || !promo.division || promo.division.length === 0) return promo ? promo.price : 0;

    const AREA_FILTER_MAP = {
      // cejas hace cejas, depilación y pigmentación. NO hace retiro/lifting de pestañas.
      'cejas':    ['cejas', 'depilacion', 'bigote', 'depil', 'ceja', 'pigment', 'brow'],
      'pestanas': ['pestanas', 'pestañas', 'pestaña', 'lifting', 'volumen', 'retiro_lifting', 'retiro',
                   'pelo a pelo', 'efecto', 'clasicas', 'clásicas', 'natural', 'hawaiano', 'aura'],
      'facial':   ['facial', 'hidra', 'limpieza']
    };
    const myCapabilities = AREA_FILTER_MAP[myArea] || [myArea];

    // Excluir divisiones ya completadas por otra staff (promo compartida)
    const areasCompletadasNorm = (completedAreas || []).map(a =>
      String(a).toLowerCase().replace(/[^a-z0-9]/g, '')
    );

    const divisionesDisponibles = promo.division.filter(d => {
      const areaDNorm = String(d.area || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      // Si esta área ya fue completada → excluirla
      return !areasCompletadasNorm.some(comp =>
        areaDNorm.includes(comp) || comp.includes(areaDNorm) ||
        (comp.includes('pest') && (areaDNorm.includes('pest') || areaDNorm.includes('lifting'))) ||
        (comp.includes('ceja') && areaDNorm.includes('ceja'))
      );
    });

    // De las disponibles, las que puede hacer esta staff
    const misPartes = divisionesDisponibles.filter(d => {
      const areaD = String(d.area || '').toLowerCase();
      return myCapabilities.some(cap => areaD.includes(cap.toLowerCase()));
    });

    if (misPartes.length === 0) {
      // Todas sus partes ya fueron completadas — precio residual o 0
      return divisionesDisponibles.length > 0
        ? divisionesDisponibles.reduce((s,d) => s + Number(d.monto||0), 0)
        : 0;
    }

    // Si puede hacer TODAS las disponibles → precio de esas divisiones (no el total)
    if (misPartes.length === divisionesDisponibles.length && divisionesDisponibles.length === promo.division.length) {
      return promo.price; // nadie completó nada → precio total
    }

    // Suma de sus partes disponibles
    return misPartes.reduce((s, d) => s + Number(d.monto || 0), 0);
  }

  // Actualiza los botones de finalización según si hay promo multi-área activa
  function updateFinishButtons(slot) {
    const slot1 = slot === 1 || !slot;
    const btnContainer = document.getElementById('as' + (slot1?1:2) + 'FinishBtns');
    if (!btnContainer) return;
    // VERDE-MIPANEL · contador monótono de evaluaciones de botones (nunca se
    // resetea). show('activeService') lo usa para saber si la restauración ya
    // pintó los botones o si hay que pintarlos, sin repetir la consulta.
    window['_as' + (slot1?1:2) + 'UfbSeq'] = (window['_as' + (slot1?1:2) + 'UfbSeq'] || 0) + 1;

    // ── G2-RACE · higiene del flag monótono ─────────────────────────────────
    // _asNEsNativo no se degrada nunca (ver notas en loadStaffHome), así que el
    // ÚNICO reset válido es el cambio de ticket. Sin esto, una staff que toma
    // un nativo y después uno legacy arrastraría el flag y vería la rama nativa
    // sobre un ticket que no lo es.
    var _slotIdx  = slot1 ? 1 : 2;
    var _refAhora = String(window['_as' + _slotIdx + 'IdEspera'] || '').trim();
    var _refPrev  = String(window['_as' + _slotIdx + 'RefFlag'] || '').trim();
    // CONSERVADOR a propósito: solo se resetea cuando hay DOS refs concretas y
    // distintas, o sea cuando la staff pasó de una clienta a otra de verdad.
    // Con ref vacía NO se toca nada: al recargar la página, o en las primeras
    // llamadas antes de que _asNIdEspera se puebla, la ref es '' y un reset ahí
    // borraba el flag y tiraba el modal nativo a una rama legacy
    // ("Finalizar servicio"). El flag es monótono: solo lo baja un cambio de
    // ticket demostrable.
    if (_refAhora && _refPrev && _refPrev !== _refAhora) {
      window['_as' + _slotIdx + 'EsNativo'] = _fuenteEsNativa(window['_as' + _slotIdx + 'Aten']);
      window['_as' + _slotIdx + 'PintaTok'] = 0;
    }
    if (_refAhora) window['_as' + _slotIdx + 'RefFlag'] = _refAhora;
    // Token de invocación: cada llamada se numera y solo la ÚLTIMA puede pintar
    // desde una promesa. Sin esto, dos apiPost en vuelo compiten y gana el que
    // resuelve último, que no es necesariamente el que se lanzó último.
    var _pintaTok = (window['_as' + _slotIdx + 'PintaTok'] = (window['_as' + _slotIdx + 'PintaTok'] || 0) + 1);

    const clientName = document.getElementById('as' + (slot1?1:2) + 'Name')?.textContent?.replace(' ⭐','') || '';
    const clientKey = normalizeClientKey(clientName);
    const promoData = activePromos[clientKey];
    const user = window.currentUser;
    const myArea = user?.area || 'cejas';

    // ── TICKET MULTI ─────────────────────────────────────────
    const _idEsperaSlot = slot1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');

    // ══════════════════════════════════════════════════════════════════════
    // R.5 · BLOQUE DE DECISIÓN POST-PARTE — TICKET NATIVO LINEAS
    // Copiado LITERALMENTE del DEV aprobado. Va ANTES de las ramas por
    // prefijo: un ticket nativo comparte prefijo con el legacy, así que
    // decidir por prefijo lo mandaría al flujo viejo. La condición es
    // _esSlotNativoLineas(slot) — fuente real, nunca prefijo.
    // Un ticket legacy NUNCA entra acá: cae a las ramas de abajo intactas.
    // ══════════════════════════════════════════════════════════════════════
    // ── SP NATIVO (fuente LINEAS) ────────────────────────────────────────────
    // Va ANTES de la rama SP- legacy: un ticket nativo comparte prefijo 'SP-'
    // pero su verdad está en LINEAS, no en la hoja ServicioPromo. Decidir por
    // prefijo lo mandaría al flujo viejo, que reparte por ÁREA — inservible en
    // una promo cuyos 3 componentes son de la misma área (caso SP-0305).
    //
    // Regla de aparición: 2+ componentes y al menos 1 pendiente → 4 botones.
    // Sin pendientes → un solo botón "Terminé — mandar a central".
    // "Central" = lista de espera. La staff NUNCA manda a cobro: eso lo decide
    // la admin. Por eso ningún botón de acá dice "cobro".
    const _atenSlot = (slot1 ? window._as1Aten : window._as2Aten) || window._takingData || null;
    if (_esSlotNativoLineas(slot1 ? 1 : 2) && _atenSlot) {
      const _slotN  = slot1 ? 1 : 2;
      const _refNat = String(_atenSlot.idEspera || _idEsperaSlot || '');
      const _yoNat  = String(user?.name || '');
      // MÍAS = lo que voy a finalizar con cualquiera de las decisiones.
      // handleGetAtenciones filtra por staff (AppsScript:5006), así que
      // serviciosDetalle SOLO trae mis líneas. Es correcto para esto.
      const _compsNat = Array.isArray(_atenSlot.serviciosDetalle) ? _atenSlot.serviciosDetalle : [];
      // FIN-STAFF-IDS · getAtenciones entrega la identidad en `lineaId`
      // (serviciosDetalle[].lineaId); `id` se conserva por compatibilidad.
      let _miasNat = _compsNat.filter(c =>
        String(c.estado || '') === 'en_servicio'
        && String(c.staff || '').trim().toLowerCase() === _yoNat.toLowerCase()
        && String(c.id || c.lineaId || '').trim())
        .map(c => ({ id: String(c.id || c.lineaId).trim(), servicio: c.servicio }));
      // RESPALDO · slotServices ya tiene MIS componentes con su lineaId (lo
      // arman los bloques nativos de loadClientAfterTake y loadStaffHome).
      // _as1Aten puede venir de una lectura previa a que la toma se reflejara,
      // o con el estado todavía sin actualizar — y ahí _miasNat quedaba vacío,
      // los botones se pintaban con lineaIds:[] y al pulsarlos saltaba
      // "No tenés servicios en curso para finalizar en este ticket".
      // slotServices es lo que la staff está viendo en pantalla: si hay algo
      // ahí, eso es lo suyo.
      if (!_miasNat.length) {
        // FIN-STAFF-IDS · Respaldo SOLO dentro de esta rama nativa: si el ítem
        // no trae lineaId, un extra nativo ya resuelto usa su authId, que en el
        // flujo nativo ES el lineaId por contrato (lineaService.js:267-268,
        // :297 · AppsScript:1110-1117). Pendiente/rechazado nunca aportan id.
        // El backend filtra contra las líneas vivas propias (AppsScript:1428).
        _miasNat = (slotServices[_slotN] || [])
          .map(function (sv) {
            if (String(sv.estado || '') === 'completado') return null;
            var _lid = String(sv.lineaId || '').trim();
            if (!_lid && sv.authId && sv.status !== 'pendiente' && sv.status !== 'rechazado')
              _lid = String(sv.authId).trim();
            return _lid ? { id: _lid, servicio: sv.name } : null;
          })
          .filter(function (x) { return !!x; });
      }
      // JSON.stringify usa comillas DOBLES, y el onclick del botón también va
      // entre comillas dobles: ["L-1505"] cerraba el atributo en la primera
      // comilla y el handler quedaba truncado → "Uncaught SyntaxError:
      // Unexpected end of input" y el botón no hacía nada. Se escapan a &quot;
      // para que el navegador las devuelva como comillas al parsear el JS.
      // El botón 1 no fallaba porque solo pasa strings entre comillas simples.
      const _idsMias = JSON.stringify(_miasNat.map(c => String(c.id))).replace(/"/g, '&quot;');
      const _esc = v => String(v || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');

      // Los PENDIENTES del ticket NO viajan en mi atención: son líneas de otra
      // staff (o sin staff) y el backend me las filtra. Por eso el siguiente se
      // pregunta al servidor con siguientePendienteBloque, que resuelve dentro
      // del MISMO ticket_ref y nunca cruza de bloque.
      // Async como la rama TM: se pinta un placeholder y se reemplaza al volver.
      // NOTA · "Devolver a central" NO se pinta acá. Es el botón estático de
      // index.html (#as1DevolverBtn / #as2DevolverBtn), que ya llama a
      // devolverALista(slot) y quedó renombrado de "Devolver a lista" a
      // "Devolver a central". Pintarlo también desde esta rama dejaba DOS
      // botones con el mismo texto y comportamiento distinto en la misma
      // pantalla, imposibles de distinguir para la staff.
      const _lineaActual = _miasNat.length ? String(_miasNat[_miasNat.length - 1].id) : '';
      const _pendingLocal = Array.isArray(window._depiItems) && window._depiItems.some(function (it) {
        return !it.readonly && !it.completado && !it.bloqueado && !it.checked;
      });
      const _btnPasarImmediate =
        '<button style="margin-bottom:8px;width:100%;padding:14px;background:var(--accent);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.10);color:white;"'
      + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoPasarOtraStaff(\'' + _esc(_refNat) + '\',' + _idsMias + ')">'
      + 'Ya termin&eacute; mi parte &mdash; enviar a central para la siguiente staff</button>';
      const _btnCancelarImmediate =
        '<button style="margin-bottom:8px;width:100%;padding:14px;background:linear-gradient(135deg,#2d6a4f,#1a4a32);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.10);color:white;"'
      + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoTerminarYCancelar(\'' + _esc(_refNat) + '\',' + _idsMias + ',\'siguiente servicio\')">'
      + '&#9989; Termin&eacute; todo &mdash; la clienta se retira, mandar a central</button>';
      const _btnTerminarImmediate =
        '<button class="btn-primary" style="margin-bottom:10px;background:var(--success);font-size:14px;padding:16px;box-shadow:0 2px 6px rgba(0,0,0,0.10);"'
      + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoTerminarMandarCentral(\'' + _esc(_refNat) + '\',' + _idsMias + ')">'
      + '&#9989; Termin&eacute; &mdash; mandar a central</button>';
      // Placeholder NEUTRO: no es accionable. Antes acá se pintaba
      // _btnTerminarImmediate ("Terminé — mandar a central") mientras el
      // servidor respondía, y en un SP de dos áreas esa es la decisión
      // EQUIVOCADA: cierra la parte de la staff y manda el ticket a Central con
      // el componente hermano todavía pendiente. Además producía el parpadeo
      // de pantalla (verde → modal → verde → modal), porque cada repintado
      // volvía a pisar el modal ya resuelto. Mientras no se sepa, no se ofrece
      // ninguna acción.
      const _btnCargandoOpciones =
        '<button class="btn-primary" disabled style="margin-bottom:10px;background:var(--ink-soft);font-size:14px;padding:16px;box-shadow:0 2px 6px rgba(0,0,0,0.10);opacity:0.65;cursor:wait;">'
      + 'Cargando opciones&hellip;</button>';
      // Cache por slot + ticket: en los repintados (focus, visibility, refresh)
      // se vuelve a pintar la MISMA decisión ya resuelta, sin parpadeo. Se
      // invalida sola al cambiar de ticket (la clave es el ref) y en cuanto la
      // staff dispara cualquier acción nativa (ver _nativoGuardEntrar_).
      // FIN-STAFF-IDS · la caché solo vale para el MISMO ticket y el MISMO
      // conjunto de líneas: si cambió (extra aprobado, promo, anulación) el HTML
      // guardado lleva ids viejos y no se reutiliza.
      var _cacheBtns = window['_as' + _slotIdx + 'BtnsCache'];
      if (_cacheBtns && _cacheBtns.ref === _refNat && _cacheBtns.ids === _idsMias && _cacheBtns.html) {
        btnContainer.innerHTML = _cacheBtns.html;
      } else if (_pendingLocal) {
        btnContainer.innerHTML = _btnPasarImmediate + _btnCancelarImmediate;
      } else {
        btnContainer.innerHTML = _btnCargandoOpciones;
      }
      apiPost('siguientePendienteBloque', { ticketRef: _refNat, lineaActualId: _lineaActual })
        .then(function (r) {
          // Descartar si ya hubo otra invocación para este slot: pintar acá
          // sería un fantasma de una consulta vieja.
          if (window['_as' + _slotIdx + 'PintaTok'] !== _pintaTok) return;
          const _sigId  = (r && r.success && r.linea_id) ? String(r.linea_id) : '';
          const _sigLbl = _esc((r && r.servicio) || (r && r.componente_seq) || 'siguiente servicio');
          var _pendientes = Number(r && r.pendientes || 0);
          if (!_sigId && _pendientes === 0) {
            btnContainer.innerHTML =
              '<button class="btn-primary" style="margin-bottom:10px;background:var(--success);font-size:14px;padding:16px;box-shadow:0 2px 6px rgba(0,0,0,0.10);"'
              + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoTerminarMandarCentral(\'' + _esc(_refNat) + '\',' + _idsMias + ')">'
              + '&#9989; Termin&eacute; &mdash; mandar a central</button>';
            return;
          }
          if (_pendientes > 0) {
            // REGLA DEFINITIVA DE VISIBILIDAD "YO SIGO":
            // El backend (siguientePendienteParaStaff_) ya distingue dos cosas:
            //   · _sigId (linea_id): el siguiente pendiente COMPATIBLE con esta
            //     staff — ya pasó el gate de capacidad _lnStaffPuedeTomarLineaInterno_.
            //     Vacío si NINGÚN pendiente es de su área/familia.
            //   · _pendientes: TODOS los pendientes vivos del bloque, compatibles
            //     o no (así está documentado en el backend, línea ~8459).
            // Por eso la decisión de mostrar "Yo sigo" se toma con _sigId, NO con
            // _pendientes. No se recalcula compatibilidad en el frontend ni se
            // toca backend: se usa la que el backend ya resolvió.
            var _btnPasar =
                '<button style="margin-bottom:8px;width:100%;padding:14px;background:var(--accent);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.10);color:white;"'
              + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoPasarOtraStaff(\'' + _esc(_refNat) + '\',' + _idsMias + ')">'
              + 'Ya termin&eacute; mi parte &mdash; enviar a central para la siguiente staff</button>';
            var _btnCancelar =
                '<button style="margin-bottom:8px;width:100%;padding:14px;background:linear-gradient(135deg,#2d6a4f,#1a4a32);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.10);color:white;"'
              + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoTerminarYCancelar(\'' + _esc(_refNat) + '\',' + _idsMias + ',\'' + _sigLbl + '\')">'
              + '&#9989; Termin&eacute; todo &mdash; la clienta se retira, mandar a central</button>';

            // ── PROMO MIXTA CEJAS/PESTAÑAS · "Yo hago la promoción completa" ──
            // Reemplaza a "Yo sigo" SOLO cuando el backend confirma el
            // escenario: grupo promo de exactamente dos componentes, uno de
            // cejas/depilación y otro de pestañas, el suyo en curso y el otro
            // libre. La disponibilidad la decide el servidor
            // (promoMixtaCejasPestanasDisponible_), nunca el frontend: acá solo
            // se lee la bandera. Los otros dos botones no cambian.
            if (r && r.promo_mixta_completa === true) {
              var _btnPromoCompleta =
                  '<button style="margin-bottom:8px;width:100%;padding:14px;background:var(--ink);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.10);color:white;"'
                + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoPromoCompleta(\'' + _esc(_refNat) + '\')">'
                + 'Yo hago la promoci&oacute;n completa</button>';
              btnContainer.innerHTML = _btnPromoCompleta + _btnPasar + _btnCancelar;
              return;
            }
            if (_sigId) {
              // Hay pendiente COMPATIBLE → "Yo sigo" + continuidad.
              var _btnYoSigo =
                  '<button style="margin-bottom:8px;width:100%;padding:14px;background:var(--ink);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.10);color:white;"'
                + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoYoSigo(\'' + _esc(_refNat) + '\',\'' + _esc(_sigId) + '\')">'
                + 'Yo sigo: ' + _sigLbl + '</button>';
              btnContainer.innerHTML = _btnYoSigo + _btnPasar + _btnCancelar;
            } else {
              // Quedan pendientes pero TODOS de otra área → NO "Yo sigo".
              // Solo continuidad hacia Central / cancelación.
              btnContainer.innerHTML = _btnPasar + _btnCancelar;
            }
            return;
          }
          // _pendientes > 0 && _sigId presente ya se resolvió arriba; si el flujo
          // llega acá es _pendientes === 0 con _sigId (caso residual): tratar
          // como sin pendientes → cerrar y mandar a central.
          btnContainer.innerHTML =
              '<button class="btn-primary" style="margin-bottom:10px;background:var(--success);font-size:14px;padding:16px;box-shadow:0 2px 6px rgba(0,0,0,0.10);"'
            + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoTerminarMandarCentral(\'' + _esc(_refNat) + '\',' + _idsMias + ')">'
            + '&#9989; Termin&eacute; &mdash; mandar a central</button>'
;
        })
        .catch(function () {
          if (window['_as' + _slotIdx + 'PintaTok'] !== _pintaTok) return;
          // Fail-safe: si no se pudo consultar el siguiente, NO se ofrecen las
          // acciones destructivas. Solo cerrar mi parte o devolver.
          btnContainer.innerHTML =
            '<button class="btn-primary" style="margin-bottom:10px;background:var(--success);font-size:14px;padding:16px;box-shadow:0 2px 6px rgba(0,0,0,0.10);"'
            + ' onclick="_nativoMarcarCargando_(this); window._finishingSlot=' + _slotN + '; nativoTerminarMandarCentral(\'' + _esc(_refNat) + '\',' + _idsMias + ')">'
            + '&#9989; Termin&eacute; &mdash; mandar a central</button>'
;
        })
        // Punto ÚNICO de cacheo: corre después de cualquiera de las ramas y
        // guarda lo que quedó pintado, sea la decisión resuelta o el fail-safe.
        // Solo la última invocación del slot cachea (mismo token que gobierna
        // el pintado), así una consulta vieja no deja una decisión fantasma.
        .then(function () {
          try {
            if (window['_as' + _slotIdx + 'PintaTok'] !== _pintaTok) return;
            window['_as' + _slotIdx + 'BtnsCache'] =
              { ref: String(_refNat || ''), ids: _idsMias, html: btnContainer.innerHTML };
          } catch (eCache) { /* best-effort */ }
        });
      return;
    }

    // ══════════════════════════════════════════════════════════════════════
    // UI LEGACY DE FINALIZACIÓN · DESCONECTADA (14/09/2026)
    //
    // Todo lo que sigue debajo de esta compuerta son las ramas LEGACY de
    // finalización: SP- de una y varias áreas, TM-, SN- sin promo, SN-, y los
    // bloques de promo legacy. Pintaban "Finalizar servicio",
    // "Terminé — enviar a cobro con Mikaela" y variantes, y llamaban a
    // prepararYFinalizar, finalizarServicioSP, completarAreaMultiFinal,
    // finishAndNextPromo y finishAndSendAll.
    //
    // POR QUÉ SE DESCONECTAN
    //   Esas ramas solo se alcanzan cuando _esSlotNativoLineas devuelve false.
    //   Esa función NO tiene un tercer estado para "todavía no sé": mientras
    //   getAtenciones no responde —entre 4 y 15 s— devuelve false y el "no sé"
    //   caía en LEGACY. Resultado observado en PROD: la staff recibía
    //   "Finalizar servicio" en tickets nativos y el botón verde aparecía uno
    //   o dos minutos después. Con LEGACY_ABIERTOS = 0 y TM_ABIERTOS = 0
    //   confirmados en las hojas, esas rutas ya no tienen nada que atender.
    //
    // CATCH-ALL
    //   updateFinishButtons no tenía rama final sin condición: si ninguna
    //   aplicaba, btnContainer conservaba lo pintado para el ticket ANTERIOR.
    //   Esta compuerta cierra ese hueco: a partir de aquí siempre se escribe
    //   el contenedor, nunca se hereda.
    //
    // QUÉ SE PINTA
    //   Estado neutro "Cargando opciones…", deshabilitado. NO se fabrica el
    //   botón verde: ese lo decide EXCLUSIVAMENTE la rama nativa de arriba,
    //   que ya retornó si correspondía.
    //
    // NO se borra ninguna función. Solo se desconecta este punto de entrada.
    // finishAndSend, finishAndSendAll y devolverALista siguen intactas: las
    // usan flujos compartidos.
    // ══════════════════════════════════════════════════════════════════════
    btnContainer.innerHTML =
      '<button class="btn-primary" disabled style="margin-bottom:10px;background:var(--ink-soft);'
    + 'font-size:14px;padding:16px;box-shadow:0 2px 6px rgba(0,0,0,0.10);opacity:0.65;cursor:wait;">'
    + 'Cargando opciones&hellip;</button>';
    return;

    // ── DESDE AQUÍ, CÓDIGO LEGACY INALCANZABLE ────────────────────────────
    // Se conserva sin modificar, por orden del dueño: no se borra código
    // muerto en esta fase.

    // SP- con promo → si hay servicios de OTRA área en el slot, ofrecer pasarlos a otra staff
    if (_idEsperaSlot.startsWith('SP-') && !_esSlotNativoLineas(slot1 ? 1 : 2)) {
      const _slotSP = slot1 ? 1 : 2;
      const _myAreaSP = user?.area || 'cejas';
      const _svcsSP = (slotServices[_slotSP] || []).filter(s =>
        s.status !== 'rechazado' && s.status !== 'pendiente' && s.status !== 'enganche-enviado');
      const _otrasSP = _svcsSP.filter(s => !window.esMismaAreaM3(_myAreaSP, s.area || s.name));
      if (_otrasSP.length > 0) {
        const _nombresSP = _otrasSP.map(s => s.name).join(', ');
        btnContainer.innerHTML =
          '<button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,#2d6a4f,#1a4a32);font-size:13px;padding:15px;" onclick="finalizarYPasarOtraArea(' + _slotSP + ')">✅ Terminé mi parte — enviar ' + _nombresSP + ' a otra staff</button>'
          + '<button class="btn-primary outline" style="margin-bottom:10px;font-size:13px;" onclick="finalizarServicioSP(' + _slotSP + ')"><svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"currentColor\" style=\"vertical-align:-2px;margin-right:5px;\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V10h16v8Zm0-10H4V6h16v2ZM6 14h4v2H6Z\"/></svg>Lo hice todo yo — cobrar todo</button>';
        return;
      }
      btnContainer.innerHTML = `
        <button class="btn-primary" style="margin-bottom:10px;background:var(--success);font-size:14px;padding:16px;" onclick="finalizarServicioSP(${_slotSP})">
          ✅ Terminé — enviar a cobro con Mikaela
        </button>`;
      return;
    }

    if (_idEsperaSlot.startsWith('TM-')) {
      LineaService.obtenerGrupoTicket(_idEsperaSlot).then(function(tm) {
        if (!tm) return;
        var tmData = { success: true }; // compatibilidad
        if (!tm) return;
        var miNombre = user && user.name ? user.name : '';
        var slotN = slot1 ? 1 : 2;

        // Áreas pendientes (no completadas, no en servicio por esta staff)
        // Filtro tolerante: acepta 'esperando', 'En espera', variantes con espacios.
        var areasEsperando = (tm.areas || []).filter(function(a) {
          var e = String(a.estado||'').trim().toLowerCase();
          return e === 'esperando' || e === 'en espera' || e === 'en_espera';
        });
        // FIX: el "Yo sigo — tomar ahora" solo puede ofrecer servicios que ESTA staff
        // pueda realizar (su misma familia de área). Antes tomaba areasEsperando[0] sin
        // filtrar, así que podía ofrecer "Limpieza facial" (de otra staff) saltándose el
        // servicio de depilación que sí era suyo → ese servicio se perdía del flujo.
        // Ahora se respeta lo que la staff puede hacer: su próximo servicio pendiente.
        var _miArea = user && user.area ? user.area : '';
        var areasEsperandoMias = areasEsperando.filter(function(a) {
          return window.esMismaAreaM3 ? window.esMismaAreaM3(_miArea, a.area || a.tentativo) : true;
        });
        var sig = areasEsperandoMias.length > 0 ? areasEsperandoMias[0] : null;
        // hayMas = ¿queda algún servicio MÍO por hacer? Si solo quedan de otras áreas,
        // esta staff ya terminó lo suyo → botón "Terminé mi parte" (no "yo sigo").
        var hayMas = areasEsperandoMias.length > 0;

        var lbl = sig ? (sig.tentativo || sig.area || 'siguiente servicio') : 'siguiente servicio';

        if (!hayMas) {
          btnContainer.innerHTML = '<button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,#2d6a4f,#1a4a32);font-size:14px;padding:16px;" onclick="window._finishingSlot=' + slotN + '; completarAreaMultiFinal();">✅ Terminé mi parte — clienta multi-servicio a cobro</button>';
        } else {
          // ── MANDAMIENTO #6: si el área actual tiene promo, ofrecer tomar precio completo ──
          var miAreaTM = (tm.areas || []).find(function(a) { return String(a.estado||'').toLowerCase() === 'en servicio'; });
          var miPrecioNormalTM = miAreaTM ? Number(miAreaTM.precioNormal || miAreaTM.precio || 0) : 0;
          var miPrecioPromoTM  = miAreaTM ? Number(miAreaTM.precio || 0) : 0;
          var tienePromoEnTM   = miPrecioNormalTM > miPrecioPromoTM && miPrecioPromoTM > 0;
          // Valor COMPLETO de la promo = suma de TODAS las áreas a precio promo (no canceladas)
          var totalPromoComboTM = (tm.areas || []).reduce(function(s, a){
            if (!a || String(a.estado||'').toLowerCase() === 'cancelado') return s;
            return s + Number(a.precio || 0);
          }, 0);

          // ── 3 botones conector de capa (diagrama TM) ──────────────────────────
          // BTN A: yo sigo con el siguiente servicio del TM
          // BTN B: el siguiente servicio va a otra staff de la misma área
          // BTN C: terminé todo lo mío — enviar a cobro con Mikaela ahora
          var btnsBaseTM = ''
            + '<button style="margin-bottom:8px;width:100%;padding:14px;background:var(--ink);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;color:white;" onclick="window._finishingSlot=' + slotN + '; completarYTomarSiguiente();">Yo sigo — tomar ahora: ' + lbl + '</button>'
            + '<button style="margin-bottom:8px;width:100%;padding:14px;background:var(--accent);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;color:white;" onclick="window._finishingSlot=' + slotN + '; completarAreaMulti();">Pasar ' + lbl + ' a otra staff (queda en espera)</button>'
            + '<button style="margin-bottom:8px;width:100%;padding:14px;background:linear-gradient(135deg,#2d6a4f,#1a4a32);border:none;border-radius:var(--radius-pill);font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;color:white;" onclick="window._finishingSlot=' + slotN + '; completarAreaMultiFinal();">✅ Terminé todo mi trabajo — enviar a cobro con Mikaela</button>';
          // ── REGLA IRREVOCABLE: el botón "Cobrar promo completa" es EXCLUSIVO de la
          // staff de PESTAÑAS y SOLO para la promo "pestañas + depilación de cejas"
          // (la clienta paga la promo completa pero solo se hace las pestañas).
          // NUNCA se muestra para staff de depilación/cejas ni para ningún otro combo.
          var _areaStaffTM    = String(user && user.area || '').toLowerCase();
          var _staffEsPestanas = _areaStaffTM.indexOf('pesta') >= 0;
          var _areasComboTM   = (tm.areas || []).map(function(a){ return String(a.area || a.tentativo || '').toLowerCase(); });
          var _comboTienePestanas = _areasComboTM.some(function(n){ return n.indexOf('pesta') >= 0; });
          var _comboTieneCejas    = _areasComboTM.some(function(n){ return n.indexOf('cej') >= 0; });
          if (tienePromoEnTM && _staffEsPestanas && _comboTienePestanas && _comboTieneCejas) {
            btnsBaseTM = '<button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,#7b2d8b,#5a1f6e);" onclick="window._finishingSlot=' + slotN + '; cobrarPromoCompletaTM(' + slotN + ')"><svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"currentColor\" style=\"vertical-align:-2px;margin-right:5px;\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V10h16v8Zm0-10H4V6h16v2ZM6 14h4v2H6Z\"/></svg>Cobrar promo completa — todo el valor a mi nombre ($' + Number(totalPromoComboTM).toFixed(2) + ')</button>'
              + btnsBaseTM;
          }
          btnContainer.innerHTML = btnsBaseTM;
        }
      }).catch(function() {
        var slotN = slot1 ? 1 : 2;
        btnContainer.innerHTML = '<button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,#2d6a4f,#1a4a32);" onclick="window._finishingSlot=' + slotN + '; completarAreaMultiFinal()">✅ Terminé mi parte — clienta multi-servicio a cobro</button>';
      });
      return;
    }
    // ── FIN TICKET MULTI ─────────────────────────────────────

    if ((!promoData || !promoData.promo) && !_esSlotNativoLineas(slot1 ? 1 : 2)) {
      // Sin promo — botón directo sin abrir modal de opciones — LEGACY ONLY (nativo ya atendido arriba)
      const _slotNP = slot1 ? 1 : 2;
      btnContainer.innerHTML = `
        <button class="btn-primary" style="margin-bottom:10px;background:var(--ink);color:white;font-size:14px;padding:16px;"
          onclick="prepararYFinalizar(${_slotNP})">
          Finalizar servicio
        </button>`;
      return;
    }

    // Si el ticket es SN- (normal), botón directo — no pasar por finishSlot1 que requiere promoData — LEGACY ONLY
    if (_idEsperaSlot.startsWith('SN-') && !_esSlotNativoLineas(slot1 ? 1 : 2)) {
      const _slotSN = slot1 ? 1 : 2;
      btnContainer.innerHTML = `
        <button class="btn-primary" style="margin-bottom:10px;background:var(--ink);color:white;font-size:14px;padding:16px;"
          onclick="prepararYFinalizar(${_slotSN})">
          Finalizar servicio
        </button>`;
      return;
    }

    // Con promo multi-área — verificar si puede hacer todo sola
    const AREA_CAPS = {
      // Cejas staff (María, Keyla, Lesly) también hacen pestañas/lifting/retiro
      // CEJAS hace: cejas, depilaciones + los 3 compartidos (lifting de pestañas,
      // retiro de pestañas, retiro de lifting). NO hace extensiones de pestañas.
      'cejas':    ['cejas', 'depilacion', 'bigote', 'depil', 'ceja', 'pigment', 'brow',
                   'lifting de pestañas', 'retiro de pestañas', 'retiro de lifting',
                   'retiro lifting', 'retiro_lifting', 'lifting', 'retiro'],
      'pestanas': ['pestanas', 'pestañas', 'pestaña', 'lifting', 'retiro', 'volumen', 'pelo a pelo',
                   'efecto aura', 'efecto muñeca', 'clasicas', 'clásicas', 'natural'],
      'facial':   ['facial', 'hidra', 'limpieza']
    };
    const myCaps = AREA_CAPS[myArea] || [myArea];
    const promo = promoData.promo;
    const puedeTodo = promo.division && promo.division.length > 0 &&
      promo.division.every(d => {
        // division.area puede tener emojis: '👁 Pestañas' → normalizar
        const dArea = String(d.area||'').toLowerCase().replace(/[^\w\s]/gi,' ').trim();
        const dSvc  = String(d.servicio||d.service||'').toLowerCase();
        const dRealArea = String(d.realArea||'').toLowerCase();
        return myCaps.some(cap => dArea.includes(cap) || dSvc.includes(cap) || dRealArea.includes(cap));
      });

    // promasExtraPendientes: 2da/3ra promo independiente del ticket (si las hay)
    const promasExtraPendientes = (window._takingPromasExtra || []).filter(p => p && p.nombre);
    // slotActual: funciona tanto en updateFinishButtons (donde slot1 existe) como en finishSlot1
    const slotActual = (typeof slot1 !== 'undefined') ? (slot1 ? 1 : 2) : 1;

    // FIX: si la promo tiene solo 1 división (servicio de una sola área),
    // mostrar "Finalizar servicio" normal, no el botón de combo multi-área
    const esPromoMultiArea = promo.division && promo.division.length > 1;

    let html = '';
    if (!esPromoMultiArea) {
      // Promo de 1 sola área. Si hay otra promo pendiente del combo → ofrecer "Yo sigo".
      if (promasExtraPendientes.length > 0) {
        const sigNombre = promasExtraPendientes[0].nombre || 'siguiente servicio';
        html += `<button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,#1a6b4a,#0f4a33);" onclick="window._finishingSlot=${slotActual}; finishAndNextPromo()">🏁 Lista mi promo — Yo sigo: ${sigNombre}</button>`;
        html += `<button class="btn-primary outline" style="margin-bottom:10px;" onclick="window._finishingSlot=${slotActual}; finishAndSendAll()"><svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"currentColor\" style=\"vertical-align:-2px;margin-right:5px;\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V10h16v8Zm0-10H4V6h16v2ZM6 14h4v2H6Z\"/></svg>Cobrar todo ahora (sin siguiente)</button>`;
      } else {
        html += `<button class="btn-primary" style="margin-bottom:10px;background:var(--success);" onclick="window._finishingSlot=${slotActual}; finishAndSendAll()">✅ Finalizar servicio — mandar a cobrar</button>`;
      }
    } else if (puedeTodo) {
      if (promasExtraPendientes.length > 0) {
        // Hay otra promo independiente pendiente
        const sigNombre = promasExtraPendientes[0].nombre || 'siguiente servicio';
        html += `<button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,#1a6b4a,#0f4a33);" onclick="window._finishingSlot=${slotActual}; finishAndNextPromo()">🏁 Lista mi promo — continuar siguiente: ${sigNombre}</button>`;
        html += `<button class="btn-primary outline" style="margin-bottom:10px;" onclick="window._finishingSlot=${slotActual}; finishAndSendAll()"><svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"currentColor\" style=\"vertical-align:-2px;margin-right:5px;\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V10h16v8Zm0-10H4V6h16v2ZM6 14h4v2H6Z\"/></svg>Cobrar todo ahora (sin siguiente promo)</button>`;
      } else {
        // Promo multi-área que esta staff puede hacer toda
        html += `<button class="btn-primary" style="margin-bottom:10px;background:var(--success);" onclick="window._finishingSlot=${slotActual}; finishAndSendAll()">✅ Terminé todo el combo — mandar a cobrar</button>`;
        html += `<button class="btn-primary outline" style="margin-bottom:10px;" onclick="finishAndContinueSameStaff()">➡️ Siguiente servicio del combo</button>`;
      }
    } else {
      // Verificar si es la última área
      const completedAreas = promoData.completedAreas || [];
      const totalAreas = promo.division ? promo.division.length : 1;
      // ROBUSTEZ congelamiento: a veces completedAreas llega vacío a la 2da staff (no se
      // propagó en la handoff). Pero las áreas que ESTA staff NO puede hacer ya las hizo
      // otra (por eso la clienta llegó a ella). Si esas cubren todas las demás áreas,
      // ella es la última aunque completedAreas esté vacío → así no se congela.
      const divisionesNoMias = (promo.division || []).filter(d => {
        const dArea = String(d.area||'').toLowerCase().replace(/[^\w\s]/gi,' ').trim();
        const dSvc  = String(d.servicio||d.service||'').toLowerCase();
        const dRealArea = String(d.realArea||'').toLowerCase();
        return !myCaps.some(cap => dArea.includes(cap) || dSvc.includes(cap) || dRealArea.includes(cap));
      }).length;
      const esUltimaArea = completedAreas.length >= totalAreas - 1 || divisionesNoMias >= totalAreas - 1;

      if (esUltimaArea) {
        // Última área — promo completada
        html += `
          <button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,var(--accent),var(--accent-deep));" onclick="window._finishingSlot=${slot1?1:2}; finishAndSendAll()">
            🏁 Promo completada — cobrar total
          </button>`;
      } else {
        // Todavía falta otra área del combo
        html += `<button class="btn-primary" style="margin-bottom:10px;" onclick="finishSlotAndContinue(${slotActual})">➡️ Continuar siguiente área</button>`;
      }
      // REGLA IRREVOCABLE: "Cobrar promo completa" solo para staff de PESTAÑAS (ver bloque TM).
      if (String((window.currentUser && window.currentUser.area) || '').toLowerCase().indexOf('pesta') >= 0) {
        html += `<button class="btn-primary" style="margin-bottom:10px;background:linear-gradient(135deg,#7b2d8b,#5a1f6e);" onclick="cobrarPromoCompleta(${slotActual})"><svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"currentColor\" style=\"vertical-align:-2px;margin-right:5px;\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V10h16v8Zm0-10H4V6h16v2ZM6 14h4v2H6Z\"/></svg>Cobrar promo completa ($${Number(promo.price || 0)})</button>`;
      }
      html += `<button class="btn-primary outline" style="margin-bottom:10px;" onclick="finishAndSend()"><svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"currentColor\" style=\"vertical-align:-2px;margin-right:5px;\"><path d=\"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V10h16v8Zm0-10H4V6h16v2ZM6 14h4v2H6Z\"/></svg>Mandar a cobrar (solo mi parte)</button>`;
    }
    btnContainer.innerHTML = html;
  }

  // Staff hizo su parte de la promo y el siguiente servicio va a otra staff
  // Congela lo realizado, manda el siguiente área a lista de espera
  async function compartirSiguienteServicio() {
    const slot = window._finishingSlot || 1;
    await ensureIdEsperaFresco(slot); // ROBUSTEZ: resolver id fresco si el local está vacío
    const user = window.currentUser;
    const data = window._finishingData;
    const clientKey = data?.clientKey || '';
    const promoData = activePromos[clientKey];

    if (!promoData) {
      // Sin promo activa — usar finishAndContinue normal
      await finishAndContinue();
      return;
    }

    try {
      // Determinar siguiente área y precio
      const division = promoData.promo.division || [];
      const completadas = promoData.completedAreas || [];
      const siguienteDivision = division.find(d => {
        const da = String(d.area||'').toLowerCase().replace(/[^\w\s]/gi,' ').trim();
        return !completadas.some(c => da.includes(String(c).toLowerCase()) || String(c).toLowerCase().includes(da));
      });

      const sigArea = siguienteDivision
        ? (String(siguienteDivision.area||'').toLowerCase().replace(/[^\w\s]/gi,' ').trim().includes('pest') ? 'pestanas'
          : String(siguienteDivision.area||'').toLowerCase().includes('facial') ? 'facial'
          : String(siguienteDivision.area||'').toLowerCase().includes('depil') ? 'depilacion'
          : 'cejas')
        : (data.areasExtras && data.areasExtras[0]) || 'cejas';
      const sigPrecio = siguienteDivision ? Number(siguienteDivision.monto || 0) : 0;
      const sigNombre = siguienteDivision
        ? String(siguienteDivision.area||'').replace(/[^\w\sáéíóúñü]/gi,'').trim()
        : sigArea;

      // Llamar continuarPromoALista — mismo flujo que "Siguiente servicio del combo"
      const idEspera = slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');
      const clientCodigo = window['_as' + slot + 'Client'] || '';
      const svcs = (slotServices[slot] || []).filter(s => s.status !== 'rechazado');
      const miTotal = svcs.reduce((s,v) => s + Number(v.price||0), 0);
      const miSvcNames = svcs.map(s => s.name).join(' + ') || data.svcNames || '';

      // Obtener nombre del servicio realizado para guardarlo en serviciosDetalle
      const svcNombreFinal = svcs.map(s => s.name).join(' + ') || miSvcNames || (user?.area || 'Servicio');
      const result = await apiPost('continuarPromoALista', {
        idEspera,
        chicaNombre: user?.name || '',
        areaCompletada: user?.area || 'cejas',
        servicioNombre: svcNombreFinal,
        montoChica: miTotal,
        clienteCodigo: clientCodigo,
        clienteNombre: data.clientName,
        siguienteArea: sigArea,
        montoSiguiente: sigPrecio,
        promoNombre: promoData.promo.name,
        serviciosDetalle: JSON.stringify([{
          staff: user?.name || '',
          servicio: miSvcNames,
          area: user?.area || 'cejas',
          monto: miTotal
        }])
      });

      if (result && result.success) {
        // Limpiar slot
        delete activePromos[clientKey];
        slotServices[slot] = [];
        window['_as' + slot + 'IdEspera'] = '';
        if (user && activeClients[user?.name]) {
          activeClients[user.name].splice(slot - 1, 1);
          updateCapacityUI(user.name);
        }
        show('staffHome');
        await new Promise(r => setTimeout(r, 300));
        loadStaffHome();
        showToast('✅ Tu parte ($' + miTotal + ') registrada · ' + sigNombre + ' vuelve a lista de espera');
      } else {
        alert('Error: ' + (result?.message || 'desconocido'));
      }
    } catch(e) {
      alert('Error de conexión: ' + e.message);
    }
  }

  // Cuando la staff hizo su parte (1er servicio) y el resto va a otra staff
  async function finishAndSendPartial() {
    closeModal();
    const slot = window._finishingSlot || 1;
    await ensureIdEsperaFresco(slot); // ROBUSTEZ: re-resolver id real (ticket abierto mucho tiempo)
    const user = window.currentUser;
    const data = window._finishingData;
    const svcs = slotServices[slot] || [];
    const svcsAprobados = svcs.filter(s => s.status !== 'rechazado');

    if (svcsAprobados.length < 2) {
      // Solo 1 servicio — finalizar normal
      await finishAndSend();
      return;
    }

    // Mi servicio = el primero
    const miServicio = svcsAprobados[0];
    // Servicios restantes = los demás
    const serviciosRestantes = svcsAprobados.slice(1);

    try {
      // 1. Finalizar mi parte (primer servicio)
      const idEspera = slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');
      const miTotal = Number(miServicio.price || 0);
      const desgloseMio = [{ staff: user?.name || '', servicio: miServicio.name, area: miServicio.area || user?.area || '', monto: miTotal }];

      await apiPost('finalizarAtencion', {
        idEspera,
        chicaNombre: user?.name || '',
        clienteNombre: data.clientName,
        clienteCodigo: window['_as' + slot + 'Client'] || '',
        servicio: miServicio.name,
        total: String(miTotal),
        serviciosDetalle: desgloseMio
      });

      // 2. Crear nuevo ticket SN para los servicios restantes
      const clientCodigo = window['_as' + slot + 'Client'] || '';
      const nombresRest = serviciosRestantes.map(s => s.name).join(' + ');
      const precioRest = serviciosRestantes.reduce((s, v) => s + Number(v.price || 0), 0);
      const areaRest = serviciosRestantes[0].area || user?.area || 'cejas';

      await LineaService.crearServicio( {
        codigo: clientCodigo,
        nombre: data.clientName,
        servicio: nombresRest,
        area: areaRest,
        precio: precioRest,
        prioridad: 'Normal',
        observaciones: 'Continuación de ticket — ' + (user?.name || '') + ' terminó su parte'
      });

      // 3. Limpiar slot
      slotServices[slot] = [];
      window['_as' + slot + 'IdEspera'] = '';
      delete activePromos[normalizeClientKey(data.clientName)];
      if (user && activeClients[user?.name]) {
        activeClients[user.name].splice(slot - 1, 1);
        updateCapacityUI(user.name);
      }

      show('staffHome');
      await new Promise(r => setTimeout(r, 300));
      loadStaffHome();
      showToast('✅ Tu parte registrada · ' + nombresRest + ' vuelve a lista de espera');
    } catch(e) {
      alert('Error: ' + e.message);
    }
  }

  async function finishAndContinueSameStaff() {
    // La misma staff continúa con el siguiente servicio del combo
    // Solo registra que terminó esa parte y actualiza el total
    const slot = 1;
    await ensureIdEsperaFresco(slot); // ROBUSTEZ: resolver id fresco si el local está vacío
    const user = window.currentUser;
    const clientName = document.getElementById('as1Name')?.textContent?.replace(' ⭐','') || '';
    const clientKey = normalizeClientKey(clientName);
    const promoData = activePromos[clientKey];

    if (!promoData) { await finishAndSend(); return; }

    // Notificar a Mikaela que sigue en proceso
    showToast('✓ Parte completada — continuando con el combo...');

    // El total final se registrará al mandar a cobrar con el precio completo
    // Por ahora solo limpiar los servicios del slot para agregar el siguiente
    slotServices[slot] = [];
    renderServicesForSlot(slot);
    document.getElementById('as1Total').textContent = '$0';
    document.getElementById('as1SvcCount').textContent = '0';

    // Actualizar botones de vuelta al estado normal para agregar siguiente servicio
    updateFinishButtons(slot);
  }

  // Persistir activePromos en sessionStorage para sobrevivir recargas
  function saveActivePromos() {
    try {
      const data = {};
      Object.keys(activePromos).forEach(k => {
        const p = activePromos[k];
        if (p && p.promo) {
          data[k] = { promoName: p.promo.name, startedBy: p.startedBy, completedAreas: p.completedAreas || [], _metadata: p._metadata };
        }
      });
      localStorage.setItem('nexserv_activePromos', JSON.stringify(data));
    } catch(e) {}
  }

  function restoreActivePromos() {
    try {
      const raw = localStorage.getItem('nexserv_activePromos');
      if (!raw) return;
      const data = JSON.parse(raw);
      Object.keys(data).forEach(k => {
        if (activePromos[k]) return; // ya existe
        const promoFull = PROMOS.find(p => p.name === data[k].promoName);
        if (promoFull) {
          activePromos[k] = {
            promo: promoFull,
            startedBy: data[k].startedBy || 'cejas',
            completedAreas: data[k].completedAreas || [],
            _metadata: data[k]._metadata || {}
          };
        }
      });
    } catch(e) {}
  }

  async function devolverALista(slot) {
    const clientName = document.getElementById('as' + slot + 'Name')?.textContent?.replace(' ⭐','') || '';
    if (!clientName) return;
    if (!confirm('¿Devolver a ' + clientName + ' a la lista de espera para que otra staff la tome?')) return;
    try {
      const idEspera = slot === 1 ? window._as1IdEspera : window._as2IdEspera;
      const result = await apiPost('devolverALista', {
        idEspera: idEspera || '',
        clienteNombre: clientName,
        chicaNombre: window.currentUser?.name || ''
      });
      if (!result || !result.success) {
        alert('No se pudo devolver a la lista: ' + ((result && result.message) || 'intentá de nuevo.'));
        return;
      }
      // Limpiar slot SOLO si el backend confirmó
      slotServices[slot] = [];
      if (window.currentUser && activeClients[window.currentUser.name]) {
        activeClients[window.currentUser.name] = activeClients[window.currentUser.name].filter((_, i) => i !== slot - 1);
      }
      show('staffHome');
      showToast('↩️ ' + clienteDisplay(clientName, window['_as' + slot + 'Client']) + ' devuelta a la lista de espera');
    } catch(e) {
      alert('Error al devolver a lista. Revisá tu conexión e intentá de nuevo.');
    }
  }

  function normalizeClientKey(name) {
    return String(name || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[⭐]/g, '');
  }

  async function renderTableroLineas() {
    const cont = document.getElementById('tabLineasContenido');
    const fechaEl = document.getElementById('tabLineasFecha');
    if (!cont) return;
    try {
      const r = await apiGet('getTableroLineas');
      if (!r || !r.success) { cont.innerHTML = '<div style="text-align:center;color:var(--danger);padding:30px;font-size:13px;">No se pudo cargar el tablero.</div>'; return; }
      if (fechaEl) fechaEl.textContent = r.fecha || '';
      // por_verificar = la staff finalizó y espera que Mikaela mande a cobro.
      // Sin incluirlo, esas clientas desaparecían del tablero (servicio hecho, sin cobrar).
      const todas = [].concat(r.en_servicio||[], r.cola||[], r.por_verificar||[], r.completado||[], r.cobrado||[]);
      if (todas.length === 0) { cont.innerHTML = '<div style="text-align:center;color:var(--ink-faint);padding:30px;font-size:13px;">No hay servicios hoy todavía.</div>'; return; }
      const colorEstado = function(e){
        if (e === 'en_servicio')   return 'var(--success)';
        if (e === 'esperando')     return 'var(--warning)';
        if (e === 'por_verificar') return '#8b5cf6';
        if (e === 'completado')    return '#3b82f6';
        if (e === 'cobrado')       return 'var(--ink-faint)';
        return 'var(--line)';
      };
      const etiqueta = function(e){
        return e === 'en_servicio' ? 'En servicio' : e === 'esperando' ? 'En espera' : e === 'por_verificar' ? 'Terminado — mandar a cobro' : e === 'completado' ? 'Terminado' : e === 'cobrado' ? 'Cobrado' : e;
      };
      const rank = function(e){ return e === 'en_servicio' ? 0 : e === 'esperando' ? 1 : e === 'por_verificar' ? 2 : e === 'completado' ? 3 : 4; };
      // Agrupar por visita (clienta)
      const grupos = {}; const orden = [];
      todas.forEach(function(l){
        const k = l.visita || l.codigo || l.id;
        if (!grupos[k]) { grupos[k] = { cliente: l.cliente, codigo: l.codigo, lineas: [] }; orden.push(k); }
        grupos[k].lineas.push(l);
      });
      // Ordenar grupos por el estado "más activo" que tengan
      orden.sort(function(a,b){
        const ra = Math.min.apply(null, grupos[a].lineas.map(function(l){return rank(l.estado);}));
        const rb = Math.min.apply(null, grupos[b].lineas.map(function(l){return rank(l.estado);}));
        return ra - rb;
      });
      cont.innerHTML = orden.map(function(k){
        const g = grupos[k];
        const total = g.lineas.reduce(function(s,l){ return s + (Number(l.monto)||0); }, 0);
        const totalReg = g.lineas.reduce(function(s,l){ return s + (Number(l.montoRegular)||0); }, 0);
        const totalHtml = (totalReg && Math.abs(totalReg - total) > 0.01)
          ? '<div style="text-align:right;"><div style="font-weight:800;font-size:14px;">$'+total+'</div>'
            + '<div style="font-size:10px;color:var(--ink-faint);font-weight:600;">reg $'+(Math.round(totalReg*100)/100)+'</div></div>'
          : '<div style="font-weight:800;font-size:14px;">$'+total+'</div>';
        const filas = g.lineas.map(function(l){
          const col = colorEstado(l.estado);
          const _reg = Number(l.montoRegular)||0; const _m = Number(l.monto)||0;
          const _regChip = (_reg && Math.abs(_reg - _m) > 0.01) ? ' <span style="font-size:10px;color:var(--ink-faint);font-weight:600;">(reg $'+(Math.round(_reg*100)/100)+')</span>' : '';
          return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-left:4px solid '+col+';background:var(--bg-card);border-radius:8px;margin-top:6px;">'
            + '<div><div style="font-size:13px;font-weight:700;">'+(l.servicio||'')+'</div>'
            + '<div style="font-size:11px;color:var(--ink-soft);">'+(l.area||'')+(l.staff?' · '+l.staff:'')+'</div></div>'
            + '<div style="text-align:right;"><div style="font-size:13px;font-weight:800;">$'+_m+_regChip+'</div>'
            + '<div style="font-size:10px;font-weight:700;color:'+col+';">'+etiqueta(l.estado)+'</div></div></div>';
        }).join('');
        return '<div style="background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px;">'
          + '<div style="display:flex;justify-content:space-between;align-items:center;">'
          + '<div style="font-weight:800;font-size:15px;">'+(g.cliente||'Clienta')+' <span style="font-size:11px;color:var(--ink-faint);font-weight:600;">'+(g.codigo||'')+'</span></div>'
          + totalHtml + '</div>'
          + filas + '</div>';
      }).join('');
    } catch(e) {
      cont.innerHTML = '<div style="text-align:center;color:var(--danger);padding:30px;font-size:13px;">Error: '+(e && e.message ? e.message : e)+'</div>';
    }
  }
  window.renderTableroLineas = renderTableroLineas;


// ── Lógica principal (parte 2: módulos de negocio) ──

  // Restaura servicios NORMALES (no promo, no TM) desde el backend cuando el slot
  // quedó vacío (ej. tras refrescar la PWA). No pisa lo que ya hay en memoria, así
  // los servicios permanecen visibles hasta que la staff toque un botón de acción.
  // opts.forzarNativo — RECONCILIACION contra LINEAS. Se usa cuando una
  // propuesta de extra dejo de estar pendiente (Central aprobo o rechazo) y hay
  // que releer la atencion real aunque el slot YA tenga servicios en memoria.
  // Sin el flag el comportamiento es identico al de siempre (early-return).
  // Con el flag SOLO se admite la rama nativa: si la atencion no es LINEAS se
  // sale sin tocar nada, para no reconstruir un slot legacy desde aca.
  async function restaurarServiciosNormalesSlot(slot, opts) {
    opts = opts || {};
    try {
      const user = window.currentUser;
      if (!user) return;
      if ((slotServices[slot] || []).length > 0 && !opts.forzarNativo) {
        // Los servicios ya están: no hay que reconstruirlos. PERO los botones sí
        // hay que evaluarlos. En el camino de RECARGA nadie más llama a
        // updateFinishButtons, así que el contenedor se quedaba con su contenido
        // estático de index.html ("Finalizar servicio") y el modal nativo no
        // aparecía nunca — aunque el guard fuera true y el backend reportara
        // pendientes. Es idempotente: para legacy repinta la misma rama que
        // habría pintado igual.
        try { updateFinishButtons(slot); } catch (eUFB) {}
        return;
      }
      const idEspera = slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');
      if (idEspera.startsWith('TM-')) return; // TM se restaura por otra ruta
      const clientName = document.getElementById('as' + slot + 'Name')?.textContent?.replace(' ⭐', '') || '';
      const clientKey = normalizeClientKey(clientName);
      // FIN-STAFF-IDS · T2b · activePromos gobierna la REPRESENTACIÓN de la promo,
      // no la identidad operativa. En reconciliación nativa forzada no corta aquí:
      // se decide abajo, cuando ya se sabe si LINEAS trae serviciosDetalle.
      const _apRest = !!activePromos[clientKey];
      if (_apRest && !opts.forzarNativo) return; // promo se restaura por otra ruta
      const res = await apiGet('getAtenciones', { chica: user.name });
      if (!res.success || !res.atenciones || !res.atenciones.length) return;
      // Localizar la atención de este slot (por idEspera, por código, o por orden)
      let a = null;
      if (idEspera) a = res.atenciones.find(x => (x.idEspera || '') === idEspera);
      if (!a) {
        const code = slot === 1 ? window._as1Client : window._as2Client;
        if (code) a = res.atenciones.find(x => x.codigo === code);
      }
      if (!a) a = res.atenciones[slot === 1 ? 0 : 1];
      var _fcRest = String(a.fuenteReal || '').toUpperCase();
      // Reconciliacion forzada: solo camino nativo. Legacy queda intacto.
      if (opts.forzarNativo && _fcRest !== 'LINEAS') return;
      // VERDE-MIPANEL · entrando desde Mi panel (recarga, reabrir la app, volver)
      // loadStaffHome no sella la identidad nativa del slot y las salidas de abajo
      // (promo de un componente, una sola línea) tampoco. Se sella AQUÍ, con la
      // atención que LINEAS confirma para EXACTAMENTE este ticket (idEspera
      // idéntico; nunca por código u orden). Reemplaza además una atención
      // rancia de otro ticket de la misma sesión.
      if (opts.forzarNativo && idEspera && String(a.idEspera || '') === String(idEspera)) {
        window['_as' + slot + 'Aten'] = a;
        window['_as' + slot + 'EsNativo'] = true;
      }
      // Con promo activa SOLO se reconstruye desde LINEAS con serviciosDetalle
      // (identidad real por línea). Cualquier otro caso conserva la salida previa;
      // activePromos no se modifica y sigue controlando el render.
      if (_apRest && !(_fcRest === 'LINEAS' && Array.isArray(a.serviciosDetalle) && a.serviciosDetalle.length)) return;
      if (_fcRest === 'LINEAS' && Array.isArray(a.serviciosDetalle) && a.serviciosDetalle.length) {
        var _yoRest = String(user.name || '').trim().toLowerCase();
        var _miasRest = a.serviciosDetalle.filter(function (sd) {
          return String(sd.staff || '').trim().toLowerCase() === _yoRest
              && String(sd.estado || '') !== 'anulado';
        });
        if (!_miasRest.length) return;
        slotServices[slot] = _miasRest.map(function (sd) {
          var _lid = String(sd.id || sd.lineaId || '');
          var _est = String(sd.estado || '');
          var _it  = { name: sd.servicio || sd.nombre || sd.name || '',
                       price: Number(sd.monto || sd.precio || sd.price || 0),
                       area: sd.area || a.area || '',
                       lineaId: _lid,
                       estado: _est };
          // Una propuesta de extra sigue PENDIENTE aunque el slot se reconstruya.
          // Sin estos dos campos la pantalla quedaba huérfana: el chip se pinta
          // con status==='pendiente' (:4801), el poll arranca con ese mismo
          // criterio (main-2:1001 y :1153) y la reconciliación exige ADEMAS
          // authId. Al reconstruir sin ellos, nada volvía a sincronizar y la
          // aprobación de Central no se reflejaba nunca.
          // En el camino nativo el authId ES el lineaId: así lo devuelve
          // solicitarExtraStaffNativo y así lo consume getAutorizaciones. No se
          // inventa identidad, se reusa la que ya existe.
          if (_est === 'propuesta' && _lid) { _it.status = 'pendiente'; _it.authId = _lid; }
          return _it;
        });
        window['_as' + slot + 'Aten'] = a;
        window['_as' + slot + 'EsNativo'] = true;
        window['_as' + slot + 'IdEspera'] = String(a.idEspera || idEspera || '');
        renderServicesForSlot(slot);
        var _totRest = slotServices[slot].reduce(function (x, v) { return x + Number(v.price || 0); }, 0);
        var _tR = document.getElementById('as' + slot + 'Total');    if (_tR) _tR.textContent = '$' + _totRest;
        var _cR = document.getElementById('as' + slot + 'SvcCount'); if (_cR) _cR.textContent = String(slotServices[slot].length);
        updateFinishButtons(slot);
        return;
      }
      if (!a || a.promoNombre) return; // promo → otra ruta
      if (a.serviciosDetalle && a.serviciosDetalle.length > 0) {
        slotServices[slot] = a.serviciosDetalle.map(sd => ({
          name: sd.servicio || sd.nombre || sd.name || '',
          price: Number(sd.monto || sd.precio || sd.price || 0),
          area: sd.area || a.area || '',
          lineaId: String(sd.lineaId || sd.id || '') // ID-RECONSTRUCCION 10/10/2026
        }));
      } else if (a.servicio && a.servicio !== '—') {
        let nom = a.servicio;
        if (String(nom).trim().startsWith('{')) { try { const p = JSON.parse(nom); nom = p.nombre || p.name || nom; } catch (e) {} }
        slotServices[slot] = [{ name: nom, price: Number(a.total || 0), area: a.area || '', lineaId: String(a.lineaId || '') }]; // ID-RECONSTRUCCION 10/10/2026
        // VERDE-MIPANEL · identidad explícita LINEAS de la única línea (getAtenciones la entrega en a.lineaId).
        if (_fcRest === 'LINEAS' && String(a.lineaId || '').trim()) slotServices[slot][0].lineaId = String(a.lineaId).trim();
      } else { return; }
      renderServicesForSlot(slot);
      const total = (slotServices[slot] || []).reduce((s, v) => s + Number(v.price || 0), 0);
      const t = document.getElementById('as' + slot + 'Total'); if (t) t.textContent = '$' + total;
      const c = document.getElementById('as' + slot + 'SvcCount'); if (c) c.textContent = String((slotServices[slot] || []).length);
      updateFinishButtons(slot);
    } catch (e) { console.error('restaurarServiciosNormalesSlot error:', e); }
  }

  // Inicializar pestañas una sola vez por sesión
  let _pestanasInicializadas = false;
  async function inicializarPestanasUnaVez() {
    if (_pestanasInicializadas) return;
    _pestanasInicializadas = true;
    try { await apiGet('inicializarPestanas'); } catch(e) {}
  }

  async function doLogin() {
    const u = document.getElementById('loginUser').value.trim().toLowerCase();
    const p = document.getElementById('loginPass').value.trim();
    if (!u || !p) { alert('Ingresá usuario y contraseña'); return; }
    
    // Mostrar loading
    const btn = document.querySelector('.login-wrap .btn-primary');
    const oldText = btn.textContent;
    btn.textContent = 'Conectando...';
    btn.disabled = true;

    // Intentar login local primero (fallback), luego API
    let user = null;
    const localUser = USERS[u] || USERS[p];
    
    try {
      const result = await apiPost('login', { user: u, pass: p }, { timeoutMs: 30000, retries: 3 });
      if (result.success) {
        const r = result.user;
        const areaMap = {
          'Cejas + Depilación': 'cejas',
          'Cejas+Depilación': 'cejas',
          'Cejas + Depilacion': 'cejas',
          'Cejas': 'cejas',
          'cejas': 'cejas',
          'Depilación': 'cejas',
          'Pestañas': 'pestanas',
          'Pestanas': 'pestanas',
          'pestanas': 'pestanas',
          'Facial': 'facial',
          'facial': 'facial',
          'Todas': 'todas',
          'todas': 'todas'
        };
        const rolNorm = String(r.rol || '').trim().toLowerCase();
        const screenMap = { 'owner':'ownerHome','dueño':'ownerHome','dueno':'ownerHome','admin':'mikaelaHome','staff':'staffHome' };
        console.log('[doLogin] API ok — rol:', rolNorm, '| nombre:', r.nombre);
        user = {
          name: r.nombre,
          // userId de login (col B de Usuarios). Se usa SOLO para decidir qué
          // botones mostrar; la autorización real la hace el backend contra el
          // token firmado. El nombre puede cambiar, el userId no.
          userId: r.userId || '',
          role: rolNorm,
          area: areaMap[r.area] || r.area || '',
          maxClients: r.maxClients || 1,
          active: r.estado !== 'Bloqueado',
          screen: screenMap[rolNorm] || 'staffHome',
          session: r.session || null
        };
      } else if (result.blocked) {
        btn.textContent = oldText; btn.disabled = false;
        show('blocked'); return;
      } else if (result.descanso) {
        btn.textContent = oldText; btn.disabled = false;
        alert(result.message || 'Estás en tu tiempo de descanso, disfrútalo en familia 💛');
        return;
      } else {
        console.warn('[doLogin] API sin success — result:', JSON.stringify(result).substring(0, 200));
        if (localUser && (localUser.pass === p || localUser.pass === u)) {
          console.log('[doLogin] Usando fallback local para:', u);
          user = localUser;
        }
      }
    } catch (err) {
      console.warn('[doLogin] Excepción en API:', err.message);
      if (localUser && (localUser.pass === p || localUser.pass === u)) {
        console.log('[doLogin] Usando fallback local (catch) para:', u);
        user = localUser;
      }
    }

    btn.textContent = oldText; btn.disabled = false;

    if (!user) { alert('Usuario o contraseña incorrectos.'); return; }
    if (!user.active) { show('blocked'); return; }

    const roleLabelEl = document.getElementById('roleLabel');
    if (roleLabelEl) roleLabelEl.textContent = 'Salir · ' + user.name;
    window.currentUser = user;
    window._session = (user && user.session) || null;
    if (window._session) { initPromoSelects(); inicializarPestanasUnaVez(); } // catálogo/selects + setup pestañas, ya con sesión
    document.body.classList.toggle('rol-staff', !!user && user.role === 'staff');
    startHeartbeat(true);
    // Persistir sesión para que sobreviva cierre de app
    try { localStorage.setItem('nexserv_session', JSON.stringify(user)); } catch(e) {}
    // Registrar token de notificaciones de forma confiable tras cada login
    if (typeof suscribirPushActual === 'function') {
      window._pushSuscrito = false;
      setTimeout(suscribirPushActual, 1500);
    }

    if (user.role === 'staff') {
      document.getElementById('staffName').textContent = user.name;
      document.getElementById('staffAvatar').textContent = user.name[0];
      document.getElementById('waitListAvatar').textContent = user.name[0];
      
      // Resetear activeService
      window._as1Client = null;
      document.getElementById('retiroToggle1').style.display = 'none';
      document.getElementById('pestFichaQuick1').style.display = 'none';
      document.getElementById('pestFichaQuick1').innerHTML = '';
      
      const areaLabel = user.area === 'cejas' ? 'Cejas · Depilación · Lifting/Retiros' :
                        user.area === 'pestanas' ? 'Pestañas' :
                        user.area === 'facial' ? 'Facial' : '';
      document.getElementById('waitListRole').textContent = areaLabel;
      const allowed = AREA_FILTER[user.area] || [];
      // INC-COLA-STAFF-02 · el cálculo manual de pertenencia se eliminó de acá:
      // era una CUARTA interpretación (asignadaA || tomadaPor) independiente del
      // clasificador único, y además leía WAITLIST, que en este archivo es
      // `const WAITLIST = []` — nunca fue la cola real. El login solo inicializa
      // los contadores; loadStaffHome()/refreshStaffQueue() los reemplazan con
      // datos reales usando exclusivamente _staffQueueMias(). Sin requests acá.
      const myCount = 0;
      document.getElementById('navBadge').textContent = myCount;
      document.getElementById('navBadge2').textContent = myCount;
      document.getElementById('pendingStat').querySelector('.value').textContent = myCount;
      
      // Doble atención: solo cejas
      const dualEl = document.getElementById('dualCapacity');
      if (user.maxClients === 2) {
        dualEl.style.display = 'block';
        activeClients[user.name] = [];
        updateCapacityUI(user.name);
      } else {
        dualEl.style.display = 'none';
      }

      // Cargar atenciones activas desde el Sheet
      try {
        const atenResult = await apiGet('getAtenciones', { chica: user.name });
        if (atenResult.success && atenResult.atenciones && atenResult.atenciones.length > 0) {
          const aten = atenResult.atenciones;
          
          // Primera atención activa
          const a1 = aten[0];
          window._as1Client = a1.codigo;
          window._as1IdEspera = a1.idEspera || ''; // ID del ticket LE-XXXX
          // R.5 · la atención completa se conserva por slot: el bloque de
          // decisión post-parte necesita fuente y serviciosDetalle (con
          // linea_id). Antes solo se guardaba idEspera y esa info se perdía.
          window._as1Aten = a1;
          // MONÓTONO · una vez resuelto como nativo no se degrada: una
          // relectura con fuenteReal='DESCONOCIDA' no invierte el criterio.
          window._as1EsNativo = (window._as1EsNativo === true) || _fuenteEsNativa(a1);
          const initials1 = (a1.nombre || '').split(' ').map(n=>n[0]).join('').slice(0,2);
          const _as1av = document.getElementById('as1Avatar');
          if (_as1av) { _as1av.textContent = initials1; _as1av.className = 'client-avatar' + (a1.esTop ? ' is-top' : ''); }
          pintarNombre('as1Name', a1.nombre, a1.codigo, a1.esTop);
          const _as1cd = document.getElementById('as1Code');
          if (_as1cd) _as1cd.textContent = a1.codigo + (a1.horaLlegada ? ' · Llegó ' + a1.horaLlegada : '');
          const _obs1 = document.getElementById('obs1Display');
          if (_obs1) _obs1.textContent = _obsDeArea(a1) || 'Sin observaciones';
          _setNotaRecepcion(1, a1.observaciones);

          // Restaurar servicios de la 1ª clienta desde el ticket
          var _nativo1 = _fuenteEsNativa(a1) && Array.isArray(a1.serviciosDetalle) && a1.serviciosDetalle.length > 0;
          if (_nativo1) {
            window._as1Aten = a1;
            window._as1EsNativo = true;
            var _yo1 = String((window.currentUser && window.currentUser.name) || '').toLowerCase();
            var _mias1 = a1.serviciosDetalle.filter(function (sd) {
              return String(sd.staff || '').trim().toLowerCase() === _yo1
                  && String(sd.estado || '') !== 'anulado';
            });
            if (_mias1.length) {
              slotServices[1] = _mias1.map(function (sd) {
                return { name: sd.servicio || sd.name,
                         price: Number(sd.monto || sd.price || 0),
                         area: sd.area || a1.area || '', lineaId: String(sd.id || sd.lineaId || ''),
                         estado: String(sd.estado || '') };
              });
            }
            try { renderServicesForSlot(1); } catch (e1n) {}
            var _t1n = (slotServices[1] || []).reduce(function (s2, v) { return s2 + Number(v.price || 0); }, 0);
            var _as1tn = document.getElementById('as1Total'); if (_as1tn) _as1tn.textContent = '$' + _t1n;
            var _as1scn = document.getElementById('as1SvcCount'); if (_as1scn) _as1scn.textContent = String((slotServices[1] || []).length);
          } else if (!String(a1.idEspera||'').startsWith('TM-')) {
            if (a1.promoNombre && a1.promoNombre.trim() !== '') {
              // Es una promo → cargar el nombre de la promo en slotServices para que el modal lo muestre
              // Buscar precio: total del ticket → precioRegular → PROMOS cargados
              var _precioPromo1 = Number(a1.total || 0) || Number(a1.precioRegular || 0);
              // Si aún es 0, buscar en PROMOS cargados por nombre
              if (!_precioPromo1 && typeof PROMOS !== 'undefined' && PROMOS) {
                var _promoMatch = PROMOS.find(function(p){ return p.name === a1.promoNombre || p.promo === a1.promoNombre; });
                if (_promoMatch) _precioPromo1 = Number(_promoMatch.precio || _promoMatch.price || _promoMatch.precioPromo || 0);
              }
              slotServices[1] = [{ name: a1.promoNombre, price: _precioPromo1, area: a1.area || '', status: 'aprobado', isPromo: true, lineaId: String(a1.lineaId || '') }]; // ID-RECONSTRUCCION 10/10/2026
              // También registrar en _availablePromo para el flujo de cobro
              if (!window._availablePromo) {
                window._availablePromo = { name: a1.promoNombre, price: _precioPromo1, regular: Number(a1.precioRegular || a1.total || 0) };
              }
            } else if (a1.serviciosDetalle && a1.serviciosDetalle.length > 0) {
              slotServices[1] = a1.serviciosDetalle.map(function(sd){ return { name: sd.servicio || sd.nombre || sd.name, price: Number(sd.monto || sd.precio || sd.price || 0), area: sd.area || a1.area || '', lineaId: String(sd.lineaId || sd.id || '') }; }); // ID-RECONSTRUCCION 10/10/2026
            } else if (a1.servicio && a1.servicio !== '—') {
              let _n1 = a1.servicio;
              if (String(_n1).trim().startsWith('{')) { try { const _p1 = JSON.parse(_n1); _n1 = _p1.nombre || _p1.name || _n1; } catch(e){} }
              slotServices[1] = [{ name: _n1, price: Number(a1.total || 0), area: a1.area || '' }];
            }
            try { renderServicesForSlot(1); } catch(e1) {}
            const _t1 = (slotServices[1]||[]).reduce(function(s,v){ return s + Number(v.price||0); }, 0);
            const _as1t = document.getElementById('as1Total'); if (_as1t) _as1t.textContent = '$' + _t1;
            const _as1sc = document.getElementById('as1SvcCount'); if (_as1sc) _as1sc.textContent = String((slotServices[1]||[]).length);
          }
          
          // Doble atención: registrar en activeClients
          if (user.maxClients === 2) {
            activeClients[user.name] = [{ name: a1.nombre, code: a1.codigo, service: a1.servicio }];
            if (aten.length > 1) {
              const a2 = aten[1];
              window._as2Client = a2.codigo;
              window._as2IdEspera = a2.idEspera || ''; // ID del ticket de la 2ª clienta
          // R.5 · la atención completa se conserva por slot: el bloque de
          // decisión post-parte necesita fuente y serviciosDetalle (con
          // linea_id). Antes solo se guardaba idEspera y esa info se perdía.
          window._as2Aten = a2;
          // MONÓTONO · una vez resuelto como nativo no se degrada: una
          // relectura con fuenteReal='DESCONOCIDA' no invierte el criterio.
          window._as2EsNativo = (window._as2EsNativo === true) || _fuenteEsNativa(a2);
              activeClients[user.name].push({ name: a2.nombre, code: a2.codigo, service: a2.servicio });
              const initials2 = a2.nombre.split(' ').map(n=>n[0]).join('').slice(0,2);
              const _as2av = document.getElementById('as2Avatar'); if (_as2av) _as2av.textContent = initials2;
              pintarNombre('as2Name', a2.nombre, a2.codigo, a2.esTop);
              const _as2cd = document.getElementById('as2Code'); if (_as2cd) _as2cd.textContent = a2.codigo + (a2.horaLlegada ? ' · Llegó ' + a2.horaLlegada : '');
              // Cargar servicios de la 2ª clienta si vienen del ticket
              var _nativo2 = _fuenteEsNativa(a2) && Array.isArray(a2.serviciosDetalle) && a2.serviciosDetalle.length > 0;
              if (_nativo2) {
                window._as2Aten = a2;
                window._as2EsNativo = true;
                var _yo2 = String((window.currentUser && window.currentUser.name) || '').toLowerCase();
                var _mias2 = a2.serviciosDetalle.filter(function (sd) {
                  return String(sd.staff || '').trim().toLowerCase() === _yo2
                      && String(sd.estado || '') !== 'anulado';
                });
                if (_mias2.length) {
                  slotServices[2] = _mias2.map(function (sd) {
                    return { name: sd.servicio || sd.name,
                             price: Number(sd.monto || sd.price || 0),
                             area: sd.area || a2.area || '', lineaId: String(sd.id || sd.lineaId || ''),
                             estado: String(sd.estado || '') };
                  });
                }
              } else if (a2.promoNombre && a2.promoNombre.trim() !== '') {
                slotServices[2] = [{ name: a2.promoNombre, price: Number(a2.total || 0), area: a2.area || '', status: 'aprobado', isPromo: true, lineaId: String(a2.lineaId || '') }]; // ID-RECONSTRUCCION 10/10/2026
              } else if (a2.serviciosDetalle && a2.serviciosDetalle.length > 0) {
                slotServices[2] = a2.serviciosDetalle.map(function(sd){ return { name: sd.servicio || sd.name, price: Number(sd.monto || sd.price || 0), area: sd.area || '', lineaId: String(sd.lineaId || sd.id || '') }; }); // ID-RECONSTRUCCION 10/10/2026
              } else if (a2.servicio && a2.servicio !== '—') {
                slotServices[2] = [{ name: a2.servicio, price: Number(a2.total || 0), area: a2.area || '' }];
              }
              try { renderServicesForSlot(2); } catch(e2) {}
              const _t2 = (slotServices[2]||[]).reduce(function(s,v){ return s + Number(v.price||0); }, 0);
              const _as2t = document.getElementById('as2Total'); if (_as2t) _as2t.textContent = '$' + _t2;
              const _as2sc = document.getElementById('as2SvcCount'); if (_as2sc) _as2sc.textContent = String((slotServices[2]||[]).length);
            } else {
              // No hay 2ª clienta → limpiar slot 2 para no arrastrar datos de una sesión anterior
              window._as2Client = '';
              window._as2IdEspera = '';
              slotServices[2] = [];
              const _as2nm = document.getElementById('as2Name'); if (_as2nm) _as2nm.textContent = '';
              const _as2cd2 = document.getElementById('as2Code'); if (_as2cd2) _as2cd2.textContent = '';
              const _as2sl = document.getElementById('as2ServicesList'); if (_as2sl) _as2sl.innerHTML = '';
              const _as2t2 = document.getElementById('as2Total'); if (_as2t2) _as2t2.textContent = '$0';
              const _as2sc2 = document.getElementById('as2SvcCount'); if (_as2sc2) _as2sc2.textContent = '0';
            }
            updateCapacityUI(user.name);
          }
          
          // Pestañas: cargar ficha rápida desde el sheet
          if (user.area === 'pestanas') {
            const _pk3 = a1.codigo.toLowerCase().replace(/-/g, '');
            apiGet('getFichaPestanas', { codigo: a1.codigo }).then(pr3 => {
              if (pr3.success && pr3.fichas && pr3.fichas.length > 0) {
                if (!CLIENT_PROFILES[_pk3]) CLIENT_PROFILES[_pk3] = { name: a1.nombre, code: a1.codigo, pestanas: { fichas: [], history: [] } };
                if (!CLIENT_PROFILES[_pk3].pestanas) CLIENT_PROFILES[_pk3].pestanas = { fichas: [], history: [] };
                CLIENT_PROFILES[_pk3].pestanas.fichas = pr3.fichas;
                CLIENT_PROFILES[_pk3].pestanas.ultimaVisita = pr3.ultimaVisita;
              }
              loadPestFichaQuick(_pk3, 1);
            }).catch(() => loadPestFichaQuick(_pk3, 1));
          }
        }
      } catch (err) {
        console.error('Error cargando atenciones:', err);
      }
    }
    
    ensureCatalogoLoaded(); // Pre-cargar catalogo en background
    // No restaurar asistenciaPanel automáticamente
    var _ss2 = user.screen;
    if (_ss2 === 'asistenciaPanel') {
      var _r2 = String(user.role || user.rol || '').toLowerCase();
      _ss2 = _r2 === 'owner' ? 'ownerHome' : (_r2 === 'admin' ? 'mikaelaHome' : 'staffHome');
    }
    if (_ss2 === 'staffAsistencia') { _ss2 = 'staffHome'; }
    show(_ss2);
  }

  // Modo de descanso: bloquea staff si está en descanso individual O si el descanso GLOBAL está activo.
  // El Owner es el "llavero": nunca se bloquea; solo refresca el estado de su botón.
  async function verificarDescansoActivo() {
    const u = window.currentUser;
    if (!u) return;
    let r;
    // CACHÉ 60s (OPCIÓN A · latencia): getDescanso tardaba ~4.5s y corría en
    // CADA ciclo de refresco. El estado de descanso cambia rarísimo (cuando
    // alguien activa/desactiva el modo). Se reusa la última respuesta si tiene
    // menos de 60s; las acciones que cambian el descanso invalidan el caché
    // poniendo window._descansoCacheTs = 0 (ver setDescansoStaff / toggle).
    // Mismo patrón que ensurePromosLoaded, ya probado en el proyecto.
    const _ahora = Date.now();
    if (window._descansoCache && window._descansoCacheTs &&
        (_ahora - window._descansoCacheTs) < 60000) {
      r = window._descansoCache;
    } else {
      try { r = await apiGet('getDescanso'); } catch(e) { return; }
      if (r && r.success) { window._descansoCache = r; window._descansoCacheTs = _ahora; }
    }
    if (!r || !r.success) return;
    window._descansoGlobalOn = (r.global === true);

    if (u.role === 'owner') {
      refreshDescansoGlobalBtn();
      return;
    }
    // No-owner: bloquear si hay descanso global o descanso individual de esta staff
    const bloqueada = window._descansoGlobalOn || (r.config && r.config[u.name] === true);
    if (bloqueada) {
      // Anti-falsos-positivos: exigir 2 lecturas consecutivas de "bloqueada" antes de
      // expulsar. Evita que una lectura desfasada (justo después de que el Owner quita el
      // bloqueo) saque a la staff recién logueada y la obligue a reintentar varias veces.
      // El login del backend igual aplica el descanso, así que esto no permite saltarlo.
      window._descansoBlockStreak = (window._descansoBlockStreak || 0) + 1;
      if (window._descansoBlockStreak < 2) return;
      try { localStorage.removeItem('nexserv_session'); } catch(e) {}
      pingSesion('logout');
      stopHeartbeat();
      window.currentUser = null;
      document.body.classList.remove('rol-staff');
      closeUserMenu();
      show('login');
      if (!window._descansoAvisado) {
        window._descansoAvisado = true;
        alert(window._descansoGlobalOn
          ? 'El salón está en modo descanso. La app se reactiva cuando la dueña la desbloquee 💛'
          : 'Estás en tu tiempo de descanso, disfrútalo en familia 💛');
      }
    } else {
      window._descansoBlockStreak = 0;
      window._descansoAvisado = false;
    }
  }
  window.verificarDescansoActivo = verificarDescansoActivo;

  function refreshDescansoGlobalBtn() {
    const b = document.getElementById('descansoGlobalBtn');
    if (!b) return;
    if (window._descansoGlobalOn) {
      b.innerHTML = '☀️ Quitar descanso — desbloquear equipo';
      b.style.background = '#2d9d5a';
    } else {
      b.innerHTML = '🌙 Poner a TODO el equipo en descanso';
      b.style.background = '#2a1f4d';
    }
  }
  window.refreshDescansoGlobalBtn = refreshDescansoGlobalBtn;

  async function toggleDescansoGlobal() {
    const activar = !window._descansoGlobalOn;
    const u = window.currentUser;
    if (activar && !confirm('¿Poner a TODO el equipo en descanso?\n\nNadie podrá abrir ni usar la app hasta que vos la desbloquees.')) return;
    if (!activar && !confirm('¿Desbloquear y quitar el modo descanso del equipo?')) return;
    try {
      const r = await apiPost('setDescansoGlobal', { activar: activar, por: (u && u.name) || '' });
      window._descansoCacheTs = 0;  // invalidar caché: el cambio debe verse ya
      if (r && r.success) {
        window._descansoGlobalOn = (r.global === true);
        refreshDescansoGlobalBtn();
        if (typeof showToast === 'function') showToast(window._descansoGlobalOn ? '🌙 Equipo en descanso — app bloqueada' : '☀️ Equipo desbloqueado');
      } else {
        alert((r && (r.message || r.error)) || 'No se pudo cambiar el modo descanso');
      }
    } catch(e) { alert('Error: ' + e.message); }
  }
  window.toggleDescansoGlobal = toggleDescansoGlobal;


  function logout() {
    document.getElementById('loginUser').value = '';
    document.getElementById('loginPass').value = '';
    pingSesion('logout');
    stopHeartbeat();
    window.currentUser = null;
    document.body.classList.remove('rol-staff');
    // Limpiar sesión persistida
    try { localStorage.removeItem('nexserv_session'); } catch(e) {}
    commVisible = false;
    closeUserMenu();
    show('login');
  }

  // ── ACCESO A VERIFICACIÓN DE PAGOS ────────────────────────────────────
  // Owner, o Rosa por su userId estable. NUNCA por nombre ni por área: el
  // nombre visible puede cambiar y hay otras staff.
  // userId de LOGIN (hoja Usuarios col B), igual que el `u` del token firmado.
  // NO es el id de la col A (U009): handleLogin usa row[1].
  const PV_STAFF_VERIFICADORES = ['ro2026'];   // Rosa · staff
  function puedeVerificarPagos(user) {
    if (!user) return false;
    const rol = String(user.role || '').trim().toLowerCase();
    if (rol === 'owner' || rol === 'dueño' || rol === 'dueno') return true;
    const uid = String(user.userId || '').trim();
    return rol === 'staff' && PV_STAFF_VERIFICADORES.indexOf(uid) !== -1;
  }
  window.puedeVerificarPagos = puedeVerificarPagos;

  // Retorno contextual desde Verificación de pagos: el Owner vuelve a su
  // resumen; cualquier otro autorizado (Rosa, staff) vuelve a staffHome.
  // Rosa nunca debe caer en ownerHome.
  function volverDesdeVerificacion() {
    const u = window.currentUser;
    const rol = String((u && u.role) || '').trim().toLowerCase();
    const destino = (rol === 'owner' || rol === 'dueño' || rol === 'dueno') ? 'ownerHome' : 'staffHome';
    show(destino);
  }
  window.volverDesdeVerificacion = volverDesdeVerificacion;

  // Retorno contextual desde Recordatorios: cada rol vuelve a SU panel.
  // El Owner no debe caer en el panel de Mikaela. Staff no llega a esta
  // pantalla (el guard de router.js la desvía y recGuardCentral_ la rechaza
  // en backend), pero el fallback a staffHome cubre cualquier navegación
  // cruzada o sesión vieja.
  // Sólo LEE window.currentUser.role: no modifica sesión, token ni usuario.
  function volverDesdeRecordatorios() {
    const u = window.currentUser;
    const rol = String((u && u.role) || '').trim().toLowerCase();
    if (rol === 'owner' || rol === 'dueño' || rol === 'dueno') { show('ownerHome'); return; }
    if (rol === 'admin') { show('mikaelaHome'); return; }
    show('staffHome');
  }
  window.volverDesdeRecordatorios = volverDesdeRecordatorios;

  function openUserMenu(avatarEl) {
    const user = window.currentUser;
    document.getElementById('userMenuName').textContent = user ? user.name : '';
    const segBtn = document.getElementById('menuSeguridadBtn');
    if (segBtn) segBtn.style.display = (user && user.role === 'owner') ? 'flex' : 'none';
    // Verificación de pagos: Owner + Rosa (ro2026). Ocultar el botón es UX; la
    // protección real es pvVerificadorGuard_ en el backend, que valida el
    // userId FIRMADO. Ninguna otra staff lo ve ni obtiene datos si fuerza la
    // pantalla. Esto NO le da a Rosa ningún otro privilegio de Owner.
    const pagosVerifBtn = document.getElementById('menuPagosVerificacionBtn');
    if (pagosVerifBtn) pagosVerifBtn.style.display =
      (puedeVerificarPagos(user) && user && user.role === 'owner') ? 'flex' : 'none';
    // Mismo módulo, entrada desde el menú de staff (Rosa). Se muestra solo a
    // staff autorizada, así el Owner no ve el botón duplicado.
    const pagosVerifStaffBtn = document.getElementById('menuPagosVerifStaffBtn');
    if (pagosVerifStaffBtn) pagosVerifStaffBtn.style.display =
      (puedeVerificarPagos(user) && user && user.role !== 'owner') ? 'flex' : 'none';
    const cajaBtn = document.getElementById('menuCajaBtn');
    if (cajaBtn) cajaBtn.style.display = (user && user.role === 'owner') ? 'flex' : 'none';
    const cierreMesBtn = document.getElementById('menuCierreMesBtn');
    if (cierreMesBtn) cierreMesBtn.style.display = (user && user.role === 'owner') ? 'flex' : 'none';
    const controlUtilidadBtn = document.getElementById('menuControlUtilidadBtn');
    if (controlUtilidadBtn) controlUtilidadBtn.style.display = (user && user.role === 'owner') ? 'flex' : 'none';
    const informeServBtn = document.getElementById('menuInformeServiciosBtn');
    if (informeServBtn) informeServBtn.style.display = (user && user.role === 'owner') ? 'flex' : 'none';
    const pushBtn = document.getElementById('menuPushTestBtn');
    if (pushBtn) pushBtn.style.display = (user && user.role === 'owner') ? 'flex' : 'none';
    const histBtn = document.getElementById('menuHistorialBtn');
    if (histBtn) histBtn.style.display = (user && (user.role === 'owner' || user.role === 'admin')) ? 'flex' : 'none';
    // Recordatorios: Mikaela (admin) + Owner. Mismo patrón que Historial.
    // Ocultar el botón es UX; la autoridad real es recGuardCentral_ en el
    // backend, que exige sesión FIRMADA y rechaza a cualquier staff aunque
    // fuerce la pantalla.
    const recordatoriosBtn = document.getElementById('menuRecordatoriosBtn');
    if (recordatoriosBtn) recordatoriosBtn.style.display = (user && (user.role === 'owner' || user.role === 'admin')) ? 'flex' : 'none';
    const solBtn = document.getElementById('menuSolucionesBtn');
    if (solBtn) solBtn.style.display = (user && (user.role === 'owner' || user.role === 'admin')) ? 'flex' : 'none';
    const asisBtn = document.getElementById('menuAsistenciaBtn');
    if (asisBtn) asisBtn.style.display = (user && (user.role === 'owner' || user.role === 'admin')) ? 'flex' : 'none';
    const asisStaffBtn = document.getElementById('menuAsistenciaStaffBtn');
    if (asisStaffBtn) asisStaffBtn.style.display = (user && user.role === 'staff') ? 'flex' : 'none';
    const comisionesBtn = document.getElementById('menuComisionesBtn');
    if (comisionesBtn) comisionesBtn.style.display = (user && user.role === 'staff') ? 'flex' : 'none';
    const siraAdminBtn = document.getElementById('menuSiraAdminBtn');
    if (siraAdminBtn) siraAdminBtn.style.display = (user && user.role === 'admin') ? 'flex' : 'none';
    document.getElementById('userMenu').classList.add('active');
    document.getElementById('userMenuOverlay').classList.add('active');
  }

  function closeUserMenu() {
    document.getElementById('userMenu').classList.remove('active');
    document.getElementById('userMenuOverlay').classList.remove('active');
  }

  // ═══════════════ PANEL DE SOLUCIONES (Capa 1) ═══════════════
  window._solTickets = {};
  function _solIcon(name, size){
    size = size || 16;
    const P = {
      wrench:  'M21.71 18.29 13.4 9.98a5.5 5.5 0 0 0-7.04-7.05l3.2 3.2a1.5 1.5 0 0 1-2.12 2.12l-3.2-3.2A5.5 5.5 0 0 0 11.3 12l8.3 8.3a1 1 0 0 0 1.42 0l.69-.69a1 1 0 0 0 0-1.32Z',
      search:  'M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14Z',
      book:    'M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Zm0 18H6V4h2v8l2.5-1.5L13 12V4h5v16Z',
      list:    'M9 2a1 1 0 0 0-1 1H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2a1 1 0 0 0-1-1H9Zm0 2h6v2H9V4Zm-2 6h10v2H7v-2Zm0 4h10v2H7v-2Zm0 4h7v2H7v-2Z',
      clock:   'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 5v5.6l4 2.3-.8 1.3L11 13V7Z',
      scissors:'M9.64 7.64a3 3 0 1 0-1.06 1.06L11 11l-2.42 2.3a3 3 0 1 0 1.06 1.06L12 12l6 6h3v-1L9.64 7.64Zm-3.64 1.36a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm12-10 3-2h-3l-5 5 1 1Z',
      cash:    'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Zm10 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
      person:  'M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5Z',
      undo:    'M9 14 4 9l5-5v3h6a5 5 0 0 1 0 10h-3v-2h3a3 3 0 0 0 0-6H9v3Z',
      exit:    'M14 3a2 2 0 0 1 2 2v2h-2V5H6v14h8v-2h2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8Zm3 6 4 3-4 3v-2h-6v-2h6V9Z',
      refresh: 'M12 4V1L8 5l4 4V6a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8Z',
      chat:    'M4 4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3v3l4-3h7a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4Zm8 3a2.5 2.5 0 0 1 1 4.79V12a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1 .5.5 0 1 0-.5-.5 1 1 0 0 1-2 0A2.5 2.5 0 0 1 12 7Zm0 7a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z',
      trash:   'M6 7h12l-1 14H7L6 7Zm3-3h6l1 2h4v2H2V6h4l1-2Z'
    };
    const d = P[name] || '';
    return '<svg class="nx-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="currentColor" style="vertical-align:middle;flex-shrink:0;"><path d="' + d + '"/></svg>';
  }
  function _solVolver(){
    const u = window.currentUser;
    return (u && u.role === 'owner') ? 'ownerHome' : 'mikaelaHome';
  }
  function _solEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function _solTipo(f){
    f = String(f||'');
    return LineaService.etiquetaFuente({ fuente: f, idEspera: '' });
    if (f === 'ListaEspera') return 'Lista de espera (LE)';
    return f || '—';
  }
  function openSoluciones(){
    show('solucionesPanel');
    const u = window.currentUser;
    const histTab = document.getElementById('solTabHistorial');
    if (histTab) histTab.style.display = (u && u.role === 'owner') ? 'block' : 'none';
    solTab('inspector');
    solCerrarDetalle();
    loadSolucionesTickets();
  }
  function solTab(which){
    const inspBtn = document.getElementById('solTabInspector');
    const guiaBtn = document.getElementById('solTabGuia');
    const histBtn = document.getElementById('solTabHistorial');
    const inspView = document.getElementById('solInspectorView');
    const detView  = document.getElementById('solDetalleView');
    const guiaView = document.getElementById('solGuiaView');
    const histView = document.getElementById('solHistorialView');
    if (!inspBtn || !guiaBtn) return;
    const base = 'flex:1;padding:10px;border:1px solid var(--line);border-radius:10px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;';
    const on   = 'background:var(--accent-deep);color:#fff;';
    const off  = 'background:var(--bg-card);color:var(--ink-soft);';
    const histVisible = histBtn && histBtn.style.display !== 'none';
    inspView.style.display = 'none';
    detView.style.display = 'none';
    guiaView.style.display = 'none';
    if (histView) histView.style.display = 'none';
    const consView = document.getElementById('solConsultaView');
    if (consView) consView.style.display = 'none';
    inspBtn.setAttribute('style', base + off);
    guiaBtn.setAttribute('style', base + off);
    if (histBtn) histBtn.setAttribute('style', (histVisible ? '' : 'display:none;') + base + off);
    if (which === 'guia'){
      guiaView.style.display = 'block';
      guiaBtn.setAttribute('style', base + on);
    } else if (which === 'historial'){
      if (histView) histView.style.display = 'block';
      if (histBtn) histBtn.setAttribute('style', base + on);
      loadSolucionesHistorial();
    } else {
      inspView.style.display = 'block';
      inspBtn.setAttribute('style', base + on);
    }
  }
  async function loadSolucionesTickets(){
    const list = document.getElementById('solTicketsList');
    if (!list) return;
    list.innerHTML = '<div class="card" style="text-align:center;padding:20px;color:var(--ink-faint);font-size:13px;">Cargando tickets…</div>';
    try {
      const r = await apiGet('getListaCompleta');
      if (!r || !r.success){
        list.innerHTML = '<div class="card" style="text-align:center;padding:20px;color:var(--danger);font-size:13px;">No se pudo cargar. Tocá Actualizar.</div>';
        return;
      }
      window._solTickets = {};
      const grupos = [
        { titulo: _solIcon('clock',14)    + ' En espera',   items: r.esperando  || [], grupo:'espera'  },
        { titulo: _solIcon('scissors',14) + ' En servicio', items: r.enServicio || [], grupo:'servicio'},
        { titulo: _solIcon('cash',14)     + ' Por cobrar',  items: r.porCobrar  || [], grupo:'cobrar'  },
      ];
      let html = '', total = 0;
      grupos.forEach(function(g){
        if (!g.items.length) return;
        total += g.items.length;
        html += '<div style="font-size:12px;font-weight:800;color:var(--ink-soft);margin:16px 0 6px;">' + g.titulo + ' (' + g.items.length + ')</div>';
        g.items.forEach(function(t){
          const id = String(t.idEspera || t.codigo || ('x' + Math.floor(Math.random()*1e6)));
          window._solTickets[id] = { t:t, grupo:g.grupo };
          html += solTicketRow(id, t, g.grupo);
        });
      });
      if (!total) html = '<div class="card" style="text-align:center;padding:24px;color:var(--ink-faint);font-size:13px;">✨ No hay tickets activos en este momento.</div>';
      list.innerHTML = html;
    } catch(e){
      console.error(e);
      list.innerHTML = '<div class="card" style="text-align:center;padding:20px;color:var(--danger);font-size:13px;">Error de conexión. Tocá Actualizar.</div>';
    }
  }
  function solTicketRow(id, t, grupo){
    const nombre = _solEsc(t.nombre || t.cliente || 'Clienta');
    const area   = _solEsc(t.area || (Array.isArray(t.areas) ? t.areas.map(function(a){return a.area;}).join(' + ') : '') || '—');
    const staff  = _solEsc(t.tomadaPor || '');
    const cod    = _solEsc(t.codigo || id);
    const total  = (grupo === 'cobrar' && t.total != null) ? ('<span style="font-weight:800;color:var(--success);">$' + Number(t.total).toFixed(2) + '</span>') : '';
    const idJs   = id.replace(/'/g, "\\'");
    return '<div class="card" onclick="solVerDetalle(\'' + idJs + '\')" style="cursor:pointer;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">'
      + '<div style="min-width:0;">'
      +   '<div style="font-weight:800;font-size:15px;">' + nombre + '</div>'
      +   '<div style="font-size:12px;color:var(--ink-soft);margin-top:2px;">' + area + ' · ' + (staff ? (_solIcon('person',13) + ' ' + staff) : 'sin asignar') + '</div>'
      +   '<div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">' + cod + '</div>'
      + '</div>'
      + '<div style="text-align:right;white-space:nowrap;">' + total + '<div style="font-size:18px;color:var(--ink-faint);line-height:1;">›</div></div>'
      + '</div>';
  }
  function solVerDetalle(id){
    const entry = window._solTickets[id];
    if (!entry) return;
    const t = entry.t, grupo = entry.grupo;
    const body = document.getElementById('solDetalleBody');
    const idEspera = String(t.idEspera || t.codigo || '');
    const nombre   = t.nombre || t.cliente || 'Clienta';
    const staff    = t.tomadaPor || '';
    const areaIdx  = (t.fuente === 'TicketMulti' && t.areaIdx) ? t.areaIdx : '';

    function kv(l,v){
      // Desbordamiento: el valor se pinta CRUDO (marcadores incluidos: esto es
      // un laboratorio de diagnóstico), así que puede traer cadenas larguísimas
      // sin espacios como [NATIVE_LINE_REQUEST_FP:529145c82ca2...]. En un flex,
      // un hijo no baja de su ancho de contenido salvo min-width:0, y sin
      // overflow-wrap una cadena sin espacios no quiebra: por eso se salía del
      // recuadro. Estas tres reglas son locales a esta fila del laboratorio.
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13px;">'
        + '<span style="color:var(--ink-soft);flex:0 0 auto;">' + l + '</span>'
        + '<span style="font-weight:700;text-align:right;min-width:0;overflow-wrap:anywhere;word-break:break-word;">' + _solEsc(v || '—') + '</span></div>';
    }
    let info = '';
    info += kv('Cliente', nombre);
    info += kv('Código', t.codigo || idEspera);
    info += kv('Estado', grupo === 'espera' ? 'En espera' : grupo === 'servicio' ? 'En servicio' : 'Por cobrar');
    info += kv('Área', t.area || (Array.isArray(t.areas) ? t.areas.map(function(a){return a.area + (a.estado ? (' [' + a.estado + ']') : '');}).join(' + ') : '—'));
    info += kv('Staff asignada', staff || 'sin asignar');
    info += kv('Tipo de ticket', _solTipo(t.fuente));
    if (t.prioridad) info += kv('Prioridad', t.prioridad);
    if (grupo === 'cobrar' && t.total != null) info += kv('Total a cobrar', '$' + Number(t.total).toFixed(2));
    if (t.observaciones) info += kv('Observaciones', t.observaciones);

    let desg = '';
    const det = t.serviciosDetalle || t.desglose;
    if (Array.isArray(det) && det.length){
      desg = '<div style="font-size:12px;font-weight:800;color:var(--ink-soft);margin:14px 0 6px;">Servicios</div>';
      det.forEach(function(d){
        const m = d.monto != null ? d.monto : (d.precio || 0);
        desg += '<div style="display:flex;justify-content:space-between;font-size:13px;padding:5px 0;border-bottom:1px dashed var(--line);">'
          + '<span>' + _solEsc(d.servicio || d.nombre || 'Servicio') + (d.staff ? (' · ' + _solEsc(d.staff)) : '') + '</span>'
          + '<span style="font-weight:700;">$' + Number(m).toFixed(2) + '</span></div>';
      });
    }

    const idJs    = idEspera.replace(/'/g, "\\'");
    const nomJs   = String(nombre).replace(/'/g, "\\'");
    const codJs   = String(t.codigo || idEspera).replace(/'/g, "\\'");
    const staffJs = String(staff).replace(/'/g, "\\'");
    const aIdxJs  = String(areaIdx).replace(/'/g, "\\'");

    // Fuente única: STAFF_META, a través del contrato que el sistema ya usa
    // (buildStaffPorArea → STAFF_POR_AREA._todos, nexserv-main-4.js:499-524).
    // Ese helper deduplica por persona y prefiere el nombre CON TILDE, que es el
    // del login: por eso 'María' sigue viajando igual que con la lista vieja y
    // el payload de solReasignar no cambia. Melany aparece porque está en
    // STAFF_META, no porque se haya agregado a mano a una segunda lista.
    const staffAll = STAFF_POR_AREA._todos;
    const picker = staffAll.map(function(s){
      return '<button onclick="solReasignar(\'' + idJs + '\',\'' + aIdxJs + '\',\'' + s + '\',\'' + nomJs + '\',\'' + codJs + '\')" style="padding:8px 13px;border:1px solid var(--line);border-radius:20px;background:var(--bg-card);font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;">' + s + '</button>';
    }).join('');

    let acc = '<div style="font-size:12px;font-weight:800;color:var(--ink-soft);margin:18px 0 8px;">Acciones</div>';
    acc += '<button onclick="solDevolver(\'' + idJs + '\',\'' + nomJs + '\',\'' + staffJs + '\')" style="width:100%;padding:13px;margin-bottom:8px;border:1px solid var(--line);border-radius:12px;background:var(--bg-card);font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;text-align:left;">' + _solIcon('undo',16) + ' Devolver a Central<div style="font-size:11px;color:var(--ink-faint);font-weight:500;margin-top:2px;">Central recupera el control del ticket para continuar su gesti&oacute;n o reasignarlo</div></button>';
    acc += '<button onclick="solRetirarCobrar(\'' + idJs + '\',\'' + nomJs + '\')" style="width:100%;padding:13px;margin-bottom:8px;border:1px solid var(--line);border-radius:12px;background:var(--bg-card);font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;text-align:left;">' + _solIcon('exit',16) + ' Retirar y cobrar lo realizado<div style="font-size:11px;color:var(--ink-faint);font-weight:500;margin-top:2px;">Anula lo pendiente y cobra solo lo hecho</div></button>';
    acc += '<div style="border:1px solid var(--line);border-radius:12px;padding:13px;"><div style="font-size:14px;font-weight:700;margin-bottom:10px;">' + _solIcon('refresh',16) + ' Reasignar a otra staff</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + picker + '</div></div>';
    acc += '<button onclick="solAbrirConsulta(\'' + nomJs + '\',\'' + idJs + '\')" style="width:100%;margin-top:8px;padding:13px;border:1.5px dashed var(--accent-deep);border-radius:12px;background:var(--bg-card);color:var(--accent-deep);font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;text-align:left;">' + _solIcon('chat',16) + ' Tengo una duda con este ticket<div style="font-size:11px;color:var(--ink-faint);font-weight:500;margin-top:2px;">Le consultás al dueño y queda guardado</div></button>';
    acc += '<button onclick="solEliminarTicket(\'' + idJs + '\',\'' + nomJs + '\')" style="width:100%;margin-top:14px;padding:13px;border:1px solid var(--danger-bg);border-radius:12px;background:var(--bg-card);color:var(--danger);font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;text-align:left;">' + _solIcon('trash',16) + ' Eliminar ticket (permanente)<div style="font-size:11px;color:var(--ink-faint);font-weight:500;margin-top:2px;">Solo si está roto y no se puede mover ni cobrar</div></button>';

    body.innerHTML = '<div class="card" style="padding:14px;">' + info + desg + acc + '</div>'
      + '<div style="font-size:11px;color:var(--ink-faint);text-align:center;margin-top:10px;line-height:1.5;">Para cobrar normalmente usá la pantalla “Por cobrar”. Para deshacer un servicio ya cobrado usá “Historial de servicios”.</div>';

    document.getElementById('solInspectorView').style.display = 'none';
    document.getElementById('solGuiaView').style.display = 'none';
    document.getElementById('solDetalleView').style.display = 'block';
  }
  function solCerrarDetalle(){
    const d = document.getElementById('solDetalleView');
    const g = document.getElementById('solGuiaView');
    const i = document.getElementById('solInspectorView');
    if (d) d.style.display = 'none';
    if (g) g.style.display = 'none';
    if (i) i.style.display = 'block';
  }
  async function solDevolver(idEspera, nombre, staff){
    if (!confirm('¿Devolver a ' + (nombre || 'la clienta') + ' a la lista de espera?\n\nQuedará disponible para que otra staff la tome.')) return;
    try {
      const r = await apiPost('devolverALista', { idEspera: idEspera || '', clienteNombre: nombre || '', chicaNombre: staff || (window.currentUser && window.currentUser.name) || '' });
      if (r && r.success){
        if (typeof showToast === 'function') showToast('↩️ ' + (nombre || 'Clienta') + ' devuelta a la lista');
        _solLog('Devolver a lista', nombre, idEspera, '');
        solCerrarDetalle(); loadSolucionesTickets();
      } else alert('No se pudo devolver: ' + ((r && (r.message || r.error)) || 'intentá de nuevo.'));
    } catch(e){ console.error(e); alert('Error de conexión.'); }
  }
  async function solReasignar(idEspera, areaIdx, chica, nombre, codigo){
    if (!confirm('¿Asignar a ' + (nombre || 'la clienta') + ' con ' + chica + '?')) return;
    try {
      const r = await apiPost('asignarStaff', { idEspera: idEspera || '', areaIdx: areaIdx || '', chicaNombre: chica });
      if (r && r.success){
        if (typeof showToast === 'function') showToast('✓ ' + (nombre || 'Clienta') + ' asignada a ' + chica);
        try { enviarPushStaff([chica], '📌 Clienta asignada a vos', (codigo || 'Clienta')); } catch(eP){}
        _solLog('Reasignar staff', nombre, idEspera, 'A: ' + chica);
        solCerrarDetalle(); loadSolucionesTickets();
      } else alert('No se pudo reasignar: ' + ((r && (r.message || r.error)) || 'intentá de nuevo.'));
    } catch(e){ console.error(e); alert('Error de conexión.'); }
  }
  async function solRetirarCobrar(idEspera, nombre){
    if (!confirm('¿' + (nombre || 'La clienta') + ' se retira?\n\nSe anularán los servicios pendientes y se cobrará SOLO lo ya realizado.')) return;
    try {
      const r = await apiPost('retirarYCobrar', { idEspera: idEspera || '' });
      if (r && r.success){
        if (typeof showToast === 'function') showToast('🚪 ' + (nombre || 'Clienta') + ' a cobro (solo lo realizado)');
        _solLog('Retirar y cobrar', nombre, idEspera, '');
        solCerrarDetalle(); loadSolucionesTickets();
      } else alert('No se pudo procesar: ' + ((r && (r.message || r.error)) || 'intentá de nuevo.'));
    } catch(e){ console.error(e); alert('Error de conexión.'); }
  }
  async function solEliminarTicket(idEspera, nombre){
    if (!confirm('⚠️ Vas a ELIMINAR el ticket de ' + (nombre || 'esta clienta') + ' de forma PERMANENTE.\n\nNo se cobra nada y no se puede deshacer. Usalo solo si el ticket está roto y no se puede mover ni cobrar.\n\n¿Continuar?')) return;
    if (!confirm('Confirmá una vez más: ¿eliminar definitivamente este ticket?')) return;
    try {
      const r = await apiPost('eliminarTicketEspera', { id: idEspera || '' });
      if (r && r.success){
        if (typeof showToast === 'function') showToast('🗑️ Ticket eliminado');
        _solLog('Eliminar ticket', nombre, idEspera, '');
        solCerrarDetalle(); loadSolucionesTickets();
      } else alert('No se pudo eliminar: ' + ((r && (r.message || r.error)) || 'intentá de nuevo.'));
    } catch(e){ console.error(e); alert('Error de conexión.'); }
  }

  function _solLog(accion, cliente, idEspera, detalle){
    try {
      apiPost('registrarSolucion', {
        usuario:  (window.currentUser && window.currentUser.name) || '',
        accion:   accion || '',
        cliente:  cliente || '',
        idEspera: idEspera || '',
        detalle:  detalle || ''
      });
    } catch(e){}
  }
  async function loadSolucionesHistorial(){
    const list = document.getElementById('solHistorialList');
    if (!list) return;
    list.innerHTML = '<div class="card" style="text-align:center;padding:20px;color:var(--ink-faint);font-size:13px;">Cargando…</div>';
    try {
      const r = await apiGet('getSolucionesLog');
      if (!r || !r.success){
        list.innerHTML = '<div class="card" style="text-align:center;padding:20px;color:var(--danger);font-size:13px;">No se pudo cargar.</div>';
        return;
      }
      const regs = r.registros || [];
      if (!regs.length){
        list.innerHTML = '<div class="card" style="text-align:center;padding:24px;color:var(--ink-faint);font-size:13px;">Todavía no hay acciones registradas.</div>';
        return;
      }
      list.innerHTML = regs.map(function(x){
        const acc = String(x.accion || '');
        const esConsulta = acc.indexOf('Consulta') !== -1 || acc.indexOf('Duda') !== -1;
        let ic = 'wrench';
        if (esConsulta) ic = 'chat';
        else if (acc.indexOf('Devolver') !== -1) ic = 'undo';
        else if (acc.indexOf('Reasignar') !== -1) ic = 'refresh';
        else if (acc.indexOf('Retirar') !== -1) ic = 'exit';
        else if (acc.indexOf('Eliminar') !== -1) ic = 'trash';
        return '<div class="card" style="padding:12px;margin-bottom:8px;' + (esConsulta ? 'border-left:3px solid var(--accent-deep);' : '') + '">'
          + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;"><span style="font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px;">' + _solIcon(ic,15) + _solEsc(acc) + '</span><span style="font-size:11px;color:var(--ink-faint);white-space:nowrap;">' + _solEsc(x.fecha) + ' · ' + _solEsc(x.hora) + '</span></div>'
          + (x.cliente ? ('<div style="font-size:13px;color:var(--ink-soft);margin-top:3px;display:flex;align-items:center;gap:5px;">' + _solIcon('person',13) + _solEsc(x.cliente) + '</div>') : '')
          + (x.detalle ? ('<div style="font-size:13px;color:var(--ink);margin-top:5px;line-height:1.5;' + (esConsulta ? 'font-style:italic;' : '') + '">' + (esConsulta ? '“' : '') + _solEsc(x.detalle) + (esConsulta ? '”' : '') + '</div>') : '')
          + '<div style="font-size:12px;color:var(--ink-faint);margin-top:4px;">Por: ' + _solEsc(x.usuario || '—') + '</div>'
          + '</div>';
      }).join('');
    } catch(e){
      console.error(e);
      list.innerHTML = '<div class="card" style="text-align:center;padding:20px;color:var(--danger);font-size:13px;">Error de conexión.</div>';
    }
  }
  async function borrarSolucionesHistorial(){
    const u = window.currentUser;
    if (!u || u.role !== 'owner'){ alert('Solo el dueño puede borrar el historial.'); return; }
    if (!confirm('¿Borrar TODO el historial de acciones?\n\nEsto no se puede deshacer.')) return;
    try {
      const r = await apiPost('borrarSolucionesLog', {});
      if (r && r.success){
        if (typeof showToast === 'function') showToast('🗑️ Historial borrado');
        loadSolucionesHistorial();
      } else alert('No se pudo borrar: ' + ((r && (r.message || r.error)) || 'intentá de nuevo.'));
    } catch(e){ console.error(e); alert('Error de conexión.'); }
  }
  window._solConsultaCtx = { cliente:'', idEspera:'' };
  function solAbrirConsulta(cliente, idEspera){
    window._solConsultaCtx = { cliente: cliente || '', idEspera: idEspera || '' };
    const ctxEl = document.getElementById('solConsultaCtx');
    const ta = document.getElementById('solConsultaTexto');
    if (ta) ta.value = '';
    if (ctxEl) ctxEl.textContent = cliente ? ('Sobre la clienta: ' + cliente) : 'Duda general (sin ticket específico)';
    document.getElementById('solInspectorView').style.display = 'none';
    document.getElementById('solDetalleView').style.display = 'none';
    document.getElementById('solGuiaView').style.display = 'none';
    const hv = document.getElementById('solHistorialView'); if (hv) hv.style.display = 'none';
    document.getElementById('solConsultaView').style.display = 'block';
    if (ta) { try { ta.focus(); } catch(e){} }
  }
  function solCancelarConsulta(){
    const c = document.getElementById('solConsultaView');
    if (c) c.style.display = 'none';
    solTab('inspector');
  }
  async function solEnviarConsulta(){
    const ta = document.getElementById('solConsultaTexto');
    const texto = ((ta && ta.value) || '').trim();
    if (!texto){ alert('Escribí tu duda antes de enviar.'); return; }
    const ctx = window._solConsultaCtx || {};
    const quien = (window.currentUser && window.currentUser.name) || 'Alguien';
    try {
      const r = await apiPost('registrarSolucion', {
        usuario: quien,
        accion: 'Consulta',
        cliente: ctx.cliente || '',
        idEspera: ctx.idEspera || '',
        detalle: texto
      });
      if (!r || !r.success){ alert('No se pudo guardar la consulta: ' + ((r && (r.message || r.error)) || 'intentá de nuevo.')); return; }
      try { enviarPushStaff(['Humberto'], '❓ ' + quien + ' tiene una duda', (ctx.cliente ? (ctx.cliente + ': ') : '') + texto.slice(0,90)); } catch(eP){}
      if (typeof showToast === 'function') showToast('✓ Consulta enviada al dueño');
      const c = document.getElementById('solConsultaView');
      if (c) c.style.display = 'none';
      solTab('inspector');
    } catch(e){ console.error(e); alert('No se pudo enviar. Revisá tu conexión e intentá de nuevo.'); }
  }

  // ── HISTORIAL DE SERVICIOS POR CLIENTA (Mikaela) ──────────────
  function _histFecha(v) {
    if (!v) return '—';
    try { const d = new Date(v); if (!isNaN(d.getTime())) return d.toLocaleDateString('es-EC'); } catch(e) {}
    return String(v);
  }
  function _histLabel(k){ return String(k).replace(/([A-Z])/g,' $1').replace(/^./,function(c){return c.toUpperCase();}); }
  function _histKV(label, val) {
    if (val === undefined || val === null || val === '') return '';
    return '<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid var(--line);">'
      + '<span style="font-size:12px;color:var(--ink-soft);">' + label + '</span>'
      + '<span style="font-size:13px;font-weight:600;text-align:right;max-width:62%;">' + val + '</span></div>';
  }
  let _histAccId = 0;
  function _histAcordeon(titulo, contenidoHTML, icono) {
    const id = 'histAcc_' + (_histAccId++);
    return '<div class="card" style="margin-bottom:8px;padding:0;overflow:hidden;">'
      + '<div onclick="histToggle(\'' + id + '\')" style="padding:13px 14px;display:flex;align-items:center;gap:10px;cursor:pointer;">'
      + '<span style="font-size:16px;">' + (icono||'') + '</span>'
      + '<span style="font-weight:700;font-size:14px;flex:1;">' + titulo + '</span>'
      + '<span style="color:var(--ink-faint);">▾</span></div>'
      + '<div id="' + id + '" style="display:none;padding:0 14px 12px;">' + contenidoHTML + '</div></div>';
  }
  function histToggle(id) {
    const e = document.getElementById(id);
    if (e) e.style.display = (e.style.display === 'none' || !e.style.display) ? 'block' : 'none';
  }
  window.histToggle = histToggle;

  window._histToggleEvidencias = async function(accId, codigo, nombre) {
    var panel = document.getElementById(accId);
    if (!panel) return;
    if (panel.style.display === 'block') { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    if (panel.dataset.loaded === '1') return;
    panel.dataset.loaded = '1';
    panel.innerHTML = '<div style="text-align:center;padding:20px;color:#aaa;font-size:13px;">Cargando evidencias…</div>';
    var r = await apiGet('getEvidenciasPestanas', { codigo: codigo });
    var fotos = (r && r.fotos) ? r.fotos : {};
    var secciones = [
      { titulo: 'Antes del servicio',       keys: [['antes_izq','Ojo Izquierdo'],['antes_der','Ojo Derecho']] },
      { titulo: 'Después del servicio',     keys: [['despues_izq','Ojo Izquierdo'],['despues_der','Ojo Derecho']] },
      { titulo: 'Separación línea de agua', keys: [['linea_izq','Ojo Izquierdo'],['linea_der','Ojo Derecho']] }
    ];
    // Render CON CARGA: cada slot permite subir/cambiar foto (reusa _evFotoSlot,
    // el mismo del panel de staff → sube a Drive + FichaPestanas y muestra miniatura).
    // Antes acá era solo-lectura y, sin fotos, quedaba en "Sin evidencias registradas"
    // sin forma de cargar. Ahora se pueden subir desde el perfil de la clienta.
    var _evStaff = (window.currentUser && window.currentUser.name) || 'admin';
    var html = '';
    secciones.forEach(function(sec) {
      html += '<div style="margin-bottom:12px;"><div style="font-size:12px;font-weight:800;color:var(--ink);margin-bottom:6px;">' + sec.titulo + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">';
      sec.keys.forEach(function(pair) {
        // _evFotoSlot(key, label, url, codigo, staff): thumbnail si hay foto, o "+ Agregar foto".
        html += (typeof _evFotoSlot === 'function')
          ? _evFotoSlot(pair[0], pair[1], fotos[pair[0]] || '', codigo, _evStaff)
          : '';
      });
      html += '</div></div>';
    });
    html += '<div style="font-size:10px;color:var(--ink-faint,#aaa);text-align:center;padding-top:4px;">Las fotos se guardan en el perfil de la clienta</div>';
    if (r && r.fecha) html += '<div style="font-size:10px;color:var(--ink-faint);text-align:right;padding-top:2px;">Última carga: ' + r.fecha + (r.staff ? ' · ' + r.staff : '') + '</div>';
    panel.innerHTML = html;
  };

  function _histGenericFicha(f) {
    if (!f || typeof f !== 'object') return '<div style="color:var(--ink-faint);font-size:13px;padding:8px;">Sin datos.</div>';
    const keys = Object.keys(f).filter(function(k){ return f[k] !== '' && f[k] !== null && f[k] !== undefined && typeof f[k] !== 'object'; });
    if (!keys.length) return '<div style="color:var(--ink-faint);font-size:13px;padding:8px;">Sin datos.</div>';
    return keys.map(function(k){ return _histKV(_histLabel(k), (/fecha/i.test(k) ? _histFecha(f[k]) : f[k])); }).join('');
  }
  function _histFichaPestHTML(f) {
    const badge = f.activa ? ' · <span style="color:var(--success);">activa</span>' : '';
    return '<div style="border-bottom:1px solid var(--line);padding:8px 0;">'
      + '<div style="font-weight:700;font-size:12px;margin-bottom:4px;">Ficha ' + (f.nroFicha||'') + badge + '</div>'
      + _histKV('Modelo', f.modelo) + _histKV('Diseño', f.diseno) + _histKV('Tallas', f.tallas)
      + _histKV('Observaciones', f.obs) + _histKV('Fecha', _histFecha(f.fecha)) + '</div>';
  }

  async function histGuardarFacturacion(codigo) {
    if (!codigo) return;
    const g = function (id) { return (document.getElementById(id)?.value || '').trim(); };
    const nombre   = g('histFactNombre');
    const apellido = g('histFactApellido');
    const nombreFull = (nombre + ' ' + apellido).trim();
    const payload = {
      codigo: codigo,
      nombre: nombreFull,
      telefono: g('histFactTelefono'),
      cedula: g('histFactCedula'),
      correo: g('histFactCorreo'),
      ciudad: g('histFactCiudad')
    };
    try {
      const r = await apiPost('updateClientaFull', payload);
      if (r && r.success) { if (typeof showToast === 'function') showToast('✓ Datos de facturación guardados'); }
      else { if (typeof showToast === 'function') showToast('⚠ No se pudo guardar'); }
    } catch (e) {
      console.error(e);
      if (typeof showToast === 'function') showToast('⚠ Error al guardar');
    }
  }

  function _histRenderPerfil(r) {
    const c = r.cliente || {};
    const facial = (r.fichaFacial && r.fichaFacial.ficha) ? r.fichaFacial.ficha : null;
    const pest   = (r.fichaPestanas && Array.isArray(r.fichaPestanas.fichas)) ? r.fichaPestanas.fichas : [];
    const pig    = (r.fichaPigmento && (r.fichaPigmento.ficha || (Array.isArray(r.fichaPigmento.fichas) && r.fichaPigmento.fichas[0]))) ? (r.fichaPigmento.ficha || r.fichaPigmento.fichas[0]) : null;
    const hist   = Array.isArray(r.historial) ? r.historial : [];

    let html = '';
    html += '<div class="card" style="padding:16px;margin-bottom:12px;">'
      + '<div style="font-weight:800;font-size:18px;">' + (c.nombre || '—') + '</div>'
      + '<div style="font-size:12px;color:var(--ink-soft);margin-top:4px;">Código ' + (c.codigo || '—') + '</div>'
      + '<div style="display:flex;gap:22px;margin-top:12px;">'
      + '<div><div style="font-size:11px;color:var(--ink-faint);">Última visita</div><div style="font-weight:700;font-size:14px;">' + _histFecha(c.ultimaVisita) + '</div></div>'
      + '<div><div style="font-size:11px;color:var(--ink-faint);">Total visitas</div><div style="font-weight:700;font-size:14px;">' + (c.totalVisitas || 0) + '</div></div>'
      + '</div></div>';

    // ── DATOS DE FACTURACIÓN (editable) ──
    const _heA = function (s) { return String(s == null ? '' : s).replace(/"/g, '&quot;'); };
    const _nomF = String(c.nombre || '').trim().split(' ');
    const _fNom = _nomF[0] || '';
    const _fApe = _nomF.slice(1).join(' ');
    const _inpF = 'width:100%;padding:13px 16px;border:1.5px solid var(--line);border-radius:var(--radius-pill);font-family:inherit;font-size:14px;font-weight:700;background:var(--bg-card);color:var(--ink);box-sizing:border-box;';
    html += '<div style="font-size:11px;font-weight:700;color:var(--ink-faint);text-transform:uppercase;letter-spacing:.05em;margin:14px 4px 8px;">Datos facturación</div>';
    html += '<div style="margin-bottom:10px;">'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">'
      +   '<input id="histFactNombre" placeholder="Nombre" value="' + _heA(_fNom) + '" style="' + _inpF + '">'
      +   '<input id="histFactApellido" placeholder="Apellido" value="' + _heA(_fApe) + '" style="' + _inpF + '">'
      + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">'
      +   '<input id="histFactCedula" inputmode="numeric" placeholder="Cédula / RUC" value="' + _heA(c.cedula) + '" style="' + _inpF + '">'
      +   '<input id="histFactTelefono" inputmode="tel" placeholder="Teléfono" value="' + _heA(c.telefono) + '" style="' + _inpF + '">'
      + '</div>'
      + '<input id="histFactCorreo" type="email" placeholder="Correo electrónico" value="' + _heA(c.correo) + '" style="' + _inpF + 'margin-bottom:10px;">'
      + '<input id="histFactCiudad" placeholder="Ciudad" value="' + _heA(c.ciudad) + '" style="' + _inpF + 'margin-bottom:10px;">'
      + '<button onclick="histGuardarFacturacion(\'' + (c.codigo || '') + '\')" style="width:100%;padding:13px;border:none;border-radius:var(--radius-pill);background:var(--ink);color:#fff;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer;">💾 Guardar datos de facturación</button>'
      + '</div>';

    html += '<div style="font-size:11px;font-weight:700;color:var(--ink-faint);text-transform:uppercase;letter-spacing:.05em;margin:6px 4px;">Fichas</div>';
    html += _histAcordeon('Ficha facial', facial ? _histGenericFicha(facial) : '<div style="color:var(--ink-faint);font-size:13px;padding:8px;">Sin ficha facial.</div>', '<svg class="nx-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M13.9,17.8c-1.3,1.3-3.4.5-5.1.6-.1,1.3-.8,2.5-1.7,3.4s-.5.1-.6,0-.1-.4,0-.6c.5-.5.9-1.1,1.2-1.7.8-1.8-.3-3.4-1-5.1s-.6-2.9,0-4.3c1.1-2.6,4.7-3.8,5.2-7.6s.3-.4.5-.4.4.3.3.5l-.2.8c1.1,1.2,1.5,2.8,1.2,4.4s-.2.7-.1,1.1c.2,1,1.1,1.7,1.5,2.8s0,1.2-.5,1.5c0,.5,0,.9-.2,1.3.2.5.1,1-.2,1.4v.6c.1.5,0,.9-.3,1.2ZM13.5,15.6c.1-.2.2-.3.2-.5-.4,0-.7.1-1,.1s-.5-.2-.5-.5.2-.4.5-.4.7-.1,1.1-.3c.1-.6-.2-1.2.4-1.4s.4-.3.3-.6c-.4-1.1-1.4-1.9-1.6-3s.9-2.7-.5-4.7c-.4,1-1.1,1.8-1.9,2.6h1.6c.3,0,.4.3.3.5s-.3.3-.6.3c-1,0-2.1,0-2.9.7s-1,1-1.3,1.7c-.5,1.2-.5,2.5,0,3.7s1,2.2,1.3,3.5h1.7c1,.2,2.2.4,2.9-.4s-.2-1.1.2-1.6Z"/><path d="M4.6,15.5c-.1,1.3-.8,2.2-1.7,3s-.5.2-.6,0-.1-.5,0-.7c1.1-1,1.5-1.9,1.5-3.3s0-1.7,0-2.5c0-1.6.6-3,1.6-4.3s.9-1.1,1.5-1.5l1.6-1.3c.2-.1.5,0,.6,0s.1.4,0,.6l-1.4,1.2c-.5.4-1,.9-1.4,1.4-.9,1.1-1.4,2.3-1.5,3.7s0,2.5-.1,3.7Z"/><path d="M18.6,8.8c-.1.3-.4.5-.7.5s-.6-.1-.7-.4l-.4-1-.9-.3c-.3-.1-.5-.4-.5-.7s.2-.6.5-.7l.9-.3.3-.9c.1-.3.4-.5.7-.5s.6.1.7.4l.4.9.8.3c.3.1.5.4.5.7s-.2.6-.6.7l-.8.3-.3.9ZM17.6,7.4l.3.8c.1-.3.2-.7.4-.9l.9-.4c-1.2-.5-.8,0-1.3-1.3l-.3.7c0,.1-.2.2-.3.3l-.7.3.7.3c.1,0,.3.2.3.3Z"/><path d="M18.4,16.5c-.1.3-.4.5-.7.5s-.6-.2-.7-.5l-.2-.5-.6-.2c-.3-.1-.5-.4-.5-.7s.1-.6.4-.7l.6-.3.2-.6c.1-.3.4-.5.7-.5s.6.2.7.5l.2.6.6.2c.3.1.5.4.5.7s-.2.6-.5.7l-.5.2-.2.6ZM17.7,15.9c.3-.8.2-.6.8-.9-.8-.3-.5-.1-.8-.8-.3.7-.1.5-.8.8.8.4.5.1.8.9Z"/><path d="M21.6,13.3c-.1.3-.4.4-.7.5s-.6-.1-.7-.4l-.3-.6-.6-.2c-.3-.1-.5-.4-.5-.7s.1-.6.5-.7l.6-.2.2-.6c.1-.3.4-.5.7-.5s.6.2.7.5l.2.6.6.2c.3.1.5.4.5.7s-.2.6-.5.7l-.5.2-.2.6ZM20.9,12.7l.3-.5c.1-.1.4-.2.6-.3l-.6-.3-.3-.6c-.3.8-.2.5-.9.8.7.3.5.1.9.8Z"/><path d="M9.7,10.7c-.3,0-.4-.3-.4-.5s.3-.4.5-.4c.7.2,1.4,0,2-.3s.5,0,.5.1c.2.2,0,.5-.1.6-.7.5-1.6.6-2.5.4Z"/></svg>');
    // ── EVIDENCIAS-CORE · "Evidencias de visita" (facial) ────────────────
    // Va entre Ficha facial y Ficha pestañas. Carga en diferido al desplegar.
    // El Owner (y sus alias dueño/dueno) entra en modo readonly: solo ver y
    // ampliar. La autoridad real es el backend (evGuardEscritura_); esto solo
    // evita mostrarle controles que igual serían rechazados.
    var _evFacAccId = 'histEvFacial_' + (c.codigo||'').replace(/[^\w]/g,'');
    var _evFacRol = String((window.currentUser && (window.currentUser.role || window.currentUser.rol)) || '').toLowerCase();
    var _evFacReadonly = (_evFacRol === 'owner' || _evFacRol === 'dueño' || _evFacRol === 'dueno');
    html += '<div id="' + _evFacAccId + '"></div>';
    setTimeout(function () {
      try {
        if (window.EvidenciasCore && document.getElementById(_evFacAccId)) {
          EvidenciasCore.montarAcordeonFacial(_evFacAccId, {
            codigo:   c.codigo || '',
            nombre:   c.nombre || '',
            servicio: '',
            ticket_ref: '',
            linea_id: '',
            staff:    (window.currentUser && window.currentUser.name) || '',
            readonly: _evFacReadonly,
            // Desde Historial NO se crean visitas: acá no hay servicio ni
            // ticket_ref activos y nacerían vacíos. Mikaela/CEO sí pueden
            // corregir fotos de visitas ya existentes.
            allowCreate: false
          });
        }
      } catch (eEvF) { console.warn('[EvidenciasCore] historial facial:', eEvF); }
    }, 0);

    html += _histAcordeon('Ficha pestañas', pest.length ? pest.map(_histFichaPestHTML).join('') : '<div style="color:var(--ink-faint);font-size:13px;padding:8px;">Sin ficha de pestañas.</div>', '<svg class="nx-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M11.6,8.6l-6.5,2.4c-.9.3-2-.1-2.3-1.1l-.8-2.4c-.1-.3,0-.7.4-.8l8.7-2.1c1.7-.4,3.6-.3,5.3.2s2.3.9,3.2,1.6,1.8,1.8,2.4,2.9.1.6-.1.8-.5.2-.8,0c-2.7-2-6.3-2.6-9.5-1.5ZM4.7,9.9l6.4-2.3c2.7-1,5.6-.9,8.3.2-2-2-5.5-2.7-8.1-2l-8,2,.6,1.8c.1.3.4.5.8.4Z"/><path d="M9.6,17l-.4,1.7c0,.3-.4.5-.7.4s-.5-.4-.5-.7l.4-1.8c-.7-.2-1.2-.5-1.8-.8l-1,1.6c-.2.3-.6.3-.8.1s-.3-.6-.1-.8l.9-1.4-.9-.5c-.3-.1-.4-.5-.2-.8s.5-.4.8-.3c1.1.5,1.9,1,3,1.5,3,1.3,6.4,1,9.1-.7s1.2-.8,1.7-1.3.6-.5.9-.7.6,0,.8.1.1.6-.1.8l-2.2,1.6,1,1.5c.2.3,0,.6-.1.8s-.6.1-.8-.1l-1-1.5c-.6.3-1.2.6-1.9.8l.4,1.7c0,.3-.1.6-.4.7s-.6,0-.7-.4l-.4-1.7c-.6.1-1.2.2-1.8.2v1.8c0,.3-.3.6-.6.6s-.6-.3-.6-.6v-1.7c-.6,0-1.2-.1-1.8-.3Z"/></svg>');
    var _evAccId = 'histAcc_ev_' + (c.codigo||'').replace(/[^\w]/g,'');
    html += '<div class="card" style="margin-bottom:8px;padding:0;overflow:hidden;">'
      + '<div onclick="_histToggleEvidencias(\'' + _evAccId + '\',\'' + (c.codigo||'') + '\',\'' + (c.nombre||'') + '\')" style="padding:13px 14px;display:flex;align-items:center;gap:10px;cursor:pointer;">'
      + '<span style="font-size:16px;"><svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M20 6h-2.586l-1.707-1.707A1 1 0 0 0 15 4H9a1 1 0 0 0-.707.293L6.586 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Zm-8 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z\"/></svg></span>'
      + '<span style="font-weight:700;font-size:14px;flex:1;">Evidencia del trabajo realizado</span>'
      + '<span style="color:var(--ink-faint);">▾</span></div>'
      + '<div id="' + _evAccId + '" style="display:none;padding:0 14px 12px;"><div style="text-align:center;padding:20px;color:#aaa;font-size:13px;">Toca para cargar…</div></div></div>';

    html += _histAcordeon('Ficha pigmento / cejas', pig ? _histGenericFicha(pig) : '<div style="color:var(--ink-faint);font-size:13px;padding:8px;">Sin ficha de pigmento.</div>', '<svg class="nx-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M10.9,17.1c.2,2.5-1.8,4.6-4.3,4.7-2.5,0-4.5-2.1-4.4-4.6s1.2-3.4,1.9-4.5,1.6-2.5,2.4-3.8c1.4,2.1,2.8,4.1,3.8,6.4.2.6.5,1.2.5,1.8Z"/><path d="M16.5,14.4c0,2.5-2.1,4.6-4.7,4.4.3-1,.3-2,0-2.9-.2-.7-.5-1.3-.8-1.9-.5-1.1-1.1-2.2-1.8-3.2.9-1.7,1.9-3.2,3-4.8l2,3.1c.5.9,1,1.7,1.5,2.7.3.7.8,1.9.9,2.7Z"/><path d="M21.7,10.7c0,2.4-1.8,4.4-4.1,4.5,0-.7,0-1.3-.2-2-.2-.8-.5-1.5-.9-2.3-.6-1.3-1.4-2.5-2.2-3.8.9-1.7,1.9-3.3,3-4.9l1.7,2.6c.6,1,1.1,1.9,1.7,2.9.4.8,1,2.1,1,3Z"/></svg>');

    // ── Observaciones que dejan las staff (general + por área) ──
    // 1) Campos del registro de la clienta (si se cargaron a mano)
    const _obsItems = [
      ['General',    c.observaciones],
      ['Cejas',      c.obsCejas],
      ['Depilación', c.obsDepilacion],
      ['Pestañas',   c.obsPestanas],
      ['Facial',     c.obsFacial]
    ].filter(function(o){ return o[1] && String(o[1]).trim(); });

    // 2) Observaciones que las staff dejan en sus FICHAS de área (lo que más se usa).
    //    Se consolidan acá para tener el panorama completo al revisar el perfil.
    try {
      // Bitácora permanente: notas que dejaron las staff durante el servicio
      // (todas las áreas). Son las más relevantes para guiar a la próxima staff.
      (Array.isArray(r.observacionesStaff) ? r.observacionesStaff : []).forEach(function(o){
        if (o && o.observacion && String(o.observacion).trim()) {
          var _a = o.area ? (String(o.area).charAt(0).toUpperCase() + String(o.area).slice(1)) : 'Nota';
          var _lbl = _a + (o.staff ? ' · ' + o.staff : '') + (o.fecha ? ' · ' + _histFecha(o.fecha) : '');
          _obsItems.push([_lbl, o.observacion]);
        }
      });
      // Facial (Laura): nota + alergias (alergias es clave tenerla en cuenta)
      if (facial && facial.obsExtra && String(facial.obsExtra).trim()) {
        _obsItems.push(['Facial' + (facial.fecha ? ' · ' + _histFecha(facial.fecha) : ''), facial.obsExtra]);
      }
      if (facial && facial.alergias && String(facial.alergias).trim()) {
        _obsItems.push(['Facial · Alergias ⚠️', facial.alergias]);
      }
      // Pestañas (Yadira / Diana): puede haber varias fichas
      (pest || []).forEach(function(fp){
        if (fp && fp.obs && String(fp.obs).trim()) {
          _obsItems.push(['Pestañas' + (fp.fecha ? ' · ' + _histFecha(fp.fecha) : ''), fp.obs]);
        }
      });
      // Cejas / Pigmento (María / Keyla / Lesly): puede haber varias fichas
      var _pigArr = (r.fichaPigmento && Array.isArray(r.fichaPigmento.fichas)) ? r.fichaPigmento.fichas : (pig ? [pig] : []);
      _pigArr.forEach(function(fc){
        if (fc && fc.observaciones && String(fc.observaciones).trim()) {
          var _lbl = 'Cejas / Pigmento'
            + (fc.responsable ? ' · ' + fc.responsable : '')
            + (fc.fecha ? ' · ' + _histFecha(fc.fecha) : '');
          _obsItems.push([_lbl, fc.observaciones]);
        }
      });
    } catch(e) { console.error('consolidar obs staff', e); }
    html += '<div style="font-size:11px;font-weight:700;color:var(--ink-faint);text-transform:uppercase;letter-spacing:.05em;margin:14px 4px 6px;">Observaciones</div>';
    if (!_obsItems.length) {
      html += '<div class="card" style="padding:14px;color:var(--ink-faint);font-size:13px;">Sin observaciones registradas.</div>';
    } else {
      html += '<div class="card" style="padding:10px 14px;">' + _obsItems.map(function(o){
        return '<div style="padding:7px 0;border-bottom:1px solid var(--line);">'
          + '<div style="font-size:11px;font-weight:700;color:var(--accent-deep);">' + o[0] + '</div>'
          + '<div style="font-size:13px;margin-top:2px;white-space:pre-wrap;">' + String(o[1]) + '</div></div>';
      }).join('') + '</div>';
    }

    // Filtro por área: solo cuando lo pidió quien abrió la pantalla (hoy, el
    // módulo de Recordatorios). Sin filtro, `visibles` es `hist` entero.
    var _fArea = _histAreaFiltro ? _histNormArea(_histAreaFiltro) : '';
    var visibles = _fArea
      ? hist.filter(function (h) { return _histNormArea(h.area) === _fArea; })
      : hist;
    // El escape a "ver todo" NO es decorativo: hay visitas antiguas sin área,
    // y filtrando quedarían invisibles sin manera de recuperarlas.
    html += '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:14px 4px 6px;">'
      +  '<div style="font-size:11px;font-weight:700;color:var(--ink-faint);text-transform:uppercase;letter-spacing:.05em;">Historial de visitas'
      +  (_fArea ? ' &middot; ' + _histEsc(_histAreaFiltro) : '') + '</div>'
      +  (_fArea ? '<a onclick="_histQuitarFiltroArea()" style="font-size:11px;font-weight:700;color:var(--accent-deep);cursor:pointer;">Ver todo</a>' : '')
      +  '</div>';
    if (!visibles.length) {
      html += '<div class="card" style="padding:14px;color:var(--ink-faint);font-size:13px;">'
        + (_fArea ? ('Sin visitas de ' + _histEsc(_histAreaFiltro) + '.') : 'Sin registros de servicios.')
        + '</div>';
    } else {
      html += '<div class="card" style="padding:6px 14px;">' + visibles.map(function(h){
        const val = h.valor ? '$' + (Number(h.valor)||0).toFixed(2) : '';
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);">'
          + '<div><div style="font-weight:700;font-size:13px;">' + (h.servicio || h.area || 'Servicio') + '</div>'
          + '<div style="font-size:11px;color:var(--ink-soft);">' + _histFecha(h.fecha) + (h.staff ? ' · ' + h.staff : '') + '</div></div>'
          + '<div style="font-weight:700;font-size:13px;">' + val + '</div></div>';
      }).join('') + '</div>';
    }
    return html;
  }

  // Vuelve a la pantalla de inicio correcta según el rol (owner→ownerHome, admin→mikaelaHome, staff→staffHome)
  function volverInicioDesdeHistorial() {
    var rol = String((window.currentUser && window.currentUser.role) || '').toLowerCase();
    var map = { 'owner':'ownerHome','dueño':'ownerHome','dueno':'ownerHome','admin':'mikaelaHome','staff':'staffHome' };
    show(map[rol] || 'mikaelaHome');
  }
  window.volverInicioDesdeHistorial = volverInicioDesdeHistorial;

  // ── HISTORIAL DE SERVICIOS ────────────────────────────────────────────────
  // Filtro de área activo. Vacío = sin filtro = comportamiento de siempre.
  // Solo lo setea quien abre la pantalla; el render lo lee.
  var _histAreaFiltro = '';
  // Se normaliza con el MISMO criterio que el resto del sistema
  // (_normAreaKey, nexserv-main-4.js:527): resuelve acentos y variantes.
  // Si por orden de carga no estuviera, se cae a una comparación literal en
  // minúsculas: nunca se inventa un criterio de áreas propio.
  function _histNormArea(a) {
    if (typeof _normAreaKey === 'function') return _normAreaKey(a);
    return String(a || '').trim().toLowerCase();
  }

  // codigo    (opcional) → salta el buscador y abre esa clienta directo.
  // areaFiltro(opcional) → el historial de visitas se filtra por esa área.
  // SIN argumentos el comportamiento es idéntico al de siempre: es como lo
  // sigue llamando Mikaela desde su menú.
  async function abrirHistorialServicios(codigo, areaFiltro) {
    _histAreaFiltro = String(areaFiltro || '');
    show('historialClienta');
    const inp = document.getElementById('histBuscarInput');
    if (inp) inp.value = '';
    const perfil = document.getElementById('histPerfil');
    perfil.style.display = 'none'; perfil.innerHTML = '';
    const res = document.getElementById('histResultados');
    res.innerHTML = '<div style="text-align:center;padding:16px;color:var(--ink-faint);font-size:13px;">⏳ Cargando clientas…</div>';
    try {
      const r = await apiGet('getClientas');
      window._histClientas = (r && r.clientas) ? r.clientas : [];
      res.innerHTML = '<div style="text-align:center;padding:16px;color:var(--ink-faint);font-size:13px;">Escribí un nombre para buscar.</div>';
      // Con código: se abre esa clienta sin pasar por el buscador. La lista de
      // clientas se carga igual, para que el buscador siga sirviendo si después
      // quiere mirar a otra.
      if (codigo) { histSeleccionarClienta(String(codigo)); }
    } catch(e) {
      res.innerHTML = '<div style="text-align:center;padding:16px;color:var(--danger,#e53);font-size:13px;">Error al cargar clientas.</div>';
    }
  }
  window.abrirHistorialServicios = abrirHistorialServicios;

  // Quita el filtro y repinta la MISMA clienta. No vuelve al buscador.
  function _histQuitarFiltroArea() {
    _histAreaFiltro = '';
    var cod = window._histCodigoActual || '';
    if (cod) histSeleccionarClienta(cod);
  }
  window._histQuitarFiltroArea = _histQuitarFiltroArea;
  function _histEsc(v) {
    return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function histFiltrarClientas(q) {
    const res = document.getElementById('histResultados');
    const lista = window._histClientas || [];
    q = String(q || '').trim().toLowerCase();
    document.getElementById('histPerfil').style.display = 'none';
    if (!q) { res.innerHTML = '<div style="text-align:center;padding:16px;color:var(--ink-faint);font-size:13px;">Escribí un nombre para buscar.</div>'; return; }
    const m = lista.filter(function(c){ return String(c.nombre||'').toLowerCase().includes(q) || String(c.codigo||'').toLowerCase().includes(q); }).slice(0, 25);
    if (!m.length) { res.innerHTML = '<div style="text-align:center;padding:16px;color:var(--ink-faint);font-size:13px;">Sin resultados.</div>'; return; }
    res.innerHTML = m.map(function(c){
      const ini = String(c.nombre||'?').split(' ').map(function(n){return n[0];}).join('').slice(0,2);
      const cod = String(c.codigo||'').replace(/'/g,'');
      return '<div onclick="histSeleccionarClienta(\'' + cod + '\')" class="card" style="margin-bottom:8px;padding:12px 14px;cursor:pointer;display:flex;align-items:center;gap:12px;">'
        + '<div class="client-avatar" style="flex-shrink:0;">' + ini + '</div>'
        + '<div style="flex:1;"><div style="font-weight:700;font-size:14px;">' + (c.nombre||'') + '</div>'
        + '<div style="font-size:11px;color:var(--ink-soft);">' + (c.codigo||'') + (c.ultimaVisita ? ' · última: ' + _histFecha(c.ultimaVisita) : '') + '</div></div>'
        + '<div style="color:var(--ink-faint);">›</div></div>';
    }).join('');
  }
  window.histFiltrarClientas = histFiltrarClientas;

  async function histSeleccionarClienta(codigo) {
    window._histCodigoActual = String(codigo || '');
    const perfil = document.getElementById('histPerfil');
    document.getElementById('histResultados').innerHTML = '';
    const inp = document.getElementById('histBuscarInput');
    if (inp) inp.value = '';
    perfil.style.display = 'block';
    perfil.innerHTML = '<div style="text-align:center;padding:20px;color:var(--ink-faint);font-size:13px;">⏳ Cargando historial…</div>';
    try {
      const r = await apiGet('getHistorialClienta', { codigo: codigo });
      if (!r || !r.success) { perfil.innerHTML = '<div class="card" style="padding:16px;color:var(--danger,#e53);">No se pudo cargar el historial.</div>'; return; }
      perfil.innerHTML = _histRenderPerfil(r);
    } catch(e) {
      perfil.innerHTML = '<div class="card" style="padding:16px;color:var(--danger,#e53);">Error de conexión.</div>';
    }
  }
  window.histSeleccionarClienta = histSeleccionarClienta;

  // ══════════════════════════════════════════════════════════════════
  // INC-PROMO-FICHA-CEJAS-PERMANENTES · DECISOR ÚNICO DE FICHA DE CEJAS
  // El problema: la rama promo empuja a slotServices el nombre GENÉRICO de la
  // promo ("Combo 4 EP"), no el del componente real ("Cejas efecto polvo
  // permanentes"), así que esSrvPigmento() nunca daba true para promos.
  // Este helper NO clasifica nombres — solo le entrega a esSrvPigmento() los
  // nombres REALES de los componentes que corresponden a la staff actual.
  // esSrvPigmento (nexserv-main-4.js) sigue siendo el único clasificador.
  // ══════════════════════════════════════════════════════════════════

  // Área de cejas a efectos de ESTA ficha. Deliberadamente acotado: no es un
  // mapeador general de áreas, solo responde "¿este componente es de cejas?".
  const _FICHA_CEJAS_TOKENS = ['ceja', 'cejas', 'depilacion', 'pigment', 'brow'];
  function _fcNorm(v) {
    return String(v == null ? '' : v).toLowerCase()
      .replace(/[áà]/g, 'a').replace(/[éè]/g, 'e').replace(/[íì]/g, 'i')
      .replace(/[óò]/g, 'o').replace(/[úù]/g, 'u').replace(/ñ/g, 'n')
      .replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function _fcEsAreaCejas(txt) {
    const n = _fcNorm(txt);
    if (n === '') return false;
    return _FICHA_CEJAS_TOKENS.some(function (t) { return n.indexOf(t) !== -1; });
  }

  // Construye la lista de componentes candidatos SIN modificar el ticket.
  // Prioridad factual: lo que el ticket ya resolvió gana sobre el catálogo.
  //   A. serviciosDetalle[]           (componentes reales del ticket)
  //   B. slotServices[] con nombre real (≠ nombre de la promo) — respeta TM
  //   C. promoFull.division[]         (catálogo estructurado: servicio + area)
  //   D. promoFull.services           (catálogo en texto plano, sin área)
  //   E. slotServices[] tal cual      (fallback)
  // Devuelve [{ nombre, area, staff, conArea }]. Función pura.
  function _fichaCejasComponentes(opts) {
    opts = opts || {};
    const promoFull = opts.promoFull || null;
    const promoName = _fcNorm(promoFull && promoFull.name);
    const slotSvcs = opts.slotServices || [];
    const detalle = opts.serviciosDetalle || [];

    // A ── componentes reales del ticket
    const desdeDetalle = detalle.map(function (sd) {
      return {
        nombre: String(sd.servicio || sd.nombre || sd.name || ''),
        area: String(sd.area || ''),
        staff: String(sd.staff || ''),
        conArea: !!sd.area
      };
    }).filter(function (c) { return c.nombre !== ''; });
    if (desdeDetalle.length) return desdeDetalle;

    // B ── el slot ya trae nombres reales (p. ej. reconstruido desde TM):
    // se respetan tal cual, sin volver a traer componentes del catálogo.
    const slotReales = slotSvcs.map(function (sv) {
      return {
        nombre: String(sv.name || ''),
        area: String(sv.area || ''),
        staff: '',
        conArea: !!sv.area
      };
    }).filter(function (c) {
      return c.nombre !== '' && (!promoName || _fcNorm(c.nombre) !== promoName);
    });
    if (slotReales.length) return slotReales;

    // C ── catálogo estructurado: division[] = { area, servicio, monto, realArea }
    if (promoFull && Array.isArray(promoFull.division) && promoFull.division.length) {
      const desdeDivision = promoFull.division.map(function (d) {
        return {
          nombre: String(d.servicio || d.service || d.nombre || ''),
          area: String(d.realArea || d.area || ''),
          staff: String(d.staff || ''),
          conArea: !!(d.realArea || d.area)
        };
      }).filter(function (c) { return c.nombre !== ''; });
      if (desdeDivision.length) return desdeDivision;
    }

    // D ── catálogo en texto plano. `services` es un STRING (backend: servicios),
    // no un array: acá el parsing es inevitable. Sin área por componente, así
    // que la decisión queda gobernada solo por el gate de user.area.
    if (promoFull && typeof promoFull.services === 'string' && promoFull.services.trim() !== '') {
      const desdeTexto = promoFull.services.split(/[+,;·|\n]/)
        .map(function (t) { return String(t).trim(); })
        .filter(function (t) { return t !== ''; })
        .map(function (t) { return { nombre: t, area: '', staff: '', conArea: false }; });
      if (desdeTexto.length) return desdeTexto;
    }

    // E ── fallback
    return slotSvcs.map(function (sv) {
      return { nombre: String(sv.name || ''), area: String(sv.area || ''), staff: '', conArea: !!sv.area };
    }).filter(function (c) { return c.nombre !== ''; });
  }

  // Decisor único. Solo devuelve boolean: NO abre ningún modal ni ficha.
  function _ticketTienePigmentoParaStaffActual(opts) {
    opts = opts || {};
    const user = opts.user || window.currentUser;
    // Gate mínimo existente, sin cambios: solo staff de cejas.
    if (!user || !String(user.area || '').toLowerCase().includes('ceja')) return false;
    if (typeof esSrvPigmento !== 'function') return false;

    const yo = _fcNorm(user.name);
    const candidatos = _fichaCejasComponentes(opts).filter(function (c) {
      // Si el componente trae staff, manda la staff (no se deduce por texto).
      if (c.staff && _fcNorm(c.staff) !== '') return _fcNorm(c.staff) === yo;
      // Si trae área, debe ser un componente de cejas.
      if (c.conArea) return _fcEsAreaCejas(c.area);
      // Sin metadata de área: no se inventa; decide el gate de user.area.
      return true;
    });

    return candidatos.some(function (c) { return esSrvPigmento(c.nombre); });
  }
  window._fichaCejasComponentes = _fichaCejasComponentes;
  window._ticketTienePigmentoParaStaffActual = _ticketTienePigmentoParaStaffActual;

  // ══════════════════════════════════════════════════════════════════
  // COLA STAFF COMPARTIDA — INC-LATENCIA-TICKET-STAFF
  // Fuente canónica: apiGet('getListaEspera') (ruta operativa PROD legacy).
  // NO usa getTableroLineas ni LineaService.obtenerListaEspera (contrato
  // LINEAS→legacy roto, incidente separado). Solo lectura: no escribe,
  // no cambia estados, no ejecuta acciones comerciales.
  // ══════════════════════════════════════════════════════════════════
  window._staffQueueState = window._staffQueueState || { data: [], raw: [], ts: 0, inFlight: null };
  const STAFF_QUEUE_FRESCA_MS = 1000;   // solo para colapsar la MISMA ráfaga
  const FREC_FRESCA_MS = 60000;         // estrellas: cambian muy poco

  function _staffQueueMapear(cruda) {
    return (cruda || []).map(w => {
          const areaRaw = String(w.area || '').toLowerCase();
          const areaMap = { 'cejas': 'cejas', 'depilación': 'depilacion', 'depilacion': 'depilacion', 'pestañas': 'pestanas', 'pestanas': 'pestanas', 'facial': 'facial', 'lifting / retiro': 'retiro_lifting', 'pestañas/cejas': 'retiro_lifting', 'retiro_lifting': 'retiro_lifting' };
          return {
            id: w.id,
            code: w.codigo,
            name: w.nombre,
            service: w.servicio,
            area: areaMap[areaRaw] || areaRaw,
            priority: String(w.prioridad || 'normal').toLowerCase(),
            waiting: w.horaLlegada || '?',
            obs: w.observaciones || '',
            isTop: String(w.esTop || '').toLowerCase().includes('sí'),
            asignadaA: w.asignadaA || '',
            // INC-COLA-STAFF-02 · campos preservados: los filtros deben trabajar
            // con el item real, no con un objeto mutilado.
             tomadaPor: w.tomadaPor || '',
             estado: w.estado || '',
             status: w.status || '',
             fuente: w.fuente || '',
             lineaId: w.lineaId || w.linea_id || '',
             idEspera: w.idEspera || w.id || '',
             ticketRef: w.ticketRef || '',
             grupoPromoId: w.grupoPromoId || '',
             areaIdx: (w.areaIdx === undefined || w.areaIdx === null) ? '' : w.areaIdx,
            tipo: w.tipo || '',
            promoNombre: w.promoNombre || '',
            precioPromo: w.precioPromo || '',
            precioRegular: w.precioRegular || '',
            total: w.total || 0,
            secuencia: w.secuencia || [],
            promasExtra: w.promasExtra || [],
            destinataria: w.destinataria || '',
              promoMultiPreTake: w.promoMultiPreTake === true,
            // INC-SP-PRESEL · el mapeo anterior descartaba serviciosDetalle y
            // componentes, así que window._takingData llegaba al modal SIN la
            // identidad de las líneas (linea_id). Con fuente='LineasNativo' eso
            // disparaba el fail-closed de A6 ("No se pudieron identificar los
            // servicios de este ticket") y la staff no podía tomar el ticket.
            // El backend YA los envía en el mismo _cardItem que trae asignadaA,
            // fuente y promasExtra (NexServ_AppsScript.js:545 y :555); solo
            // había que dejar de mutilarlos aquí.
            serviciosDetalle: w.serviciosDetalle || null,
            componentes: w.componentes || [],
            componentesEsperando: w.componentesEsperando,
            tieneComponentesSinAsignar: w.tieneComponentesSinAsignar
          };
        });
  }

  // ══════════════════════════════════════════════════════════════════
  // INC-COLA-STAFF-02 · CLASIFICADOR ÚNICO DE PERTENENCIA Y ESTADO
  // Una sola interpretación para waitList, "Por empezar" y badges.
  // No hay lógica especial de TM: getListaEspera ya expone únicamente el
  // item de la próxima área/slot con su staff, y la regla se aplica sobre
  // ESE item, no sobre el ticket madre.
  // ══════════════════════════════════════════════════════════════════
  function _nsNorm(v) {
    return String(v == null ? '' : v).trim().toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ');
  }

  // Estados en los que un item YA NO es tomable por la staff.
  const STAFF_ESTADOS_NO_TOMABLES = [
    'en servicio', 'por verificar', 'por cobrar', 'completada', 'completado',
    'cobrada', 'cobrado', 'cancelado', 'cancelada', 'anulado', 'anulada', 'finalizada', 'finalizado'
  ];

  function _staffQueueEsTomable(w) {
    const est = _nsNorm(w && (w.estado || w.status));
    // Estado vacío: se preserva el comportamiento actual — si getListaEspera
    // lo entregó, es elegible. No se inventan estados nuevos.
    if (est === '') return true;
    return STAFF_ESTADOS_NO_TOMABLES.indexOf(est) === -1;
  }

  // A. asignadaA con valor  → SOLO esa staff.
  // B. tomadaPor NUNCA amplía ni sobreescribe una asignación explícita.
  // C. asignadaA vacío      → tomadaPor como fallback legacy.
  // D. ambos vacíos         → de nadie (modelo centralizado).
  // ── R.5 · DETECTOR DE FUENTE NATIVA (literal DEV) ───────────────────────────
  // Copiado literalmente del DEV aprobado. Es la ÚNICA verdad de "este slot es
  // un ticket nativo LINEAS", y decide por fuente real — nunca por prefijo SN-.
  function _fuenteEsNativa(a) {
    if (!a) return false;
    var fr = String(a.fuenteReal || '').toUpperCase();
    if (fr === 'LINEAS') return true;
    if (fr === 'LEGACY' || fr === 'DESCONOCIDA') return false;  // canónico y explícito: no adivinar
    return String(a.fuente || '') === 'LineasNativo';
  }

  // ── ¿el slot corresponde a un ticket nativo LINEAS? ──────────────────────────
  // Se consulta desde varios puntos y NO puede depender de una sola fuente: el
  // slot se puebla por dos caminos distintos (loadStaffHome y el de TOMAR), y si
  // la detección falla el sistema cae al flujo legacy — que fue exactamente lo
  // que hacía reaparecer la segunda confirmación con la promo completa sumada
  // encima ($25 seleccionados + $40 de la promo = $65).
  // Se mira, en orden: la atención persistida del slot, el flag sellado al
  // tomar, y el objeto de toma todavía en memoria.
  function _esSlotNativoLineas(slot) {
    try {
      const _a = (slot === 1) ? window._as1Aten : window._as2Aten;
      if (_fuenteEsNativa(_a)) return true;
      const _f = (slot === 1) ? window._as1EsNativo : window._as2EsNativo;
      if (_f === true) return true;
      if (_fuenteEsNativa(window._takingData)) return true;
    } catch (e) {}
    return false;
  }

  // Se expone para nexserv-main-4.js, que necesita la MISMA verdad de "este slot
  // es nativo" y vive en otro archivo. Se expone la funcion en vez de duplicar
  // su logica: es monotona (una vez true no vuelve a false salvo cambio de
  // ticket) y esa monotonia es justamente lo que evita que una relectura tardia
  // de getAtenciones con fuente DESCONOCIDA invierta el criterio despues de que
  // la rama nativa ya pinto.
  window._esSlotNativoLineas = _esSlotNativoLineas;

  function _staffQueueEsMia(w, user) {
    if (!w || !user) return false;
    const yo = _nsNorm(user.name);
    if (yo === '') return false;
    const asignada = String((w.asignadaA == null ? '' : w.asignadaA)).trim();
    const dueno = asignada !== '' ? asignada
                : String((w.tomadaPor == null ? '' : w.tomadaPor)).trim();
    if (dueno !== '') return dueno.split(',').some(function (n) { return _nsNorm(n) === yo; });
    // Routing fallback only for an unowned native promo with multiple components.
    if (!w.promoMultiPreTake) return false;
    return _nsNorm(w.destinataria) === yo;
  }
  window._staffQueueEsMia = _staffQueueEsMia;
  window._staffQueueEsTomable = _staffQueueEsTomable;

  function _staffQueueMias(lista, user) {
    return (lista || []).filter(function (w) {
      return _staffQueueEsTomable(w) && _staffQueueEsMia(w, user);
    });
  }

  function _staffQueueBadges(mias, total) {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('waitCountMy', mias);
    set('waitCountAll', total);
    set('navBadge', mias);
    set('navBadge2', mias);
    const ps = document.getElementById('pendingStat');
    const psv = ps && ps.querySelector ? ps.querySelector('.value') : null;
    if (psv) psv.textContent = mias;
  }

  // Refresco de cola INDEPENDIENTE DE LA PANTALLA ACTIVA.
  // Deduplicación: promesa en vuelo compartida + ventana de frescura corta.
  async function refreshStaffQueue(origen, opts) {
    opts = opts || {};
    const user = window.currentUser;
    if (!user || user.role !== 'staff') return [];
    const st = window._staffQueueState;
    const ahora = Date.now();

    if (!opts.forzar && st.ts && (ahora - st.ts) < STAFF_QUEUE_FRESCA_MS) {
      // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
      try { if (typeof window._nexLat === 'function') window._nexLat('QUEUE_CACHE_HIT', { origen: origen, edadMs: ahora - st.ts, items: st.data.length }); } catch (e) {}
      // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
      return st.data;
    }
    if (st.inFlight) {
      if (!opts.forzar) return st.inFlight;
      if (st.refrescoPendiente) return st.refrescoPendiente;
      st.refrescoPendiente = st.inFlight
        .catch(function () { return st.data; })
        .then(function () {
          st.refrescoPendiente = null;
          return refreshStaffQueue(origen + '+post', { forzar: true });
        });
      return st.refrescoPendiente;
    }

    st.inFlight = (async () => {
      const _t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      try {
        // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
        try { if (typeof window._nexLat === 'function') window._nexLat('QUEUE_REQUEST', { origen: origen }); } catch (e) {}
        // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
        const result = await apiGet('getTableroLineas');
        const cruda = result && result.success ? [].concat(
          result.cola || [], result.en_servicio || [], result.por_verificar || [],
          result.completado || [], result.cobrado || []) : [];
        // ── PRE-TAKE DE MADRE NATIVA MULTICOMPONENTE ──────────────────────
        // ANTES este conteo exigía esPromo=true Y grupoPromoId no vacío, así
        // que solo veía promos. Una madre multi nativa con componentes
        // NORMALES (esPromo=no, grupoPromoId='') nunca entraba, y sus líneas
        // sin staff quedaban invisibles para la destinataria: en SN-9282 Rosa
        // recibió solo L-4072 (que ya tenía su nombre) y nunca vio L-4073.
        // Como consecuencia, "Yo sigo" tampoco podía resolver _sigId.
        //
        // IDENTIDAD DE LA MADRE = ticketRef, Y NADA MÁS.
        // grupoPromoId NO crea otra madre: una clienta es UNA tarjeta. Usar
        // ticketRef|grupoPromoId partiría una madre MIXTA en varias tarjetas
        //   SN-XXXX|      → los normales
        //   SN-XXXX|GP-A  → la promo A
        //   SN-XXXX|GP-B  → la promo B
        // y la staff vería tres clientas donde hay una.
        // El grupoPromoId se conserva POR COMPONENTE dentro de serviciosDetalle,
        // que es donde hace falta para no perder la identidad de cada ocurrencia
        // promo. Madres distintas nunca se mezclan porque difiere el ticketRef.
        const _madreMultiCounts = {};
        cruda.forEach(function (w) {
          const _refMadre = String(w.ticketRef || '').trim();
          if (!_refMadre) return;                       // sin madre no hay grupo
          _madreMultiCounts[_refMadre] = (_madreMultiCounts[_refMadre] || 0) + 1;
        });
        const crudaAdaptada = cruda.map(function (w) {
            const _refAdaptada = String(w.ticketRef || '').trim();
            const _grupoAdaptada = String(w.grupoPromoId || '').trim();
            const _esPromoAdaptada = w.esPromo === true || String(w.esPromo || '').toLowerCase() === 'si';
            // El flag ya NO significa "promo multicomponente pre-take" sino
            // "madre nativa con varios componentes pendientes, ofrecible a su
            // destinataria antes de tomar". No decide por esPromo ni exige
            // grupoPromoId. Se conserva el nombre promoMultiPreTake porque es
            // la clave que consumen _staffQueueEsMia y la agrupación; cambiarlo
            // obligaría a tocar código fuera del alcance autorizado.
            const _promoMultiPreTake = !!_refAdaptada &&
              (_madreMultiCounts[_refAdaptada] || 0) >= 2;
            return {
             id: w.id || '',
            idEspera: w.ticketRef || w.promoRef || w.id || '',
            ticketRef: w.ticketRef || '',
            codigo: w.codigo || '',
            nombre: w.cliente || '',
            servicio: w.servicio || '',
            area: w.area || '',
            estado: w.estado || '',
             // FIX A · La staff real de la linea se conserva ademas de sus dos
             // proyecciones. El constructor de la tarjeta madre (mas abajo) lee
             // part.staff para resolver la titularidad; sin esta clave devolvia
             // undefined y la madre nacia sin duena.
             staff: w.staff || '',
             tomadaPor: w.staff || '',
             asignadaA: w.staff || '',
             fuente: w.fuente || (w.ticketRef && w.id ? 'LineasNativo' : ''),
             lineaId: w.lineaId || w.id || '',
            total: Number(w.monto || 0),
            promoNombre: w.esPromo ? (w.servicio || '') : '',
            // IDENTIDAD DE OCURRENCIA PROMO — se propagan aunque la tarjeta
            // madre agrupe por ticketRef. Sin estas dos claves, _details las
            // leía como undefined y el grupo promo se perdía al armar la
            // tarjeta: cada componente quedaba sin saber a qué promo pertenece.
            grupoPromoId: _grupoAdaptada,
            esPromo: _esPromoAdaptada,
            prioridad: 'normal',
             observaciones: w.obs || '',
            destinataria: w.destinataria || '',
            promoMultiPreTake: _promoMultiPreTake,
            serviciosDetalle: w.serviciosDetalle || [{ id: w.id || '', lineaId: w.id || '', servicio: w.servicio || '', area: w.area || '', monto: Number(w.monto || 0), estado: w.estado || '', staff: w.staff || '' }]
          };
        });
        const _queueGroups = Object.create(null);
        const _queueSingles = [];
        crudaAdaptada.forEach(function (w) {
          if (!w.promoMultiPreTake) {
            _queueSingles.push(w);
            return;
          }
          // Clave de la tarjeta madre: SOLO ticketRef (ver nota del conteo).
          const _groupKey = String(w.ticketRef || '').trim();
          if (_groupKey === '') {
            _queueSingles.push(w);
            return;
          }
          if (!_queueGroups[_groupKey]) _queueGroups[_groupKey] = [];
          _queueGroups[_groupKey].push(w);
        });
        const _queueMotherCards = [];
        Object.keys(_queueGroups).forEach(function (_groupKey) {
          const _parts = _queueGroups[_groupKey];
          if (_parts.length < 2) {
            _queueSingles.push(_parts[0]);
            return;
          }
          const _first = _parts[0];
          const _operationalParts = _parts.filter(function (part) {
            const _state = String(part.estado || '').toLowerCase();
            return _state === 'esperando' || _state === 'en servicio' || _state === 'en_servicio';
          });
          const _motherState = _parts.some(function (part) {
            const _state = String(part.estado || '').toLowerCase();
            return _state === 'en servicio' || _state === 'en_servicio';
          }) ? 'en servicio' : _parts.some(function (part) {
            return String(part.estado || '').toLowerCase() === 'esperando';
          }) ? 'esperando' : _first.estado;
          const _owners = [];
          _operationalParts.forEach(function (part) {
            const _owner = String(part.staff || '').trim();
            if (_owner && _owners.indexOf(_owner) === -1) _owners.push(_owner);
          });
          const _details = _parts.map(function (part) {
            const _lineId = String(part.lineaId || part.id || '').trim();
            const _owner = String(part.staff || '').trim();
            return {
              id: _lineId,
              lineaId: _lineId,
              servicio: part.servicio || '',
              area: part.area || '',
              monto: Number(part.total || part.monto || 0),
              estado: part.estado || '',
              staff: _owner,
              // Identidad por componente: el grupo promo y la marca esPromo
              // viajan en el detalle aunque la madre sea una sola tarjeta.
              grupoPromoId: part.grupoPromoId || '',
              esPromo: part.esPromo === true || String(part.esPromo || '').toLowerCase() === 'si',
              ticketRef: part.ticketRef || ''
            };
          });
          _queueMotherCards.push(Object.assign({}, _first, {
            id: _first.ticketRef || _first.id,
            idEspera: _first.ticketRef || _first.id,
            servicio: String(_first.servicio || '').split(' (')[0],
            lineaId: _details[0].lineaId,
            estado: _motherState,
            status: _motherState,
            asignadaA: _owners.join(', '),
            tomadaPor: _owners.join(', '),
            serviciosDetalle: _details,
            promoMultiPreTake: true
          }));
        });
        const listaParaStaff = _staffQueueMapear(_queueSingles.concat(_queueMotherCards));
        st.raw = crudaAdaptada;
        st.data = listaParaStaff;
        st.ts = Date.now();
        window._listaEsperaCache = st.data;
        const _mias = _staffQueueMias(st.data, user).length;
        _staffQueueBadges(_mias, st.data.length);
        // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME — solo conteos, jamás nombres
        try {
          if (typeof window._nexLat === 'function') {
            const _t = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
            const _n = x => String(x || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            window._nexLat('QUEUE_RESPONSE', {
              origen: origen,
              duracionMs: Math.round(_t - _t0),
              ok: !!(result && result.success),
              totalItems: cruda.length,
              assignedToCurrentUserCount: _mias,
              mias: _mias,
              trimmedCaseInsensitiveMatchCount: _mias
            });
          }
        } catch (e) {}
        // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
        return st.data;
      } catch (err) {
        console.warn('[refreshStaffQueue]', err && err.message);
        return st.data;               // conserva lo último bueno
      } finally {
        st.inFlight = null;
      }
    })();
    return st.inFlight;
  }
  window.refreshStaffQueue = refreshStaffQueue;
  window._staffQueueMias = _staffQueueMias;

  // Estrellas de clienta frecuente: BEST-EFFORT, fuera del camino crítico.
  // Nunca bloquea la aparición del ticket; si falla, la cola se ve igual.
  function _cargarFrecuentesBestEffort(alLlegar) {
    const ahora = Date.now();
    if (window._frecMapaTs && (ahora - window._frecMapaTs) < FREC_FRESCA_MS) return;
    if (window._frecInFlight) return;
    window._frecInFlight = true;
    // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
    const _tF = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    try { if (typeof window._nexLat === 'function') window._nexLat('T3A FRECUENTES_REQUEST', {}); } catch (e) {}
    // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
    apiGet('getClientasFrecuentes').then(fr => {
      if (fr && fr.success) { window._frecMapa = fr.mapa || {}; window._frecMapaTs = Date.now(); }
      // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
      try {
        if (typeof window._nexLat === 'function') {
          const _t = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
          window._nexLat('T3B FRECUENTES_RESPONSE', { duracionMs: Math.round(_t - _tF), ok: !!(fr && fr.success) });
        }
      } catch (e) {}
      // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
      try { if (typeof alLlegar === 'function') alLlegar(); } catch (e) {}
    }).catch(() => {}).then(() => { window._frecInFlight = false; });
  }

  // Solo presentación: oculta metadata técnica NATIVE al
  // pintar la tarjeta Staff. No muta el dato original.
  // ── LIMPIEZA DE MARCADORES · UN SOLO LIMPIADOR ──────────────────────────────
  // ANTES había DOS limpiadores en este mismo archivo con el mismo propósito y
  // distinto alcance: éste solo filtraba [NATIVE_*] y _limpiarObsInterna
  // filtraba además [PROMO_NOMBRE:…], [paralelo…], [promo …] y _completedAreas.
  // Por eso la tarjeta de lista de espera mostraba crudo
  // "[PROMO_NOMBRE:Combo 3 Brow]" a la staff (visto en PROD el 11/09/2026).
  //
  // Se elimina el regex duplicado y se delega en el limpiador que ya existe.
  // No se crea un segundo regex, no se cambia cómo se guardan las
  // observaciones y no se borra nada en el backend: los marcadores siguen
  // intactos en la hoja y Central los sigue viendo. Esto es SOLO presentación.
  //
  // _limpiarObsInterna es una declaración de función del mismo ámbito, así que
  // está disponible por hoisting aunque se defina más abajo en el archivo.
  function _obsVisibleStaff(s) {
    if (typeof _limpiarObsInterna === 'function') return _limpiarObsInterna(s);
    return String(s == null ? '' : s).trim();   // salvaguarda, nunca debería usarse
  }

  function _renderWaitListDOM(content, myList) {
    // INC-COLA-STAFF-02 · el índice se reconstruye DESDE CERO en cada render.
    // Antes solo se sobreescribían las posiciones nuevas, dejando residuos de
    // renders anteriores (clienta ya cobrada seguía seleccionable por índice).
    window._waitListData = {};
    const priBadge = {
      'especial': '<span class="priority-badge especial">🔴 Especial</span>',
      'tiempo': '<span class="priority-badge tiempo">🟡 Con tiempo</span>',
      'normal': '<span class="priority-badge normal">🟢 Normal</span>',
    };
    content.innerHTML = myList.map((w, idx) => {
      // Guardar en objeto global (índice ya reiniciado arriba)
      window._waitListData[idx] = w;
      
      return `
      <div class="waitlist-card priority-${w.priority} ${w.isTop ? 'is-top' : ''}">
        <div class="waitlist-top">
          <div class="waitlist-client">
            <div class="waitlist-code">${w.code} · llegó ${w.waiting}</div>
            <div class="waitlist-name">${clienteDisplay(w.name, w.code)}${estrellasFrecuente(w.code)}${w.isTop ? ' <span class="top-star">⭐ TOP</span>' : ''}${w.asignadaA ? ' <span style="background: var(--accent-bg); color: var(--accent); font-size: 10px; padding: 2px 8px; border-radius: 100px; font-weight: 700; margin-left: 6px;">Asignada directamente</span>' : ''}</div>
          </div>
          ${priBadge[w.priority] || priBadge['normal']}
        </div>
        <div class="waitlist-service"><strong>${w.service}</strong></div>
        ${w.isTop ? '<div class="top-paciencia">⭐ Cliente frecuente. Brindale el trato premium habitual.</div>' : ''}
        ${(function() {
          var obs = _obsVisibleStaff(w.obs || '');
          var parts = obs.split('|');
          var compPart = parts.find(function(p){ return p.indexOf('✅') >= 0; });
          if (compPart) {
            var clean = _obsVisibleStaff(compPart)
              .replace(/_completedAreas:[^|]*/,'')
              .trim();
            return '<div style="display:flex;align-items:center;gap:6px;margin-top:5px;padding:5px 10px;background:var(--success-bg);border-radius:8px;">'
              + '<span style="font-size:12px;">✅</span>'
              + '<span style="font-size:11px;color:var(--success);font-weight:700;">' + clean + '</span>'
              + '</div>';
          }
          return obs ? '<div class="waitlist-obs">📝 ' + obs + '</div>' : '';
        })()}
        <div class="waitlist-actions">
          <button class="btn-take" onclick='openTake(${idx})'>Tomar clienta</button>
        </div>
      </div>
    `;
    }).join('');
  }

  async function renderWaitList() {
    const user = window.currentUser;
    if (!user || user.role !== 'staff') return;
    // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
    const _LAT = (typeof window._nexLat === 'function') ? window._nexLat : function(){};
    _LAT('T3 WAITLIST_START', {});
    // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME

    const content = document.getElementById('waitListContent');
    if (!content) return;
    const st = window._staffQueueState;
    const hayColaFresca = st.ts && (Date.now() - st.ts) < STAFF_QUEUE_FRESCA_MS;
    if (!hayColaFresca && !st.data.length) {
      content.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--ink-faint); font-size: 13px;">⏳ Cargando lista...</div>';
    }

    // Camino crítico: SOLO la cola. Reutiliza la ya refrescada por FCM/focus.
    const lista = await refreshStaffQueue('waitList');
    const myList = _staffQueueMias(lista, user);
    _staffQueueBadges(myList.length, lista.length);

    // INC-COLA-STAFF-02 · token de render: un callback tardío de frecuentes
    // no puede repintar una lista vieja encima de una nueva.
    window._waitListRenderGen = (window._waitListRenderGen || 0) + 1;
    const _miGen = window._waitListRenderGen;

    // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
    _LAT('T6 FILTER_DONE', { total: lista.length, mias: myList.length });
    // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME

    if (myList.length === 0) {
      content.innerHTML = '<div class="card" style="text-align: center; padding: 40px 20px; color: var(--ink-faint);"><div style="font-size: 40px; margin-bottom: 8px;">✨</div><div>No hay clientas esperando para tu área</div></div>';
      window._waitListData = {};   // INC-COLA-STAFF-02 · sin residuos del render anterior
      _cargarFrecuentesBestEffort(null);
      // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
      _LAT('QUEUE_RENDER', { tarjetas: 0 });
      // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
      return;
    }

    const priOrder = { 'tiempo': 0, 'normal': 1, 'especial': 2 };
    myList.sort((a, b) => (priOrder[a.priority] || 1) - (priOrder[b.priority] || 1));

    _renderWaitListDOM(content, myList);
    // TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME
    _LAT('T7 DOM_DONE', {
      tarjetasRenderizadas: myList.length,
      nodos: content.querySelectorAll ? content.querySelectorAll('.waitlist-card').length : -1
    });
    _LAT('QUEUE_RENDER', { tarjetas: myList.length });
    // /TEMP INC-LATENCIA-TICKET-STAFF-RUNTIME

    // Estrellas después: si llegan, se repinta solo el DOM (cero lecturas de cola).
    _cargarFrecuentesBestEffort(function () {
      // INC-COLA-STAFF-02 · solo repinta si NADIE renderizó después (no se
      // cancela la petición; solo se descarta el repaint stale).
      if (_miGen !== window._waitListRenderGen) return;
      const sigueActiva = document.getElementById('waitList');
      if (sigueActiva && sigueActiva.classList.contains('active')) _renderWaitListDOM(content, myList);
    });
  }

  // INC-COLA-STAFF-02 · limpia TODO el estado de toma anterior. Sin esto,
  // una clienta ya terminada seguía viva en las globales y podía filtrarse
  // a la siguiente toma.
  function _resetTakingState() {
    window._takingData = null;
    window._takingId = '';
    window._takingClient = '';
    window._takingClientCode = '';
    window._takingService = '';
    window._takingTicketRef = '';
    window._takingLineaId = '';
  }
  window._resetTakingState = _resetTakingState;

  function openTake(idx) {
    // INC-COLA-STAFF-02 · nunca arrastrar la selección anterior.
    _resetTakingState();

    const w = window._waitListData ? window._waitListData[idx] : null;
    if (!w) { alert('Error: no se encontró la clienta'); return; }

    // Bloquear si está asignada a otra staff
    const user = window.currentUser;
    if (w.asignadaA && w.asignadaA.trim() !== '' && w.asignadaA !== (user?.name || '')) {
      alert('⚠️ Esta clienta está asignada directamente a ' + w.asignadaA + '. Solo ella puede tomarla.');
      return;
    }
    // INC-COLA-STAFF-02 · defensa frontend con el MISMO clasificador de la
    // lista. Sin request adicional: no es fuente de verdad, solo evita actuar
    // sobre una tarjeta stale.
    if (!_staffQueueEsMia(w, user)) {
      alert('⚠️ Esta clienta ya no está asignada a vos. Actualizá la lista.');
      return;
    }
    if (!_staffQueueEsTomable(w)) {
      alert('⚠️ Esta clienta ya no está disponible para tomar. Actualizá la lista.');
      return;
    }

    window._takingData = w;
    const _nativeIdentityTake = String(w.fuente || '') === 'LineasNativo'
      && String(w.ticketRef || '').trim() !== ''
      && String(w.lineaId || '').trim() !== '';
    window._takingId = _nativeIdentityTake ? String(w.ticketRef).trim() : w.id;
    window._takingTicketRef = _nativeIdentityTake ? String(w.ticketRef).trim() : '';
    window._takingLineaId = _nativeIdentityTake ? String(w.lineaId).trim() : '';
    window._takingClient = w.name;
    window._takingClientCode = w.codigo || w.code || '';
    window._takingService = w.service;
    
    const topPart = w.isTop ? ' <span class="top-star">⭐ TOP</span>' : '';
    let _svcDisplay4 = String(w.service || '');
    if (_svcDisplay4.trim().startsWith('{')) {
      try { _svcDisplay4 = JSON.parse(_svcDisplay4).nombre || _svcDisplay4; }
      catch(e) { const m4 = _svcDisplay4.match(/"nombre"\s*:\s*"([^"]+)"/); if (m4) _svcDisplay4 = m4[1]; }
    }
    document.getElementById('takeText').innerHTML = `Vas a tomar a <strong>${clienteDisplay(w.name, w.code)}</strong>${topPart}<br>para <strong>${_svcDisplay4}</strong>.<br>Se registrará la hora automáticamente.`;

    const splitEl = document.getElementById('takeDepiSplit');
    const normalEl = document.getElementById('takeNormal');

    // ── TICKET MULTI (TM-): mostrar solo el área de esta staff, botón simple ──
    if (w.id && String(w.id).startsWith('TM-')) {
      const areaLabels3 = { cejas:'<svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M11.4,12.2l-6.5,2.4c-.9.3-2-.1-2.3-1.1l-.5-1.9c-.1-.3,0-.7.4-.8l8.4-2.7c1.7-.4,3.6-.3,5.3.2s2.3.9,3.2,1.6,1.8,1.8,2.4,2.9.1.6-.1.8-.5.2-.8,0c-2.7-2-6.3-2.6-9.5-1.5Z\"/></svg>', depilacion:'Depilación', pestanas:'Pestañas', facial:'Facial', retiro_lifting:'Lifting/Retiro' };
      const areaLabel3 = areaLabels3[String(w.area||'').toLowerCase()] || w.area || 'Servicio';
      document.getElementById('takeText').innerHTML =
        `Vas a tomar a <strong>${clienteDisplay(w.name, w.code)}</strong>${topPart}<br>`
        + `Área: <strong>${areaLabel3}</strong> · <strong>${_svcDisplay4}</strong><br>`
        + `<span style="font-size:12px;color:var(--ink-soft);">Este es tu servicio asignado en el ticket multi.</span>`;
      splitEl.style.display = 'none';
      normalEl.style.display = 'block';
      document.getElementById('takeModal').classList.add('active');
      return;
    }
    // Formato: "[✅Lesly: Cejas $12] | Limpieza profunda"
    const servicioStr0 = String(w.service || '');
    const tieneHistorial = servicioStr0.includes('✅');

    if (tieneHistorial) {
      // Separar partes: completadas (entre []) vs pendiente (lo que sigue después)
      const partesCompletas = [];
      const regexCompleta = /\[✅([^\]]+)\]/g;
      let m;
      while ((m = regexCompleta.exec(servicioStr0)) !== null) {
        partesCompletas.push(m[1].trim()); // ej: "Lesly: Cejas $12"
      }
      // La parte pendiente es lo que viene después del último "]"
      const lastBracket = servicioStr0.lastIndexOf(']');
      const pendiente = lastBracket >= 0 ? servicioStr0.substring(lastBracket + 1).replace(/^\s*[|\-]\s*/, '').trim() : servicioStr0;
      // Área del ticket
      const areaLabel = String(w.area || 'Servicio');
      const areaLabels2 = { cejas:'<svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M11.4,12.2l-6.5,2.4c-.9.3-2-.1-2.3-1.1l-.5-1.9c-.1-.3,0-.7.4-.8l8.4-2.7c1.7-.4,3.6-.3,5.3.2s2.3.9,3.2,1.6,1.8,1.8,2.4,2.9.1.6-.1.8-.5.2-.8,0c-2.7-2-6.3-2.6-9.5-1.5Z\"/></svg>', depilacion:'Depilación', pestanas:'Pestañas', facial:'Facial', retiro_lifting:'Lifting/Retiro' };

      // Mostrar en el split: partes completadas (readonly) + pendiente (seleccionable)
      const items = [];
      partesCompletas.forEach(p => items.push({ nombre: p, precio: 0, checked: false, readonly: true, completado: true }));
      items.push({ nombre: areaLabels2[areaLabel] || pendiente || areaLabel, precio: Number(w.total) || 0, checked: true, readonly: false, completado: false });

      window._depiItems = items;
      splitEl.style.display = 'block';
      normalEl.style.display = 'none';
      renderDepiItems();
      document.getElementById('takeModal').classList.add('active');
      return;
    }


    // ── PLAN A · A6 — TICKET NATIVO LINEAS: componentes reales ──────────────
    // Para fuente 'LineasNativo' los ítems del modal son las LÍNEAS reales del
    // ticket, con su linea_id estable. Antes se caía siempre al splitter de
    // abajo, que parte el texto del servicio por '+' y ',' y adivina el precio
    // por coincidencia difusa en CATALOGO.depilacion: eso producía ítems SIN
    // identidad, y por eso la selección de la staff nunca podía viajar al
    // backend (confirmTake_ mandaba solo idListaEspera + chicaNombre y el motor
    // autoseleccionaba TODAS las candidatas). Causa de R3B.
    // Legacy conserva el splitter intacto, más abajo.
    const _esNativoLN = String(w.fuente || '') === 'LineasNativo';
    if (_esNativoLN) {
      const _sdNat = Array.isArray(w.serviciosDetalle) ? w.serviciosDetalle : [];
      const _elegiblesLN = _sdNat.filter(c => String(c.estado || '') === 'esperando');
      const _idsLN = _elegiblesLN.map(c => String(c.id || '').trim());
      // FAIL CLOSED: sin serviciosDetalle, sin id, o con ids duplicados NO se
      // ofrece selección. Nunca degradar a "sin identidad", porque un POST sin
      // componentesSeleccionados significa TOMAR TODAS.
      if (!_elegiblesLN.length || _idsLN.some(x => !x) || new Set(_idsLN).size !== _idsLN.length) {
        alert('No se pudieron identificar los servicios de este ticket. Actualizá la lista e intentá de nuevo.');
        return;
      }
      // ── COMPATIBILIDAD DE ÁREA ───────────────────────────────────────────
      // Una promo puede cruzar áreas (ej. cejas + pestañas). La staff solo puede
      // aceptar los componentes de SU familia: ofrecerle uno de otra área la
      // llevaría a tomar trabajo que no puede hacer, y el backend lo rechazaría
      // después con STAFF_INCOMPATIBLE_CON_AREA.
      // Autoridad: la misma que usa el selector de reasignación de Central
      // (_normAreaKey + STAFF_POR_AREA, nexserv-main-4.js) — no se inventa
      // clasificación nueva. Si no se puede resolver, NO se bloquea: fail-open
      // acá es correcto porque el backend valida igual antes de escribir.
      const _yoModal = String((window.currentUser && window.currentUser.name) || '').trim();
      const _puedoArea = function (areaComp) {
        try {
          if (typeof _normAreaKey !== 'function' || typeof STAFF_POR_AREA === 'undefined') return true;
          const k = _normAreaKey(String(areaComp || ''));
          const lista = (STAFF_POR_AREA && STAFF_POR_AREA[k]) || null;
          if (!lista || !lista.length) return true;   // área no resuelta → no bloquear
          return lista.some(n => String(n).trim().toLowerCase() === _yoModal.toLowerCase());
        } catch (e) { return true; }
      };
      window._depiItems = _elegiblesLN.map(c => {
        const _areaC = String(c.area || '');
        const _bloq  = !_puedoArea(_areaC);
        return {
          id: String(c.id).trim(),
          nombre: String(c.servicio || ''),
          area: _areaC,
          precio: Number(c.monto || 0),
          estado: String(c.estado || ''),
          staff: String(c.staff || ''),
          bloqueado: _bloq,          // otra área: no seleccionable
          checked: !_bloq,           // los bloqueados arrancan desmarcados
          esNativo: true
        };
      });
      // Si NINGUNO es de su área, no hay nada que ofrecerle.
      if (window._depiItems.every(it => it.bloqueado)) {
        alert('Los servicios de este ticket no son de tu área. Avisá a Mikaela para que lo asigne.');
        return;
      }
      if (window._depiItems.length > 1) {
        splitEl.style.display = 'block';
        normalEl.style.display = 'none';
        renderDepiItems();
      } else {
        splitEl.style.display = 'none';
        normalEl.style.display = 'block';
      }
      document.getElementById('takeModal').classList.add('active');
      return;
    }
    // ── DEPILACIÓN CORPORAL: múltiples ítems ──
    const esDepi = w.area === 'depilacion' || servicioStr0.toLowerCase().includes('depi') || servicioStr0.toLowerCase().includes('bikini') || servicioStr0.toLowerCase().includes('pierna') || servicioStr0.toLowerCase().includes('axila');

    if (esDepi) {
      let servicioRaw3 = servicioStr0;
      if (servicioRaw3.trim().startsWith('{')) {
        try { servicioRaw3 = JSON.parse(servicioRaw3).nombre || servicioRaw3; }
        catch(e) { const m3 = servicioRaw3.match(/"nombre"\s*:\s*"([^"]+)"/); if (m3) servicioRaw3 = m3[1]; }
      }
      const partes = servicioRaw3.split(/\s*[\+\,]\s*/).map(s => s.trim()).filter(s => s && !s.includes('continuac') && !s.includes('completado'));
      const items = partes.map(nombre => {
        const catalogoDepi = CATALOGO.depilacion || [];
        const match = catalogoDepi.find(c => c.name.toLowerCase().includes(nombre.toLowerCase()) || nombre.toLowerCase().includes(c.name.toLowerCase()));
        return { nombre, precio: match ? Number(match.price) : 0, checked: true };
      });
      window._depiItems = items;
      if (items.length > 1) {
        splitEl.style.display = 'block';
        normalEl.style.display = 'none';
        renderDepiItems();
      } else {
        splitEl.style.display = 'none';
        normalEl.style.display = 'block';
      }
    } else {
      splitEl.style.display = 'none';
      normalEl.style.display = 'block';
    }

    document.getElementById('takeModal').classList.add('active');
  }

  function renderDepiItems() {
    const items = window._depiItems || [];
    const el = document.getElementById('takeDepiItems');
    if (!el) return;
    el.innerHTML = items.map((item, i) => {
      if (item.readonly || item.completado) {
        // Área ya completada — solo lectura, no desmarcable
        return `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--success-bg);border-radius:12px;margin-bottom:8px;opacity:0.9;">
          <span style="font-size:18px;flex-shrink:0;">✅</span>
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:700;color:var(--success);">${item.nombre}</div>
            <div style="font-size:11px;color:var(--success);font-weight:600;">Ya realizado</div>
          </div>
        </div>`;
      }
      if (item.bloqueado) {
        // Componente de OTRA área — visible pero no seleccionable, para que la
        // staff entienda qué más lleva el ticket sin poder tomarlo.
        return `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--bg);border-radius:12px;margin-bottom:8px;opacity:0.65;border:1.5px dashed var(--line);">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--ink-faint)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><rect x="5" y="10" width="14" height="10" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path></svg>
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:700;color:var(--ink-soft);">${item.nombre}</div>
            <div style="font-size:11px;color:var(--ink-faint);font-weight:600;">Otra área (${item.area || '—'}) · lo toma otra staff</div>
          </div>
          ${item.precio > 0 ? `<div style="font-size:12px;font-weight:700;color:var(--ink-faint);">$${item.precio}</div>` : ''}
        </div>`;
      }
      // Área pendiente — seleccionable
      return `<label style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--info-bg);border-radius:12px;margin-bottom:8px;cursor:pointer;border:2px solid var(--info);">
        <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleDepiItem(${i}, this.checked)"
          data-linea-id="${item.id ? String(item.id).replace(/"/g,'&quot;') : ''}"
          style="width:18px;height:18px;accent-color:var(--info);flex-shrink:0;">
        <div style="flex:1;">
          <div style="font-size:13px;font-weight:800;color:var(--info);">👇 Tu servicio: ${item.nombre}</div>
          ${item.precio > 0 ? `<div style="font-size:11px;color:var(--info);font-weight:600;">$${item.precio} — Confirmá o cambiá al tomar</div>` : '<div style="font-size:11px;color:var(--info);">Confirmá el servicio al tomar</div>'}
        </div>
        ${item.checked ? '<span style="font-size:16px;">✅</span>' : '<span style="font-size:16px;opacity:0.3;">⬜</span>'}
      </label>`;
    }).join('');
    updateDepiTotal();
  }

  function toggleDepiItem(idx, checked) {
    if (window._depiItems && window._depiItems[idx] !== undefined) {
      window._depiItems[idx].checked = checked;
      renderDepiItems();
    }
  }

  function updateDepiTotal() {
    const items = window._depiItems || [];
    // Only sum non-readonly (pending) items
    const total = items.filter(i => i.checked && !i.readonly && !i.completado && !i.bloqueado).reduce((sum, i) => sum + Number(i.precio || i.monto || i.price || 0), 0);
    const el = document.getElementById('takeDepiTotal');
    if (el) el.textContent = '$' + total;
  }

  async function confirmTakeDepiAll() {
    // La staff hace todo el servicio pendiente — flujo normal
    window._depiItems = (window._depiItems || []).map(i => ({
      ...i,
      checked: i.readonly || i.completado ? false : true  // no marcar los ya completados
    }));
    await confirmTake();
  }

  async function confirmTakeDepi() {
    const items = window._depiItems || [];
    // Ignorar items readonly (ya completados) — solo procesar los pendientes
    const itemsPendientes = items.filter(i => !i.readonly && !i.completado);
    const misItems = itemsPendientes.filter(i => i.checked);
    const restItems = itemsPendientes.filter(i => !i.checked);

    if (misItems.length === 0) {
      alert('Seleccioná al menos un servicio para hacer vos.');
      return;
    }

    if (restItems.length === 0) {
      // Todo lo pendiente lo hace esta staff — flujo normal
      await confirmTake();
      return;
    }

    // Flujo compartido: guardar qué hace esta staff y qué queda pendiente
    window._depiMisParts = misItems;
    window._depiRestParts = restItems;
    window._esSplitDepi = true;
    await confirmTake();
  }
  // ── GUARD DE DOBLE SUBMIT ────────────────────────────────────────────────────
  // Sin esto, un doble toque (o un toque mientras la red está lenta) dispara dos
  // 'tomarClienta'/'tomarAreaTicketMulti' y la clienta queda tomada dos veces.
  // El cuerpo real vive en confirmTake_(); acá solo se serializa la entrada.
  async function confirmTake() {
    if (window._confirmTakeEnCurso) { console.warn('[confirmTake] ignorado: ya hay una toma en curso'); return; }
    window._confirmTakeEnCurso = true;
    try { return await confirmTake_(); }
    finally { window._confirmTakeEnCurso = false; }
  }

  async function confirmTake_() {
    closeModal();
    const user = window.currentUser;
    const name = user ? user.name : 'Staff';
    const takingId = String(window._takingId || '');

    // Validar asignación directa ANTES de llamar al backend
    const takingDataCheck = window._takingData;
    if (takingDataCheck && takingDataCheck.asignadaA && takingDataCheck.asignadaA.trim() !== '') {
      if (takingDataCheck.asignadaA !== name) {
        alert('⚠️ Esta clienta está asignada directamente a ' + takingDataCheck.asignadaA + '. No podés tomarla.');
        return;
      }
    }

    // ── TICKET MULTI: usar endpoint específico ────────────────
    if (takingId.startsWith('TM-')) {
      try {
        const result = await LineaService.tomarAreaTicket({
          idEspera:    takingId,
          chicaNombre: name,
          chicaArea:   user?.area || '',
          areaIdx:     window._takingData?.areaIdx || 0
        });
        if (!result.success) { alert(result.message || 'Error al tomar el servicio TM'); return; }
        simulateNotif('mikaela', name + ' tomó área TM de ' + (window._takingClientCode || 'clienta'), 'Ticket multi · ahora', false);
      } catch(err) {
        alert('Error de conexión'); return;
      }
      // Continuar al flujo de carga del panel (sin promo)
      window._availablePromo = null;
      window._takingSecuencia = window._takingData ? (window._takingData.secuencia || []) : [];
      window._takingPromasExtra = [];
    } else {
    // ── FLUJO NORMAL / SN / SP / LE ──────────────────────────
    try {
      // ── PLAN A · A6 — selección autoritativa por componente ───────────────
      // Para tickets nativos LINEAS, la selección de la staff viaja como lista
      // de linea_id. FAIL CLOSED: si la identidad falta, está incompleta o
      // duplicada, se BLOQUEA la confirmación — nunca se omite el campo, porque
      // componentesSeleccionados === undefined significa TOMAR TODAS en el
      // backend y convertiría "seleccioné 1" en "tomé 3".
      // Legacy (sin fuente LineasNativo) mantiene el payload de siempre.
      const _tkData   = window._takingData || null;
      const _esNativo = !!(_tkData && String(_tkData.fuente || '') === 'LineasNativo');
      const _takeTicketRef = String(window._takingTicketRef || '').trim();
      const _takeLineaId = String(window._takingLineaId || '').trim();
      const _takeNativeIdentity = _takeTicketRef !== '' && _takeLineaId !== '';
      let _payloadTomar = { idListaEspera: _takeNativeIdentity ? _takeTicketRef : window._takingId, chicaNombre: name };
      if (_esNativo) {
        const _selNat = (window._depiItems || []).filter(it => it.checked && !it.readonly && !it.completado && !it.bloqueado);
        const _idsNat = _selNat.map(it => String(it.id || '').trim()).filter(Boolean);
        if (!_selNat.length) {
          alert('Elegí al menos un servicio para tomar.');
          return;
        }
        if (_idsNat.length !== _selNat.length || new Set(_idsNat).size !== _idsNat.length) {
          alert('No se pudo identificar la selección. Cerrá y volvé a abrir el ticket.');
          return;   // cero POST, cero escrituras
        }
        _payloadTomar.componentesSeleccionados = _idsNat;
        _payloadTomar.ticketRef = _takeTicketRef;
        _payloadTomar.lineaId = _takeLineaId;
      }
      const result = await apiPost('tomarClienta', _payloadTomar);
      if (result.success) {
        simulateNotif('mikaela', name + ' tomó a ' + (window._takingClientCode || 'una clienta'), 'Lista de espera · ahora', false);
      } else if (result.message) {
        alert(result.message);
        return;
      }
    } catch (err) {
      console.error('Error al tomar clienta:', err);
      alert('Error al tomar la clienta. Intentá de nuevo.');
      return;
    }
    
    // Guardar la promo disponible (si existe) pero NO aplicarla automáticamente
    const takingData = window._takingData;
    const clientKey = normalizeClientKey(window._takingClient || '');

    if (takingData && takingData.promoNombre && takingData.promoNombre.trim() !== '') {
      window._availablePromo = {
        name: takingData.promoNombre,
        price: takingData.precioPromo,
        regular: takingData.precioRegular
      };
    } else {
      window._availablePromo = null;
      if (takingId.startsWith('SN-') && clientKey) {
        delete activePromos[clientKey];
        saveActivePromos();
      }
    }
    window._takingSecuencia = takingData ? (takingData.secuencia || []) : [];
    window._takingPromasExtra = takingData ? (takingData.promasExtra || []) : [];
    try {
      if (window._takingPromasExtra.length > 0) {
        sessionStorage.setItem('nexserv_promasExtra_' + (window._as1IdEspera||''), JSON.stringify(window._takingPromasExtra));
      }
    } catch(eS) {}
    } // ── fin else flujo normal ────────────────────────────────

    // Cargar clienta normalmente
    await loadClientAfterTake();
    // INC-COLA-STAFF-02 · toma consumida: se libera el estado para que la
    // clienta anterior no siga viva en las globales.
    _resetTakingState();
  }
  
  // ── Nota directa de Mikaela/recepción para la staff (cartel amarillo) ──
  // Separa la nota humana de la visita del texto que agrega el sistema (enganche ✅, "Pasado por…", etc.)
  function _extraerNotaRecepcion(obsRaw){
    var s = String(obsRaw == null ? '' : obsRaw).trim();
    if (!s) return '';
    var partes = s.split(/\s*\|\s*|\n+/);
    var sys = [/^✅/, /^Continuaci/i, /^Pasad[oa] por/i, /^Servicio adicional/i, /^Devuelt[oa]/i, /durante atenci/i, /termin[oó] su parte/i];
    var humanas = [];
    for (var i = 0; i < partes.length; i++){
      var p = partes[i].trim();
      if (!p) continue;
      var esSys = false;
      for (var j = 0; j < sys.length; j++){ if (sys[j].test(p)) { esSys = true; break; } }
      if (!esSys) humanas.push(p);
    }
    return humanas.join(' · ').trim();
  }
  // ── Observación de la clienta POR ÁREA ──────────────────────────────────────
  // Cada staff ve, al abrir el ticket, la observación de SU área (cejas→obsCejas,
  // depilación→obsDepilacion, pestañas→obsPestanas, facial→obsFacial), guardada en el
  // perfil de la clienta. Antes el recuadro mostraba a.observaciones, que en tickets
  // LINEAS trae marcadores internos como "[paralelo SP]" → por eso no se veía la nota
  // real. Acá se limpia ese marcador y, si el área no tiene nota, cae a la general.
  function _limpiarObsInterna(s){
    var t = String(s == null ? '' : s);
    t = t.replace(/\[paralelo[^\]]*\]/gi, '');       // marcador de servicio paralelo
    t = t.replace(/_completedAreas:\s*\[.*?\]/g, ''); // progreso de promo (interno)
    // ── MARCADORES NATIVE — identidad interna, NUNCA para la staff ──────────
    // obs guarda los marcadores del contrato de líneas
    // ([NATIVE_REQUEST_ID:…], [NATIVE_LINE_REQUEST_FP:…], [PROMO_NOMBRE:…]).
    // Se estaban pintando crudos en "Nota Especial": ilegibles, se desbordaban
    // del recuadro y exponían identidad interna del sistema. El desborde era el
    // síntoma; el problema es que estuvieran ahí. Se filtran en el mismo lugar
    // donde ya se filtran los otros marcadores internos, así que cualquier
    // consumidor de esta función queda cubierto de una sola vez.
    t = t.replace(/\[NATIVE_[A-Z_]*:[^\]]*\]/g, '');
    t = t.replace(/\[PROMO_NOMBRE:[^\]]*\]/g, '');
    t = t.replace(/\[(cerrado al completar|promo [^\]]*)\]/gi, '');
    t = t.replace(/\s{2,}/g, ' ');                  // colapsar huecos que dejó el filtrado
    return t.trim();
  }
  function _obsDeArea(a, area){
    a = a || {};
    var al = String(area || (window.currentUser && window.currentUser.area) || '').toLowerCase();
    var val = al.indexOf('ceja')  >= 0 ? a.obsCejas
            : al.indexOf('depil') >= 0 ? a.obsDepilacion
            : al.indexOf('pest')  >= 0 ? a.obsPestanas
            : (al.indexOf('facial') >= 0 || al.indexOf('limpieza') >= 0) ? a.obsFacial
            : '';
    val = _limpiarObsInterna(val);
    if (val) return val;
    return _limpiarObsInterna(a.obsGeneral);  // fallback: nota general del perfil
  }
  window._obsDeArea = _obsDeArea;
  window._limpiarObsInterna = _limpiarObsInterna;

  function _setNotaRecepcion(panel, obsRaw){
    var el = document.getElementById('as' + panel + 'NotaMikaela');
    if (!el) return;
    var nota = _limpiarObsInterna(_extraerNotaRecepcion(obsRaw));
    var txt = document.getElementById('as' + panel + 'NotaMikaelaTxt');
    if (nota){
      if (txt) { txt.textContent = nota; txt.style.display = 'block'; } // arranca visible en cada clienta
      el.style.display = 'block';
    } else {
      el.style.display = 'none';
    }
  }
  // El asterisco oculta/muestra el texto de la nota (privacidad: que la clienta no lo vea)
  function toggleNotaRecepcion(panel){
    var t = document.getElementById('as' + panel + 'NotaMikaelaTxt');
    if (!t) return;
    t.style.display = (t.style.display === 'none') ? 'block' : 'none';
  }

  function _cargarFichaFacialStaff(clientKey, clientCodigo, clientNombre, slot) {
    const el = document.getElementById('facialFichaQuick' + slot);
    if (!el || !clientCodigo) return;
    window._facialFichaLoadKey = window._facialFichaLoadKey || {};
    window._facialFichaLoadKey[slot] = clientKey;
    const perfil = CLIENT_PROFILES[clientKey];
    const fichaCacheada = perfil && perfil.facial && perfil.facial.ficha;
    el.style.display = 'block';
    if (!fichaCacheada) {
      el.innerHTML = '<div style="padding:18px;text-align:center;color:var(--ink-soft);">Cargando ficha facial…</div>';
    }
    apiGet('getFichaFacial', { codigo: clientCodigo }).then(function (facRes) {
      if (window._facialFichaLoadKey[slot] !== clientKey) return;
      if (facRes && facRes.success === true && facRes.ficha) {
        if (!CLIENT_PROFILES[clientKey]) CLIENT_PROFILES[clientKey] = { name: clientNombre, code: clientCodigo, facial: {} };
        if (!CLIENT_PROFILES[clientKey].facial) CLIENT_PROFILES[clientKey].facial = {};
        CLIENT_PROFILES[clientKey].facial.ficha = facRes.ficha;
        loadFacialFichaQuick(clientKey, slot);
      } else if (facRes && facRes.success === true && facRes.ficha === null) {
        if (CLIENT_PROFILES[clientKey] && CLIENT_PROFILES[clientKey].facial) CLIENT_PROFILES[clientKey].facial.ficha = null;
        loadFacialFichaQuick(clientKey, slot);
      } else if (fichaCacheada) {
        loadFacialFichaQuick(clientKey, slot);
      } else {
        _mostrarErrorFichaFacialStaff_(el, clientKey, clientCodigo, clientNombre, slot,
          (facRes && (facRes.error || facRes.message)) || 'Respuesta inválida');
      }
    }).catch(function (err) {
      if (window._facialFichaLoadKey[slot] !== clientKey) return;
      if (fichaCacheada) loadFacialFichaQuick(clientKey, slot);
      else _mostrarErrorFichaFacialStaff_(el, clientKey, clientCodigo, clientNombre, slot,
        (err && err.message) || 'Error de conexión');
    });
  }

  function _mostrarErrorFichaFacialStaff_(el, clientKey, clientCodigo, clientNombre, slot, detalle) {
    if (!el) return;
    el.innerHTML = '<div style="padding:14px;text-align:center;color:var(--danger);">'
      + '<div>Ficha facial no disponible.</div>'
      + '<div data-ficha-error style="font-size:11px;margin-top:4px;color:var(--ink-faint);"></div>'
      + '<button type="button" data-ficha-retry style="margin-top:8px;padding:7px 12px;border:1px solid var(--line);border-radius:999px;background:var(--bg-card);cursor:pointer;">Reintentar</button>'
      + '</div>';
    var detail = el.querySelector('[data-ficha-error]');
    if (detail) detail.textContent = String(detalle || 'Error de lectura').slice(0, 120);
    var retry = el.querySelector('[data-ficha-retry]');
    if (retry) retry.addEventListener('click', function () {
      if (retry.disabled) return;
      retry.disabled = true;
      retry.textContent = 'Cargando…';
      _cargarFichaFacialStaff(clientKey, clientCodigo, clientNombre, slot);
    });
  }

  // Monta la ficha facial + el panel de evidencias cuando la pantalla de
  // atención se RE-RENDERIZA (loadStaffHome). Hasta ahora solo se montaba en
  // loadClientAfterTake, así que si esa carga fallaba —o la staff volvía a
  // entrar más tarde— la pantalla quedaba sin ficha y sin el botón de fotos.
  // NO agrega llamadas en el camino normal: si la ficha ya está en memoria
  // pinta directo, y la lectura a getFichaFacial se intenta como mucho una vez
  // cada 30 s por clienta, solo mientras no haya ficha cargada.
  window._montarFacialStaffSiCorresponde_ = function (codigo, nombre, slot) {
    try {
      var user = window.currentUser;
      if (!user || String(user.area || '').trim().toLowerCase() !== 'facial') return;
      var cont = document.getElementById('facialFichaQuick' + slot);
      if (!cont || !codigo) return;
      var key = String(codigo || '').toLowerCase().replace(/-/g, '');
      // Ya montado para ESTA clienta: no repintar (evita parpadeo y que
      // EvidenciasCore se monte dos veces sobre el mismo contenedor).
      if (cont.getAttribute('data-facial-key') === key && cont.innerHTML) return;

      window._currentFacialClientKey    = key;
      window._currentFacialClientNombre = nombre || '';
      window._currentFacialClientCodigo = codigo;
      window._facialFichaSlot           = slot;
      try {
        var _sv = (typeof slotServices !== 'undefined' && slotServices[slot]) ? slotServices[slot] : [];
        var _ok = _sv.filter(function (s) { return s.status !== 'rechazado'; });
        window._currentFacialSvcName  = _ok.map(function (s) { return s.name; }).join(' + ') || '';
        window._currentFacialSvcPrice = _ok.reduce(function (t, v) { return t + Number(v.price || 0); }, 0);
      } catch (eSv) {}

      var perfil = CLIENT_PROFILES[key];
      if (perfil && perfil.facial && typeof perfil.facial.ficha !== 'undefined') {
        cont.setAttribute('data-facial-key', key);
        loadFacialFichaQuick(key, slot);          // 0 llamadas: ya está en memoria
        return;
      }
      window._facialFichaPedida = window._facialFichaPedida || {};
      var ahora = Date.now();
      if (window._facialFichaPedida[key] && (ahora - window._facialFichaPedida[key]) < 30000) return;
      window._facialFichaPedida[key] = ahora;
      cont.setAttribute('data-facial-key', key);
      _cargarFichaFacialStaff(key, codigo, nombre || '', slot);
    } catch (eMF) { console.warn('[FichaFacial] montaje en re-render:', eMF); }
  };

  async function loadClientAfterTake() {
    const user = window.currentUser;
    const name = user ? user.name : 'Staff';
    
    // Cargar datos actualizados de las atenciones
    try {
      // Toda la pantalla (servicios, promo, ficha facial y panel de fotos) se
      // pinta dentro del if de abajo. Si esta lectura se corta —api.js corta a
      // los 18 s— la pantalla quedaba a medias y en silencio, típicamente
      // cuando la staff volvía a la app después de un rato y el teléfono
      // dispara varias peticiones a la vez.
      // UN solo reintento, y SOLO cuando la primera no trajo datos: en el
      // camino normal no se agrega ninguna llamada.
      let atenResult = await apiGet('getAtenciones', { chica: name });
      if (!(atenResult && atenResult.success && Array.isArray(atenResult.atenciones) && atenResult.atenciones.length > 0)) {
        console.warn('[loadClientAfterTake] lectura incompleta, reintentando una vez:', atenResult && (atenResult.message || atenResult.error));
        await new Promise(function (r) { setTimeout(r, 1200); });
        atenResult = await apiGet('getAtenciones', { chica: name });
        if (!(atenResult && atenResult.success && Array.isArray(atenResult.atenciones) && atenResult.atenciones.length > 0)) {
          try { showToast('⚠ No se pudo cargar la clienta. Tocá el botón de actualizar.'); } catch (eT) {}
          console.error('[loadClientAfterTake] la pantalla quedó sin datos:', atenResult);
        }
      }
      if (atenResult.success && atenResult.atenciones && atenResult.atenciones.length > 0) {
        const aten = atenResult.atenciones;
        const slot = user && user.maxClients === 2 ? aten.length - 1 : 0;

        // Cargar la atención que REALMENTE se acaba de tomar (no por índice ingenuo).
        // Clave en tickets TM con varias áreas: evita cargar el área/promo de otra staff.
        const _takenId = String(window._takingId || '');
        let a = null;
        if (_takenId) a = aten.find(function(x){ return String(x.idEspera || '') === _takenId; }) || null;
        if (!a) a = aten[slot];
        if (slot === 0) {
          window._as1Client = a.codigo;
          window._as1IdEspera = a.idEspera || window._takingId || ''; // ID ticket LE-XXXX
          // R.5 · este es el camino de TOMAR (no loadStaffHome): también hay
          // que persistir la atención, o el bloque nativo queda undefined
          // justo después de tomar y se cae al flujo legacy.
          window._as1Aten = a || window._takingData || null;
          // 2A · comprobación DEV literal: fuenteReal (getAtenciones) O
          // fuente='LineasNativo' (tarjeta, que viaja en _takingData). Mirar solo
          // _as1Aten hacía que esta rama nunca corriera cuando getAtenciones
          // devuelve el objeto sin fuenteReal.
          window._as1EsNativo = (window._as1EsNativo === true)
            || _fuenteEsNativa(window._as1Aten)
            || _fuenteEsNativa(window._takingData);
          const initials = (a.nombre || '').split(' ').map(n=>n[0]).join('').slice(0,2);
          const _as1av0 = document.getElementById('as1Avatar');
          if (_as1av0) { _as1av0.textContent = initials; _as1av0.className = 'client-avatar' + (a.esTop ? ' is-top' : ''); }
          pintarNombre('as1Name', a.nombre, a.codigo, a.esTop);
          const _as1cd0 = document.getElementById('as1Code');
          if (_as1cd0) _as1cd0.textContent = a.codigo + (a.horaLlegada ? ' · Llegó ' + _hhmm(a.horaLlegada) : '');
          // Observación del ÁREA de la staff (limpia de marcadores internos).
          const obsText = _obsDeArea(a);
          const _obs1d = document.getElementById('obs1Display');
          if (_obs1d) _obs1d.textContent = obsText || 'Sin observaciones';
          _setNotaRecepcion(1, a.observaciones);
          // Destacar si hay servicios previos en las observaciones
          if (obsText && obsText.includes('✅')) {
            document.getElementById('obs1Display').style.color = 'var(--success-dark, #2a7a4b)';
            document.getElementById('obs1Display').style.fontWeight = '600';
          } else {
            document.getElementById('obs1Display').style.color = '';
            document.getElementById('obs1Display').style.fontWeight = '';
          }
          renderSecuenciaBanner(1, a.secuencia && a.secuencia.length > 0 ? a.secuencia : (window._takingSecuencia || []));
          
          // Limpiar servicios previos
          slotServices[1] = [];
          document.getElementById('as1ServicesList').innerHTML = '';
          document.getElementById('as1SvcCount').textContent = '0';
          document.getElementById('as1Total').textContent = '$0';
          const prevInfo1 = document.getElementById('promoAssignedInfo1'); if (prevInfo1) prevInfo1.remove();

          // Detectar si viene de enganche (otra área ya completó parte del servicio)
          const esEnganche = obsText && obsText.includes('✅');
          window._esEnganche = esEnganche;
          window._desgloseAcumulado = []; // reset al tomar nueva clienta

          // Si viene como enganche, guardar el historial anterior en desglose acumulado
          if (esEnganche) {
            // Parsear las partes del historial de obs "✅ NombreArea completado por Staff · Sigue: ..."
            const partes = obsText.split(' | ').filter(p => p.includes('✅'));
            window._desgloseAcumulado = partes.map(p => {
              const match = p.match(/✅\s*(.*?)\s+completado por\s+(.*?)\s+·/);
              return match ? { staff: match[2].trim(), servicio: match[1].trim(), area: match[1].trim(), monto: 0, esHistorico: true } : null;
            }).filter(Boolean);
          }
          
          // Si es depilación compartida (split), cargar solo los servicios de esta staff
          if (window._esSplitDepi && window._depiMisParts && window._depiMisParts.length > 0) {
            slotServices[1] = window._depiMisParts.map(item => ({
              name: item.nombre,
              price: item.precio || 0,
              area: 'depilacion',
              status: undefined
            }));
            const totalMio = slotServices[1].reduce((s, v) => s + Number(v.price), 0);
            renderServicesForSlot(1);
            document.getElementById('as1Total').textContent = '$' + totalMio;
            document.getElementById('as1SvcCount').textContent = String(slotServices[1].length);
            window._depiRestPending = window._depiRestParts || [];
            window._esSplitDepi = false;
          } else if (window._esSplitDepi) {
            window._esSplitDepi = false;
          }

          // Si viene con servicio normal (NO promo), cargarlo
          if (a.servicio && a.servicio !== '—' && !a.promoNombre && !window._availablePromo && !(window._depiMisParts && window._depiMisParts.length > 0)) {
            // El servicio puede venir como JSON string {"nombre":"...","precio":17} o como texto plano
            let servicioNombre = a.servicio;
            let servicioPrecio = Number(a.total) || 0;
            try {
              if (String(a.servicio).trim().startsWith('{')) {
                const svcObj = JSON.parse(a.servicio);
                servicioNombre = svcObj.nombre || svcObj.name || a.servicio;
                servicioPrecio = Number(svcObj.precio || svcObj.price || a.total) || 0;
              }
            } catch(e) {}
            // Limpiar el nombre — puede ser código JSON si el parse falló
            if (servicioNombre && servicioNombre.trim().startsWith('{')) {
              try {
                const parsed = JSON.parse(servicioNombre);
                servicioNombre = parsed.nombre || parsed.name || servicioNombre;
              } catch(e2) { servicioNombre = 'Servicio'; }
            }
            slotServices[1].push({
              name: servicioNombre,
              price: servicioPrecio,
              area: a.area
            });
            // Si tiene serviciosDetalle (mismo área combinado), cargar todos
            if (a.serviciosDetalle && a.serviciosDetalle.length > 1) {
              slotServices[1] = a.serviciosDetalle.map(sd => ({
                name: sd.servicio || sd.nombre || sd.name || '',
                price: Number(sd.monto || sd.precio || sd.price || 0),
                area: a.area, status: undefined,
                lineaId: String(sd.lineaId || sd.id || '') // ID-RECONSTRUCCION 10/10/2026
              }));
              const totalCombinado = slotServices[1].reduce((s, v) => s + Number(v.price), 0);
              renderServicesForSlot(1);
              document.getElementById('as1Total').textContent = '$' + totalCombinado;
              document.getElementById('as1SvcCount').textContent = String(slotServices[1].length);
            } else {
              renderServicesForSlot(1);
              document.getElementById('as1Total').textContent = '$' + servicioPrecio;
              document.getElementById('as1SvcCount').textContent = '1';
            }
          }
          
          // Limpiar promo residual si este servicio no tiene promo
          if (!window._availablePromo) {
            const clientKeyClean = normalizeClientKey(a.nombre);
            if (activePromos[clientKeyClean]) delete activePromos[clientKeyClean];
          }
          
          // ── SP NATIVO · slotServices = SOLO MIS COMPONENTES ──────────────
          // Este es el camino de TOMAR (loadStaffHome ya estaba cubierto). Sin
          // esto, el bloque de promo de abajo hace push de la promo ENTERA
          // ("Combo 18 combo full · $40") encima del componente que la staff sí
          // aceptó, y "Total actual" queda en $40 en vez de $25.
          // También se sella acá el contexto del slot: updateFinishButtons y
          // showConfirmServiceModal leen _as1Aten/_as1EsNativo, y en este camino
          // quedaban sin poblar — por eso la rama nativa no se activaba y no
          // salían los 4 botones.
          var _atenNat1 = a || window._takingData || null;
          // fuenteReal (getAtenciones) O fuente='LineasNativo' (tarjeta). El objeto
          // 'a' viene de getAtenciones y NO trae 'LineasNativo': mirar solo eso
          // hacía que esta rama nunca corriera y volviera el push de la promo.
          var _esNat1   = _fuenteEsNativa(_atenNat1) || _fuenteEsNativa(window._takingData);
          if (_esNat1) {
            window._as1Aten     = _atenNat1;
            window._as1EsNativo = true;
            var _yoNat1 = String((window.currentUser && window.currentUser.name) || '').toLowerCase();
            var _sdNat1 = Array.isArray(_atenNat1.serviciosDetalle) ? _atenNat1.serviciosDetalle : [];
            var _miasNat1 = _sdNat1.filter(function (sd) {
              return String(sd.staff || '').trim().toLowerCase() === _yoNat1
                  && String(sd.estado || '') !== 'anulado';
            });
            // Respaldo: si la atención todavía no refleja mi toma, uso lo que
            // marqué en el modal (los mismos linea_id que acabo de enviar).
            if (!_miasNat1.length && Array.isArray(window._depiItems)) {
              _miasNat1 = window._depiItems.filter(function (it) { return it.checked && it.id && !it.bloqueado; })
                .map(function (it) { return { id: it.id, servicio: it.nombre, monto: it.precio, area: it.area }; });
            }
            if (_miasNat1.length) {
              slotServices[1] = _miasNat1.map(function (sd) {
                return { name: sd.servicio || sd.nombre || sd.name,
                         price: Number(sd.monto || sd.precio || sd.price || 0),
                         area: sd.area || a.area || '', lineaId: String(sd.id || sd.lineaId || ''),
                         estado: String(sd.estado || '') };
              });
              var _totNat1 = slotServices[1].reduce(function (x, v) { return x + Number(v.price || 0); }, 0);
              try { renderServicesForSlot(1); } catch (eR1) {}
              var _e1t = document.getElementById('as1Total');    if (_e1t) _e1t.textContent = '$' + _totNat1;
              var _e1c = document.getElementById('as1SvcCount'); if (_e1c) _e1c.textContent = String(slotServices[1].length);
            }
            try { updateFinishButtons(); } catch (eF1) {}
            // LAT-BTN-VERDE · la atención leída ES el ticket recién tomado
            // (misma identidad ticketRef) → show('activeService') no necesita
            // reconstruirla otra vez. Solo se marca con coincidencia exacta.
            if (a && _takenId && String(a.idEspera || '') === _takenId) {
              window._as1TomaHidratada = { ref: _takenId, t: Date.now() };
            }
          }
          // Si viene con promo asignada, guardarla pero permitir cambiarla
          if (window._availablePromo && !_esNat1) {
            const promoBasic = window._availablePromo;
            
            // Buscar la promo completa en PROMOS
            const promoFull = PROMOS.find(p => p.name === promoBasic.name);
            
            if (promoFull) {
              try { // Wrap promo loading to prevent crashes stopping confirmServiceModal
              // Guardar promo completa
              if (!window._assignedPromo) window._assignedPromo = {};
              window._assignedPromo[1] = promoFull;
              
              // ✅ AGREGAR: Auto-agregar la promo a slotServices para que el botón "Finalizar" funcione
              const myArea = user?.area || 'cejas';

              // Restaurar completedAreas PRIMERO — necesario para calcular precio correcto
              var restoredCompletedAreas = [];
              try {
                var _obsAllFields = String(a.observaciones || a.obs || a.obsGeneral || a.obsText || '');
                var _matchComp = _obsAllFields.match(/_completedAreas:(\[[^\]]*\])/);
                if (_matchComp) restoredCompletedAreas = JSON.parse(_matchComp[1]);
                console.log('completedAreas parse:', _obsAllFields.substring(0, 100), '->', restoredCompletedAreas);
              } catch(eComp) { console.warn('completedAreas parse error:', eComp); }

              // Para SP de enganche: usar a.precioMiArea (monto de esta área específica)
              // Para promo compartida: excluir completedAreas → la 2da staff ve solo su parte
              const precioMiAreaSP = Number(a.precioMiArea || 0);
              // El precioMiArea horneado puede traer el del ÁREA PRIORITARIA (la más cara, p.ej.
              // pestañas), no la de ESTA staff. En promos multi-área SIEMPRE calculamos desde MI área.
              const _esMultiArea = (promoFull.division || []).length > 1;
              const myPrice = (!_esMultiArea && precioMiAreaSP > 0)
                ? precioMiAreaSP
                : getMyPromoPrice(promoFull, myArea, restoredCompletedAreas);
              
              slotServices[1].push({
                name: promoFull.name,
                area: myArea,
                price: myPrice
              });
              
              // Actualizar UI
              renderServicesForSlot(1);
              document.getElementById('as1Total').textContent = '$' + myPrice;
              document.getElementById('as1SvcCount').textContent = '1';

              // Fix 2: partes previas (promo compartida) — mostrar como historial readonly
              if (a.serviciosDetalle && a.serviciosDetalle.length > 0) {
                window._desgloseAcumulado = a.serviciosDetalle;
                const svcListEl = document.getElementById('as1ServicesList');
                if (svcListEl) {
                  const histHtml = a.serviciosDetalle.map(function(d) {
                    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--success-bg);border-radius:12px;margin-bottom:8px;">'
                      + '<span style="font-size:16px;">&#x2705;</span>'
                      + '<div style="flex:1;"><div style="font-size:12px;font-weight:700;color:var(--success);">'
                      + (d.servicio || d.area || 'Servicio previo') + ' &middot; ' + (d.staff || '&mdash;')
                      + '</div><div style="font-size:11px;color:var(--success);">Completado</div></div>'
                      + '<div style="font-size:13px;font-weight:800;color:var(--success);">$' + (d.monto || 0) + '</div>'
                      + '</div>';
                  }).join('');
                  svcListEl.insertAdjacentHTML('afterbegin', histHtml);
                }
              }
              
              // Registrar promo activa con key normalizada
              const clientKey = normalizeClientKey(a.nombre);
              // (restoredCompletedAreas ya fue calculado arriba)
              console.log('🔍 completedAreas restored:', restoredCompletedAreas);
              activePromos[clientKey] = {
                promo: promoFull,
                startedBy: myArea,
                completedAreas: restoredCompletedAreas,
                _metadata: {
                  displayName: a.nombre,
                  clientCode: a.codigo,
                  registeredAt: Date.now()
                }
              };
              saveActivePromos(); // persistir

              // Actualizar botones de finalización con las completedAreas restauradas
              setTimeout(() => updateFinishButtons(1), 400);

              console.log('✅ Promo registered:', {
                key: clientKey,
                display: a.nombre,
                promo: promoFull.name,
                activePromos: Object.keys(activePromos)
              });
              
              // Modificar el botón de promo para mostrar que hay una asignada
              const promoBtn = document.getElementById('promoBtn1');
              if (promoBtn) {
                promoBtn.innerHTML = '✓ Promo aplicada';
                promoBtn.style.background = 'var(--success)';
              }
              
              // Mostrar info de la promo asignada con servicios incluidos
              const infoDiv = document.createElement('div');
              infoDiv.id = 'promoAssignedInfo1';
              infoDiv.style.cssText = 'background: linear-gradient(135deg, #fff5f7 0%, #ffe8ef 100%); border: 2px solid #ff6b9d; padding: 12px 16px; border-radius: 12px; margin-bottom: 14px; font-size: 13px;';
              infoDiv.innerHTML = `
                <div style="font-weight: 700; color: #c44569; margin-bottom: 4px;">💝 Promo asignada por Mikaela</div>
                <div style="color: #1a1a1a; font-weight: 600; margin-bottom: 4px;">${promoFull.name}</div>
                <div style="color: #666; font-size: 11px; margin-bottom: 6px;">${promoFull.services}</div>
                <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px;">
                  ${promoFull.division.map(d => '<span style="background: white; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 100px; color: #c44569;">' + d.area + ' $' + d.monto + '</span>').join('')}
                </div>
                <div style="color: #666; font-size: 11px;">Podés aplicar esta o elegir otra si la clienta lo prefiere</div>
              `;
              const actionBtns = document.getElementById('as1ActionBtns');
              if (actionBtns) {
                actionBtns.parentNode.insertBefore(infoDiv, actionBtns);
              }

              // Mostrar banner de promasExtra si hay mas promos pendientes
              const promasExtraActuales = window._takingPromasExtra || [];
              if (promasExtraActuales.length > 0) {
                const extraDiv = document.createElement('div');
                extraDiv.id = 'promoExtraInfo1';
                extraDiv.style.cssText = 'background: #fff8e1; border: 1.5px solid #f0c040; padding: 10px 14px; border-radius: 12px; margin-bottom: 12px; font-size: 12px;';
                extraDiv.innerHTML = '<div style="font-weight:700;color:#8a6d00;margin-bottom:4px;">Despues de esta promo, la clienta tiene:</div>' +
                  promasExtraActuales.map(function(p,i){ return '<div style="color:#5a4a00;font-weight:600;">' + (i+1) + '. ' + p.nombre + ' ($' + p.precio + ')</div>'; }).join('');
                if (actionBtns) actionBtns.parentNode.insertBefore(extraDiv, actionBtns);
              }
              } catch(ePromo) { console.error('Error cargando promo:', ePromo); }
            }
          }
          
          if (user.area === 'pestanas') {
            // FIX: cargar fichas del sheet antes de mostrar el panel
            const _pestKey1 = a.codigo.toLowerCase().replace(/-/g, '');
            const _pestCodigo1 = a.codigo;
            apiGet('getFichaPestanas', { codigo: _pestCodigo1 }).then(pr => {
              if (pr.success && pr.fichas && pr.fichas.length > 0) {
                if (!CLIENT_PROFILES[_pestKey1]) CLIENT_PROFILES[_pestKey1] = { name: a.nombre, code: _pestCodigo1, pestanas: { fichas: [], history: [] } };
                if (!CLIENT_PROFILES[_pestKey1].pestanas) CLIENT_PROFILES[_pestKey1].pestanas = { fichas: [], history: [] };
                CLIENT_PROFILES[_pestKey1].pestanas.fichas = pr.fichas;
                CLIENT_PROFILES[_pestKey1].pestanas.ultimaVisita = pr.ultimaVisita;
              }
              loadPestFichaQuick(_pestKey1, 1);
            }).catch(() => loadPestFichaQuick(_pestKey1, 1));
          }

          // ── MANDAMIENTO #7: facial siempre carga su ficha al abrir clienta ──
          if (String(user.area || '').trim().toLowerCase() === 'facial') {
            const _fKey1 = (a.codigo || '').toLowerCase().replace(/-/g, '');
            window._currentFacialClientKey = _fKey1;
            window._currentFacialClientNombre = a.nombre;
            window._currentFacialClientCodigo = a.codigo;
            const _fSvcs1 = slotServices[1] || [];
            window._currentFacialSvcName  = _fSvcs1.filter(s => s.status !== 'rechazado').map(s => s.name).join(' + ') || '';
            window._currentFacialSvcPrice = _fSvcs1.filter(s => s.status !== 'rechazado').reduce((s,v) => s + Number(v.price||0), 0);
            window._facialFichaSlot = 1;
            setTimeout(function() { _cargarFichaFacialStaff(_fKey1, a.codigo, a.nombre, 1); }, 400);
          }

          // Limpiar SIEMPRE el panel de ficha cejas/pigmento antes de decidir si mostrarlo.
          // Evita que quede pegada la ficha de una clienta/staff anterior (p. ej. si una staff
          // de cejas atendió en esta misma pestaña y luego entra una de pestañas/facial).
          var _cqClear1 = document.getElementById('cejasQuick1');
          if (_cqClear1) { _cqClear1.innerHTML = ''; _cqClear1.style.display = 'none'; }

          // Precargar ficha cejas pigmento si el servicio es de efecto polvo/permanente
          // Solo para chicas de CEJAS (pestañas/facial no deben ver la ficha de cejas/pigmento)
          {
            // INC-PROMO-FICHA-CEJAS-PERMANENTES · decisor único (incluye el gate
            // de user.area). Reconoce componentes reales de promos, no solo el
            // nombre genérico del combo.
            const svcNameForPig = _ticketTienePigmentoParaStaffActual({
              user: user,
              serviciosDetalle: a.serviciosDetalle,
              promoFull: window._assignedPromo ? window._assignedPromo[1] : null,
              slotServices: slotServices[1]
            });
            if (svcNameForPig) {
              const cKey1 = (a.codigo || '').toLowerCase().replace(/-/g, '');
              setTimeout(function() {
                loadCejasQuick(cKey1, 1, a.codigo, a.nombre);
              }, 500);
            }
          }

          // Si es TM: cargar areas completas y mostrar botones correctos desde el inicio
          if (window._as1IdEspera && window._as1IdEspera.startsWith('TM-')) {
            LineaService.obtenerGrupoTicket('').then(function(tmData) {
              if (tmData.success) {
                var tm = (tmData.activos || []).find(function(t) { return t.idEspera === window._as1IdEspera; });
                if (tm) {
                  window._tmAreasActuales = tm.areas || [];
                  var user2 = window.currentUser;
                  // Cargar TODOS los servicios de esta staff que están en servicio
                  var misAreas = (tm.areas || []).filter(function(ar) {
                    return ar.staff === (user2 && user2.name) && String(ar.estado||'').toLowerCase() === 'en servicio';
                  });
                  // Separar completadas y activas de esta staff
                  if (misAreas.length > 0) {
                    // PASO 1: slotServices + render (borra innerHTML)
                    slotServices[1] = misAreas.map(function(ar) {
                      return { name: ar.tentativo || ar.confirmado || '', price: ar.precio || 0, area: ar.area };
                    });
                    renderServicesForSlot(1);
                  }

                  // PASO 2: insertar chips completados DESPUÉS del render
                  var svcListElTM = document.getElementById('as1ServicesList');
                  if (areasCompletadasTM.length > 0 && svcListElTM) {
                    [...svcListElTM.querySelectorAll('.tm-completado-chip')].forEach(function(el){ el.remove(); });
                    var histHtmlTM = areasCompletadasTM.map(function(ar) {
                      return '<div class="tm-completado-chip" style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--success-bg);border-radius:12px;margin-bottom:8px;">'
                        + '<span style="font-size:16px;">✅</span>'
                        + '<div style="flex:1;"><div style="font-size:12px;font-weight:700;color:var(--success);">'
                        + (ar.tentativo || ar.area || 'Servicio previo')
                        + '</div><div style="font-size:11px;color:var(--success);">Completado</div></div>'
                        + '<div style="font-size:13px;font-weight:800;color:var(--success);">$' + (ar.precio || 0) + '</div>'
                        + '</div>';
                    }).join('');
                    svcListElTM.insertAdjacentHTML('afterbegin', histHtmlTM);
                  }

                  // PASO 3: total y contador
                  var totalActivosTM = (slotServices[1] || []).reduce(function(s,v){ return s + Number(v.price||0); }, 0);
                  var totalCompTM = areasCompletadasTM.reduce(function(s,ar){ return s + Number(ar.precio||0); }, 0);
                  document.getElementById('as1Total').textContent = '$' + (totalActivosTM + totalCompTM);
                  document.getElementById('as1SvcCount').textContent = String((slotServices[1]||[]).length + areasCompletadasTM.length);

                  // Mostrar botones TM correctos en el panel desde el inicio
                  setTimeout(function() { updateFinishButtons(1); }, 600);
                }
              }
              // TM: mostrar modal de confirmación igual que otros tipos.
              // ORDEN: las áreas ya se cargaron arriba en _tmAreasActuales, así que
              // marcamos _confirmSvcTMReady1=true para que showConfirmServiceModal NO
              // vuelva a hacer la llamada asíncrona (obtenerGrupoTicket) y abra el modal
              // DE INMEDIATO (sincrónico). Sin esto, el modal esperaba una 2ª llamada de
              // red y mientras tanto se mostraba el panel de atención (imagen 1) primero;
              // el modal de selección (imagen 2) recién aparecía después. Ahora el modal
              // sale primero y el panel queda detrás.
              window._confirmSvcTMReady1 = true;
              window.confirmarServicioObligatorio(1);
            }).catch(function() {
              window.confirmarServicioObligatorio(1);
              updateFinishButtons(1);
            });
          } else {
            // FALLBACK (14/07): slot vacío tras normal/promo (SP con promoNombre fuera
            // del catálogo PROMOS del front, p.ej. clienta piloto LINEAS) → cargar el
            // servicio directo desde la atención para que el modal no muestre "—".
            if ((!slotServices[1] || slotServices[1].length === 0) && a.servicio && a.servicio !== '—') {
              const _det1fb = Array.isArray(a.serviciosDetalle) ? a.serviciosDetalle : [];
              if (_det1fb.length > 0) {
                slotServices[1] = _det1fb.map(sd => ({
                  name: sd.servicio || sd.nombre || sd.name || '',
                  price: Number(sd.monto || sd.precio || sd.price || 0),
                  area: sd.area || a.area || '', esPromo: !!sd.esPromo, _yaEnLinea: true,
                  lineaId: String(sd.lineaId || sd.id || '') // ID-RECONSTRUCCION 10/10/2026
                }));
              } else {
                let _nm1 = String(a.servicio || '');
                if (_nm1.trim().startsWith('{')) { try { _nm1 = JSON.parse(_nm1).nombre || _nm1; } catch(e){} }
                slotServices[1] = [{ name: _nm1, price: Number(a.total || 0), area: a.area || '', _yaEnLinea: true, lineaId: String(a.lineaId || '') }]; // ID-RECONSTRUCCION 10/10/2026
              }
              renderServicesForSlot(1);
              const _tot1fb = slotServices[1].reduce((s,v) => s + Number(v.price||0), 0);
              const _as1t = document.getElementById('as1Total'); if (_as1t) _as1t.textContent = '$' + _tot1fb;
              const _as1c = document.getElementById('as1SvcCount'); if (_as1c) _as1c.textContent = String(slotServices[1].length);
            }
            // SP / promo compartida / enganche → siempre mostrar modal de confirmación
            window.confirmarServicioObligatorio(1);
          }
        } else {
          window._as2Client = a.codigo;
          window._as2IdEspera = a.idEspera || window._takingId || ''; // ID del ticket de la 2ª clienta
          // R.5 · este es el camino de TOMAR (no loadStaffHome): también hay
          // que persistir la atención, o el bloque nativo queda undefined
          // justo después de tomar y se cae al flujo legacy.
          window._as2Aten = a || window._takingData || null;
          // 2A · comprobación DEV literal: fuenteReal (getAtenciones) O
          // fuente='LineasNativo' (tarjeta, que viaja en _takingData). Mirar solo
          // _as2Aten hacía que esta rama nunca corriera cuando getAtenciones
          // devuelve el objeto sin fuenteReal.
          window._as2EsNativo = (window._as2EsNativo === true)
            || _fuenteEsNativa(window._as2Aten)
            || _fuenteEsNativa(window._takingData);
          const initials2b = a.nombre.split(' ').map(n=>n[0]).join('').slice(0,2);
          const _as2avb = document.getElementById('as2Avatar');
          if (_as2avb) { _as2avb.textContent = initials2b; _as2avb.className = 'client-avatar' + (a.esTop ? ' is-top' : ''); }
          pintarNombre('as2Name', a.nombre, a.codigo, a.esTop);
          const _as2cdb = document.getElementById('as2Code'); if (_as2cdb) _as2cdb.textContent = a.codigo + (a.horaLlegada ? ' · Llegó ' + _hhmm(a.horaLlegada) : '');
          // Observación del ÁREA de la staff (limpia de marcadores internos).
          const obsText2 = _obsDeArea(a);
          document.getElementById('obs2Display').textContent = obsText2 || 'Sin observaciones';
          _setNotaRecepcion(2, a.observaciones);
          // Destacar si hay servicios previos en las observaciones
          if (obsText2 && obsText2.includes('✅')) {
            document.getElementById('obs2Display').style.color = 'var(--success-dark, #2a7a4b)';
            document.getElementById('obs2Display').style.fontWeight = '600';
          } else {
            document.getElementById('obs2Display').style.color = '';
            document.getElementById('obs2Display').style.fontWeight = '';
          }
          
          // Limpiar servicios previos
          slotServices[2] = [];
          document.getElementById('as2ServicesList').innerHTML = '';
          document.getElementById('as2SvcCount').textContent = '0';
          document.getElementById('as2Total').textContent = '$0';
          const prevInfo2 = document.getElementById('promoAssignedInfo2'); if (prevInfo2) prevInfo2.remove();

          // Detectar si viene de enganche (otra área ya completó parte del servicio) — POR SLOT
          const esEnganche2 = obsText2 && obsText2.includes('✅');
          window._esEnganche2 = esEnganche2;
          window._desgloseAcumulado = []; // reset al tomar nueva clienta

          // Si viene como enganche, guardar el historial anterior en desglose acumulado
          if (esEnganche2) {
            const partes2 = obsText2.split(' | ').filter(p => p.includes('✅'));
            window._desgloseAcumulado = partes2.map(p => {
              const match = p.match(/✅\s*(.*?)\s+completado por\s+(.*?)\s+·/);
              return match ? { staff: match[2].trim(), servicio: match[1].trim(), area: match[1].trim(), monto: 0, esHistorico: true } : null;
            }).filter(Boolean);
          }
          
          // Si viene con servicio normal asignado (NO promo), cargarlo
          if (a.servicio && a.servicio !== '—' && !a.promoNombre && !window._availablePromo) {
            const price = a.total || 0;
            let _svcNom2 = a.servicio;
            if (_svcNom2.trim().startsWith('{')) {
              try { const p2 = JSON.parse(_svcNom2); _svcNom2 = p2.nombre || p2.name || _svcNom2; } catch(e) {}
            }
            slotServices[2].push({
              name: _svcNom2,
              price: price,
              area: a.area
            });
            // Si tiene serviciosDetalle (mismo área combinado), cargar todos
            if (a.serviciosDetalle && a.serviciosDetalle.length > 1) {
              slotServices[2] = a.serviciosDetalle.map(sd => ({
                name: sd.servicio || sd.nombre || sd.name || '',
                price: Number(sd.monto || sd.precio || sd.price || 0),
                area: a.area, status: undefined,
                lineaId: String(sd.lineaId || sd.id || '') // ID-RECONSTRUCCION 10/10/2026
              }));
              const totalCombinado2 = slotServices[2].reduce((s, v) => s + Number(v.price), 0);
              renderServicesForSlot(2);
              document.getElementById('as2Total').textContent = '$' + totalCombinado2;
              document.getElementById('as2SvcCount').textContent = String(slotServices[2].length);
            } else {
              renderServicesForSlot(2);
              document.getElementById('as2Total').textContent = '$' + price;
              document.getElementById('as2SvcCount').textContent = '1';
            }
          }

          // Limpiar promo residual si este servicio no tiene promo
          if (!window._availablePromo) {
            const clientKeyClean2 = normalizeClientKey(a.nombre);
            if (activePromos[clientKeyClean2]) delete activePromos[clientKeyClean2];
          }
          
          // ── SP NATIVO · slotServices = SOLO MIS COMPONENTES (SLOT 2) ─────
          // Espejo exacto del bloque del slot 1. El área de cejas atiende dos
          // clientas a la vez, así que el segundo puesto necesita el mismo
          // tratamiento: sin esto, la promo ENTERA se empujaba encima del
          // componente aceptado y el total quedaba mal, igual que pasaba en el
          // slot 1 antes de corregirlo.
          var _atenNat2 = a || window._takingData || null;
          var _esNat2   = _fuenteEsNativa(_atenNat2) || _fuenteEsNativa(window._takingData);
          if (_esNat2) {
            window._as2Aten     = _atenNat2;
            window._as2EsNativo = true;
            var _yoNat2 = String((window.currentUser && window.currentUser.name) || '').toLowerCase();
            var _sdNat2 = Array.isArray(_atenNat2.serviciosDetalle) ? _atenNat2.serviciosDetalle : [];
            var _miasNat2 = _sdNat2.filter(function (sd) {
              return String(sd.staff || '').trim().toLowerCase() === _yoNat2
                  && String(sd.estado || '') !== 'anulado';
            });
            if (!_miasNat2.length && Array.isArray(window._depiItems)) {
              _miasNat2 = window._depiItems.filter(function (it) { return it.checked && it.id && !it.bloqueado; })
                .map(function (it) { return { id: it.id, servicio: it.nombre, monto: it.precio, area: it.area }; });
            }
            if (_miasNat2.length) {
              slotServices[2] = _miasNat2.map(function (sd) {
                return { name: sd.servicio || sd.nombre || sd.name,
                         price: Number(sd.monto || sd.precio || sd.price || 0),
                         area: sd.area || a.area || '', lineaId: String(sd.id || sd.lineaId || ''),
                         estado: String(sd.estado || '') };
              });
              var _totNat2 = slotServices[2].reduce(function (x, v) { return x + Number(v.price || 0); }, 0);
              try { renderServicesForSlot(2); } catch (eR2) {}
              var _e2t = document.getElementById('as2Total');    if (_e2t) _e2t.textContent = '$' + _totNat2;
              var _e2c = document.getElementById('as2SvcCount'); if (_e2c) _e2c.textContent = String(slotServices[2].length);
            }
            try { updateFinishButtons(2); } catch (eF2) {}
            // LAT-BTN-VERDE · ver nota del slot 1.
            if (a && _takenId && String(a.idEspera || '') === _takenId) {
              window._as2TomaHidratada = { ref: _takenId, t: Date.now() };
            }
          }
          if (window._availablePromo && !_esNat2) {
            const promoBasic = window._availablePromo;
            
            // Buscar la promo completa en PROMOS
            const promoFull = PROMOS.find(p => p.name === promoBasic.name);
            
            if (promoFull) {
              try { // Wrap promo loading to prevent crashes stopping confirmServiceModal
              // Guardar promo completa
              if (!window._assignedPromo) window._assignedPromo = {};
              window._assignedPromo[2] = promoFull;

              // ✅ AGREGAR: Auto-agregar la promo a slotServices para que el botón "Finalizar" funcione
              const myArea2 = user?.area || 'cejas';

              // Restaurar completedAreas PRIMERO — necesario para calcular precio correcto
              var restoredCompletedAreas2 = [];
              try {
                var _obsAllFields2 = String(a.observaciones || a.obs || a.obsGeneral || a.obsText || '');
                var _matchComp2 = _obsAllFields2.match(/_completedAreas:(\[[^\]]*\])/);
                if (_matchComp2) restoredCompletedAreas2 = JSON.parse(_matchComp2[1]);
              } catch(eComp2) { console.warn('completedAreas parse error (slot2):', eComp2); }

              // Para SP de enganche: usar a.precioMiArea (monto de esta área específica)
              // Para promo compartida: excluir completedAreas → la 2da staff ve solo su parte
              const precioMiAreaSP2 = Number(a.precioMiArea || 0);
              const _esMultiArea2 = (promoFull.division || []).length > 1;
              const myPrice2 = (!_esMultiArea2 && precioMiAreaSP2 > 0)
                ? precioMiAreaSP2
                : getMyPromoPrice(promoFull, myArea2, restoredCompletedAreas2);

              slotServices[2].push({
                name: promoFull.name,
                area: myArea2,
                price: myPrice2
              });

              // Actualizar UI
              renderServicesForSlot(2);
              document.getElementById('as2Total').textContent = '$' + myPrice2;
              document.getElementById('as2SvcCount').textContent = '1';

              // partes previas (promo compartida) — mostrar como historial readonly
              if (a.serviciosDetalle && a.serviciosDetalle.length > 0) {
                window._desgloseAcumulado = a.serviciosDetalle;
                const svcListEl2 = document.getElementById('as2ServicesList');
                if (svcListEl2) {
                  const histHtml2 = a.serviciosDetalle.map(function(d) {
                    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--success-bg);border-radius:12px;margin-bottom:8px;">'
                      + '<span style="font-size:16px;">&#x2705;</span>'
                      + '<div style="flex:1;"><div style="font-size:12px;font-weight:700;color:var(--success);">'
                      + (d.servicio || d.area || 'Servicio previo') + ' &middot; ' + (d.staff || '&mdash;')
                      + '</div><div style="font-size:11px;color:var(--success);">Completado</div></div>'
                      + '<div style="font-size:13px;font-weight:800;color:var(--success);">$' + (d.monto || 0) + '</div>'
                      + '</div>';
                  }).join('');
                  svcListEl2.insertAdjacentHTML('afterbegin', histHtml2);
                }
              }

              // Registrar promo activa con key normalizada
              const clientKey2 = normalizeClientKey(a.nombre);
              activePromos[clientKey2] = {
                promo: promoFull,
                startedBy: myArea2,
                completedAreas: restoredCompletedAreas2,
                _metadata: {
                  displayName: a.nombre,
                  clientCode: a.codigo,
                  registeredAt: Date.now()
                }
              };
              saveActivePromos(); // persistir

              // Actualizar botones de finalización con las completedAreas restauradas
              setTimeout(() => updateFinishButtons(2), 400);

              // Modificar el botón de promo para mostrar que hay una asignada
              const promoBtn = document.getElementById('promoBtn2');
              if (promoBtn) {
                promoBtn.innerHTML = '✓ Promo aplicada';
                promoBtn.style.background = 'var(--success)';
              }
              
              // Mostrar info de la promo asignada con servicios incluidos
              const infoDiv = document.createElement('div');
              infoDiv.id = 'promoAssignedInfo2';
              infoDiv.style.cssText = 'background: linear-gradient(135deg, #fff5f7 0%, #ffe8ef 100%); border: 2px solid #ff6b9d; padding: 12px 16px; border-radius: 12px; margin-bottom: 14px; font-size: 13px;';
              infoDiv.innerHTML = `
                <div style="font-weight: 700; color: #c44569; margin-bottom: 4px;">💝 Promo asignada por Mikaela</div>
                <div style="color: #1a1a1a; font-weight: 600; margin-bottom: 4px;">${promoFull.name}</div>
                <div style="color: #666; font-size: 11px; margin-bottom: 6px;">${promoFull.services}</div>
                <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px;">
                  ${promoFull.division.map(d => '<span style="background: white; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 100px; color: #c44569;">' + d.area + ' $' + d.monto + '</span>').join('')}
                </div>
                <div style="color: #666; font-size: 11px;">Podés aplicar esta o elegir otra si la clienta lo prefiere</div>
              `;
              const actionBtns = document.getElementById('as2ActionBtns');
              if (actionBtns) {
                actionBtns.parentNode.insertBefore(infoDiv, actionBtns);
              }

              // Mostrar banner de promasExtra si hay mas promos pendientes
              const promasExtraActuales2 = window._takingPromasExtra || [];
              if (promasExtraActuales2.length > 0) {
                const extraDiv2 = document.createElement('div');
                extraDiv2.id = 'promoExtraInfo2';
                extraDiv2.style.cssText = 'background: #fff8e1; border: 1.5px solid #f0c040; padding: 10px 14px; border-radius: 12px; margin-bottom: 12px; font-size: 12px;';
                extraDiv2.innerHTML = '<div style="font-weight:700;color:#8a6d00;margin-bottom:4px;">Despues de esta promo, la clienta tiene:</div>' +
                  promasExtraActuales2.map(function(p,i){ return '<div style="color:#5a4a00;font-weight:600;">' + (i+1) + '. ' + p.nombre + ' ($' + p.precio + ')</div>'; }).join('');
                if (actionBtns) actionBtns.parentNode.insertBefore(extraDiv2, actionBtns);
              }
              } catch(ePromo2) { console.error('Error cargando promo (slot2):', ePromo2); }
            }
          }
          
          if (user.area === 'pestanas') {
            const _pk2 = a.codigo.toLowerCase().replace(/-/g, '');
            apiGet('getFichaPestanas', { codigo: a.codigo }).then(pr2 => {
              if (pr2.success && pr2.fichas && pr2.fichas.length > 0) {
                if (!CLIENT_PROFILES[_pk2]) CLIENT_PROFILES[_pk2] = { name: a.nombre, code: a.codigo, pestanas: { fichas: [], history: [] } };
                if (!CLIENT_PROFILES[_pk2].pestanas) CLIENT_PROFILES[_pk2].pestanas = { fichas: [], history: [] };
                CLIENT_PROFILES[_pk2].pestanas.fichas = pr2.fichas;
                CLIENT_PROFILES[_pk2].pestanas.ultimaVisita = pr2.ultimaVisita;
              }
              loadPestFichaQuick(_pk2, 2);
            }).catch(() => loadPestFichaQuick(_pk2, 2));
          }

          // ── MANDAMIENTO #7: facial y cejas cargan ficha en slot 2 también ──
          if (String(user.area || '').trim().toLowerCase() === 'facial') {
            const _fKey2 = (a.codigo || '').toLowerCase().replace(/-/g, '');
            window._currentFacialClientKey = _fKey2;
            window._currentFacialClientNombre = a.nombre;
            window._currentFacialClientCodigo = a.codigo;
            const _fSvcs2 = slotServices[2] || [];
            window._currentFacialSvcName  = _fSvcs2.filter(s => s.status !== 'rechazado').map(s => s.name).join(' + ') || '';
            window._currentFacialSvcPrice = _fSvcs2.filter(s => s.status !== 'rechazado').reduce((s,v) => s + Number(v.price||0), 0);
            window._facialFichaSlot = 2;
            setTimeout(function() { _cargarFichaFacialStaff(_fKey2, a.codigo, a.nombre, 2); }, 400);
          }
          var _cqClear2 = document.getElementById('cejasQuick2');
          if (_cqClear2) { _cqClear2.innerHTML = ''; _cqClear2.style.display = 'none'; }
          {
            // INC-PROMO-FICHA-CEJAS-PERMANENTES · mismo decisor único.
            const _svcPig2 = _ticketTienePigmentoParaStaffActual({
              user: user,
              serviciosDetalle: a.serviciosDetalle,
              promoFull: window._assignedPromo ? window._assignedPromo[2] : null,
              slotServices: slotServices[2]
            });
            if (_svcPig2) {
              const _cKey2 = (a.codigo || '').toLowerCase().replace(/-/g, '');
              setTimeout(function() { loadCejasQuick(_cKey2, 2, a.codigo, a.nombre); }, 500);
            }
          }

          // Si es TM: cargar areas completas para slot 2 (todas las áreas de esta staff + completadas)
          if (window._as2IdEspera && window._as2IdEspera.startsWith('TM-')) {
            LineaService.obtenerGrupoTicket('').then(function(tmData2) {
              if (tmData2.success) {
                var tm2 = (tmData2.activos || []).find(function(t) { return t.idEspera === window._as2IdEspera; });
                if (tm2) {
                  window._tmAreasActuales2 = tm2.areas || [];
                  var user2b = window.currentUser;
                  // Cargar TODOS los servicios de esta staff que están en servicio
                  var misAreas2 = (tm2.areas || []).filter(function(ar) {
                    return ar.staff === (user2b && user2b.name) && String(ar.estado||'').toLowerCase() === 'en servicio';
                  });
                  // Áreas ya completadas (de cualquier staff) → mostrar como historial
                  var areasCompletadas2 = (tm2.areas || []).filter(function(ar) {
                    var e = String(ar.estado||'').toLowerCase();
                    return e === 'completado' || e === 'finalizado' || e === 'completada';
                  });

                  // PASO 1: slotServices + render (borra innerHTML)
                  if (misAreas2.length > 0) {
                    slotServices[2] = misAreas2.map(function(ar) {
                      return { name: ar.tentativo || ar.confirmado || '', price: ar.precio || 0, area: ar.area };
                    });
                    renderServicesForSlot(2);
                  }

                  // PASO 2: insertar chips completados DESPUÉS del render
                  var svcListElTM2 = document.getElementById('as2ServicesList');
                  if (areasCompletadas2.length > 0 && svcListElTM2) {
                    [...svcListElTM2.querySelectorAll('.tm-completado-chip')].forEach(function(el){ el.remove(); });
                    var histHtmlTM2 = areasCompletadas2.map(function(ar) {
                      return '<div class="tm-completado-chip" style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--success-bg);border-radius:12px;margin-bottom:8px;">'
                        + '<span style="font-size:16px;">✅</span>'
                        + '<div style="flex:1;"><div style="font-size:12px;font-weight:700;color:var(--success);">'
                        + (ar.tentativo || ar.area || 'Servicio previo')
                        + '</div><div style="font-size:11px;color:var(--success);">Completado</div></div>'
                        + '<div style="font-size:13px;font-weight:800;color:var(--success);">$' + (ar.precio || 0) + '</div>'
                        + '</div>';
                    }).join('');
                    svcListElTM2.insertAdjacentHTML('afterbegin', histHtmlTM2);
                  }

                  // PASO 3: total y contador
                  var totalActivosTM2 = (slotServices[2] || []).reduce(function(s,v){ return s + Number(v.price||0); }, 0);
                  var totalCompTM2 = areasCompletadas2.reduce(function(s,ar){ return s + Number(ar.precio||0); }, 0);
                  document.getElementById('as2Total').textContent = '$' + (totalActivosTM2 + totalCompTM2);
                  document.getElementById('as2SvcCount').textContent = String((slotServices[2]||[]).length + areasCompletadas2.length);

                  // Mostrar botones TM correctos en el panel desde el inicio
                  setTimeout(function() { updateFinishButtons(2); }, 600);
                }
              }
              window.confirmarServicioObligatorio(2);
            }).catch(function() {
              window.confirmarServicioObligatorio(2);
              updateFinishButtons(2);
            });
          } else {
            // FALLBACK (14/07): si tras las ramas normal/promo el slot quedó vacío
            // —caso típico: SP cuyo promoNombre no existe en el catálogo PROMOS del
            // front (p.ej. la clienta piloto de LINEAS)— cargar el servicio directo
            // desde la atención para que el modal "Servicio asignado" no muestre "—".
            if ((!slotServices[2] || slotServices[2].length === 0) && a.servicio && a.servicio !== '—') {
              const _det2 = Array.isArray(a.serviciosDetalle) ? a.serviciosDetalle : [];
              if (_det2.length > 0) {
                slotServices[2] = _det2.map(sd => ({
                  name: sd.servicio || sd.nombre || sd.name || '',
                  price: Number(sd.monto || sd.precio || sd.price || 0),
                  area: sd.area || a.area || '', esPromo: !!sd.esPromo, _yaEnLinea: true,
                  lineaId: String(sd.lineaId || sd.id || '') // ID-RECONSTRUCCION 10/10/2026
                }));
              } else {
                let _nm2 = String(a.servicio || '');
                if (_nm2.trim().startsWith('{')) { try { _nm2 = JSON.parse(_nm2).nombre || _nm2; } catch(e){} }
                slotServices[2] = [{ name: _nm2, price: Number(a.total || 0), area: a.area || '', _yaEnLinea: true, lineaId: String(a.lineaId || '') }]; // ID-RECONSTRUCCION 10/10/2026
              }
              renderServicesForSlot(2);
              const _tot2fb = slotServices[2].reduce((s,v) => s + Number(v.price||0), 0);
              const _as2t = document.getElementById('as2Total'); if (_as2t) _as2t.textContent = '$' + _tot2fb;
              const _as2c = document.getElementById('as2SvcCount'); if (_as2c) _as2c.textContent = String(slotServices[2].length);
            }
            window.confirmarServicioObligatorio(2);
          }
        }

        if (user && user.maxClients === 2) {
          if (!activeClients[name]) activeClients[name] = [];
          activeClients[name] = aten.map(at => ({ name: at.nombre, code: at.codigo, service: at.servicio }));
          updateCapacityUI(name);
        }
        
        // recargarAutorizacionesStaff se llama automaticamente desde show('activeService')
        // LAT-BTN-VERDE · toma nativa ya hidratada → sin espera artificial.
        if (window['_as' + (slot === 0 ? 1 : 2) + 'TomaHidratada']) {
          show(slot === 0 ? 'activeService' : 'activeService2');
        } else {
          setTimeout(() => { show(slot === 0 ? 'activeService' : 'activeService2'); }, 300);
        }
      }
    } catch (err) {
      console.error('Error cargando datos de la clienta:', err);
      // Fallback al comportamiento anterior
      if (user && user.maxClients === 2) {
        if (!activeClients[name]) activeClients[name] = [];
        const slot = activeClients[name].length;
        if (slot >= 2) {
          alert('Ya tenés 2 clientas en atención. Finalizá una para tomar otra.');
          return;
        }
        activeClients[name].push({ name: window._takingClient || 'Clienta', code: window._takingClientCode || window._as1Client || window._as2Client || '', service: window._takingService || 'Servicio' });
        updateCapacityUI(name);
        setTimeout(() => { show(slot === 0 ? 'activeService' : 'activeService2'); }, 300);
      } else {
        setTimeout(() => { show('activeService'); }, 300);
      }
    }
  }
  
  function applyAvailablePromo(slot) {
    const promo = window._availablePromosPerSlot ? window._availablePromosPerSlot[slot] : null;
    if (!promo) {
      alert('No hay promo disponible');
      return;
    }
    
    const user = window.currentUser;
    const clientName = document.getElementById('as' + slot + 'Name')?.textContent?.replace(' ⭐', '') || '';
    
    // Agregar servicio de la promo
    const servicioPromo = {
      name: 'Servicio promo: ' + promo.name,
      area: user.area,
      price: promo.price
    };
    
    // Reemplazar (no sumar): la clienta cambia al servicio de la promo.
    slotServices[slot] = [servicioPromo];
    
    // Actualizar UI de servicios
    renderServicesForSlot(slot);
    
    // Actualizar total
    const total = slotServices[slot].reduce((sum, s) => sum + Number(s.price), 0);
    document.getElementById('as' + slot + 'Total').textContent = '$' + total;
    document.getElementById('as' + slot + 'SvcCount').textContent = slotServices[slot].length;
    
    // Guardar en activePromos
    if (!window.activePromos) window.activePromos = {};
    window.activePromos[normalizeClientKey(clientName)] = { promo: promo };
    
    // Cambiar botón
    const promoBtn = document.getElementById('promoBtn' + slot);
    if (promoBtn) {
      promoBtn.textContent = '✓ Promo aplicada';
      promoBtn.style.background = 'var(--success)';
      promoBtn.onclick = null;
    }
    
    // Ocultar info de promo disponible
    const infoDiv = document.getElementById('promoAvailableInfo' + slot);
    if (infoDiv) infoDiv.remove();
  }
  
  function renderServicesForSlot(slot) {
    // INC-PROMO-FICHA-CEJAS-REENTRADA · resuelve la promo REAL de la clienta
    // igual que el render visible de más abajo (activePromos[clientKey].promo).
    // En reentrada/reload `_assignedPromo` no está reconstruido, así que el
    // helper caía a slotServices, donde el nombre es el genérico del combo
    // ("Combo 4 EP") y esSrvPigmento() nunca daba true. Fallback preservado.
    function _promoActivaDeSlot(s) {
      try {
        const _cnP = (document.getElementById('as' + s + 'Name')?.textContent || '').replace(' ⭐', '').trim();
        const _ckP = (typeof normalizeClientKey === 'function') ? normalizeClientKey(_cnP) : _cnP.toLowerCase();
        const _apP = window.activePromos && (activePromos[_ckP] || activePromos[_cnP]);
        if (_apP && _apP.promo) return _apP.promo;
      } catch (eP) {}
      return (window._assignedPromo ? window._assignedPromo[s] : null) || null;
    }
    // Después de renderizar, verificar si hay servicio pigmento y mostrar ficha quick
    setTimeout(function() {
      try {
        if (slot === 1) {
          const user2 = window.currentUser;
          {
            // INC-PROMO-FICHA-CEJAS-PERMANENTES · mismo decisor único en reentrada.
            const hasPig = _ticketTienePigmentoParaStaffActual({
              user: user2,
              promoFull: _promoActivaDeSlot(slot),
              slotServices: slotServices[slot]
            });
            const el = document.getElementById('cejasQuick' + slot);
            if (hasPig && el && el.style.display === 'none' && el.innerHTML.trim() === '') {
              const cod = window._as1Client || '';
              const nom = document.getElementById('as' + slot + 'Name')?.textContent?.replace(' ⭐','') || '';
              const cKey = cod.toLowerCase().replace(/-/g,'');
              if (cod) loadCejasQuick(cKey, slot, cod, nom);
            }
          }
        }
      } catch(ePig) {}
    }, 300);
    const services = slotServices[slot] || [];
    const listEl = document.getElementById('as' + slot + 'ServicesList');
    if (!listEl) return;

    // Buscar la promo activa de esta clienta para mostrar el nombre ESPECÍFICO de cada parte
    let _divPartes = [];
    try {
      const _cn = (document.getElementById('as' + slot + 'Name')?.textContent || '').replace(' ⭐', '').trim();
      const _ck = (typeof normalizeClientKey === 'function') ? normalizeClientKey(_cn) : _cn.toLowerCase();
      const _ap = window.activePromos && (activePromos[_ck] || activePromos[_cn]);
      if (_ap && _ap.promo && Array.isArray(_ap.promo.division)) _divPartes = _ap.promo.division;
    } catch (e) {}
    const _esCombo = _divPartes.length > 0;
    // Devuelve el nombre específico de la parte según el área del servicio (ej: "Depilacion de cejas")
    function _nombreParte(s) {
      if (s.subtitulo) return s.subtitulo;
      const areaN = String(s.area || '').toLowerCase().replace(/[^a-z]/g, '');
      const kw = ({ cejas: ['ceja', 'depil'], depilacion: ['ceja', 'depil'], pestanas: ['pesta', 'lash'], retiro_lifting: ['lifting', 'retiro'], facial: ['facial', 'limpieza'] })[areaN] || [areaN];
      const match = _divPartes.find(function (d) {
        const dn = String(d.servicio || d.area || '').toLowerCase();
        return kw.some(function (k) { return dn.includes(k); });
      });
      if (match) return match.servicio || match.area;
      return String(s.area || '').charAt(0).toUpperCase() + String(s.area || '').slice(1);
    }
    
    listEl.innerHTML = services.map((s, idx) => {
      const isPending = s.status === 'pendiente';
      const isApproved = s.status === 'aprobado';
      const isRejected = s.status === 'rechazado';
      const isCompleted = s.status === 'completado' || s.completada === true;
      // Enganche: primer servicio cuando viene de otra área, editable directamente (slot 1 Y slot 2)
      const _engancheActivoSlot = slot === 1 ? window._esEnganche : window._esEnganche2;
      const isEngancheEditable = idx === 0 && _engancheActivoSlot && !isPending && !isApproved;
      
      const bgColor = isPending ? '#fff3cd' : isRejected ? '#f8d7da' : isEngancheEditable ? '#f0f9ff' : 'var(--bg-card)';
      const borderStyle = isPending ? 'border: 2px solid #ffc107;' : isRejected ? 'border: 2px solid #dc3545;' : isEngancheEditable ? 'border: 2px solid #3b82f6;' : '';
      
      const statusBadge = isPending ? 
        '<div style="background: #ffc107; color: #856404; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 100px; margin-top: 4px; display: inline-block;">⏳ PENDIENTE AUTORIZACIÓN</div>' :
        isApproved ?
        '<div style="background: #28a745; color: white; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 100px; margin-top: 4px; display: inline-block;">✓ APROBADO</div>' :
        isRejected ?
        '<div style="background: #dc3545; color: white; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 100px; margin-top: 4px; display: inline-block;">✕ RECHAZADO</div>' :
        isEngancheEditable ?
        '<div style="background: #3b82f6; color: white; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 100px; margin-top: 4px; display: inline-block;">🔗 ENGANCHE · Podés cambiarlo</div>' :
        isCompleted ?
        '<div style="background:#e8f6ee; color:#1b7a3e; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 100px; margin-top: 4px; display: inline-block;">✅ COMPLETADO</div>' :
        '';
      
      const noteInfo = (isPending || isApproved) && s.note ? 
        `<div style="font-size: 10px; color: var(--ink-soft); margin-top: 4px; font-style: italic;">Por: ${s.requestedBy || 'Staff'} - "${s.note}"</div>` : '';

      // Estado de progreso para partes de un combo: ✅ Listo / 🟢 En curso
      const _esParteCombo = _esCombo && !isPending && !isRejected;
      const _parteCompletada = s.status === 'completado' || s.completada === true;
      const progresoBadge = (_esParteCombo && !_parteCompletada)
        ? '<div style="background:#fff4e6; color:#b45309; font-size:10px; font-weight:700; padding:3px 9px; border-radius:100px; margin-top:5px; display:inline-block;">🟢 En curso</div>'
        : '';
      
      // Botón de editar para enganche directo (sin autorización)
      const editBtn = isEngancheEditable
        ? `<button onclick="editEngancheService(${slot}, ${idx})" style="background: #3b82f6; border: none; color: white; cursor: pointer; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 8px;">✏️ Cambiar</button>`
        : ((!isPending && !isCompleted) ? `<button onclick="removeServiceItem(${slot}, ${idx})" style="background: none; border: none; color: var(--danger); cursor: pointer; font-size: 18px; padding: 4px;">✕</button>` : '');

      return `
      <div class="service-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: ${bgColor}; ${borderStyle} border-radius: 12px; margin-bottom: 8px; ${_parteCompletada ? 'opacity:0.85;' : ''}">
        <div style="flex: 1;">
          <div style="font-weight: 700; font-size: 14px;">${s.name}</div>
          <div style="font-size: 11px; color: var(--ink-soft); margin-top: 2px;">${_nombreParte(s)}</div>
          ${progresoBadge}
          ${statusBadge}
          ${noteInfo}
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="font-size: 16px; font-weight: 800; ${isPending ? 'opacity: 0.5;' : ''}">${isPending ? '⏳' : ''}$${s.price}</div>
          ${editBtn}
        </div>
      </div>
    `;
    }).join('');
  }
  
  function removeServiceItem(slot, idx) {
    if (!slotServices[slot]) return;
    const _removed = slotServices[slot][idx];   // capturar ANTES de quitar
    slotServices[slot].splice(idx, 1);
    renderServicesForSlot(slot);

    // Actualizar total
    const total = slotServices[slot].reduce((sum, s) => {
      if (s.status === 'pendiente' || s.status === 'rechazado') return sum;
      return sum + Number(s.price);
    }, 0);
    document.getElementById('as' + slot + 'Total').textContent = '$' + total;
    document.getElementById('as' + slot + 'SvcCount').textContent = slotServices[slot].filter(s => s.status !== 'rechazado').length;

    // ANULAR la línea del servicio quitado en LINEAS (queda como evidencia 'anulado').
    // Antes solo se re-sincronizaba el ticket y la línea del servicio quitado seguía
    // 'en_servicio' → se seguía cobrando y no figuraba anulada (caso Depilación de
    // cejas hombres $9). Solo aplica si el servicio ya tenía su propia línea.
    try {
      const _user = window.currentUser;
      const _idEspera = slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');
      const _clientCode = slot === 1 ? (window._as1Client || '') : (window._as2Client || '');
      if (_removed && _removed.name && _removed.status !== 'pendiente') {
        apiPost('anularLineaTicket', {
          idEspera: _idEspera,
          chicaNombre: (_user && _user.name) || '',
          clienteCodigo: _clientCode || '',
          servicio: _removed.name,
          monto: String(_removed.price != null ? _removed.price : ''),
          lineaId: _removed.lineaId || ''
        }).then(function (r) { console.log('🗑 Línea anulada:', r); })
          .catch(function (e) { console.warn('anularLineaTicket:', e); });
      }
    } catch (eAnul) { console.warn('[removeServiceItem] anular:', eAnul); }

    // Sincronizar cambio de servicios con el backend (actualiza col F en ListaEspera).
    // Los servicios que ya son línea propia (_yaEnLinea/authId) quedan excluidos del
    // string concatenado por _sinExtrasAut, así que esto no pisa las otras líneas.
    syncServiciosBackend(slot, total);
  }

  function editEngancheService(slot, idx) {
    // Staff 2 puede cambiar el servicio de enganche directamente, sin autorización
    window._editEngancheSlot = slot;
    window._editEngancheIdx = idx;
    const svc = slotServices[slot][idx];
    const user = window.currentUser;

    // Reusar el modal addService pero sin requerir nota y sin solicitar autorización
    const areaSel = document.getElementById('addSvcArea');
    areaSel.innerHTML = '<option value="">Seleccionar área...</option>';
    const areaMap = { cejas: 'Cejas', depilacion: 'Depilación', pestanas: 'Pestañas', retiro_lifting: 'Lifting / Retiro', facial: 'Facial' };
    Object.entries(areaMap).forEach(([val, label]) => {
      const opt = document.createElement('option');
      opt.value = val; opt.textContent = label;
      areaSel.appendChild(opt);
    });
    // Pre-seleccionar área del servicio actual
    const areaActual = user?.area || 'cejas';
    areaSel.value = areaActual;
    loadAddServiceCatalog();

    // Cambiar el título del modal y ocultar la nota obligatoria
    const modalTitle = document.querySelector('#addServiceModal .modal-title');
    if (modalTitle) modalTitle.textContent = '🔗 Cambiar servicio de enganche';
    const noteGroup = document.getElementById('addSvcNote')?.closest('.input-group');
    if (noteGroup) noteGroup.style.display = 'none';

    // Marcar como modo enganche para que confirmAddService lo trate diferente
    window._modoEnganche = true;

    document.getElementById('addServiceModal').classList.add('active');
  }

  // ── ROBUSTEZ: resolver el id del ticket activo desde el BACKEND si el local está vacío.
  // Evita el "no hay ticket / está vacío" al finalizar (que hoy se arregla saliendo y
  // re-entrando, justamente porque al re-entrar se re-lee fresco del backend).
  // Solo hace la llamada extra cuando el id FALTA → cero overhead en el caso normal.
  async function ensureIdEsperaFresco(slot) {
    slot = slot || 1;
    const key    = slot === 1 ? '_as1IdEspera' : '_as2IdEspera';
    const cliKey = slot === 1 ? '_as1Client'   : '_as2Client';
    const user = window.currentUser;
    if (!user) return window[key] || '';
    const clientCode = window[cliKey];
    const staffName  = String(user.name || '').trim();
    // ── ROBUSTEZ vs. TIEMPO ────────────────────────────────────────────────
    // Si el ticket queda abierto mucho rato en la app de la staff, el idEspera
    // en memoria puede quedar VIEJO o vacío (aunque el ticket sigue intacto en
    // el backend). Antes eso obligaba a refrescar la app manualmente y daba
    // "Ticket no encontrado" al finalizar / pasar a la siguiente área.
    // Ahora SIEMPRE re-resolvemos el idEspera real desde getAtenciones — la
    // MISMA fuente autoritativa que usa el refresh manual — antes de actuar.
    // Devuelve el id correcto y actual del ticket (TM-/SP-/LE-).
    try {
      const r = await apiGet('getAtenciones', { chica: staffName });
      const aten = (r && r.success && r.atenciones) ? r.atenciones : [];
      let cand = null;
      if (clientCode) cand = aten.find(a => String(a.codigo || '') === clientCode);
      if (!cand && aten.length) cand = aten[slot - 1] || aten[0]; // fallback por posición del slot
      if (cand && cand.idEspera) {
        if (window[key] !== cand.idEspera) {
          console.log('[ticket] idEspera re-resuelto del backend:', window[key], '→', cand.idEspera);
        }
        window[key] = cand.idEspera;
        if (!window[cliKey]) window[cliKey] = cand.codigo;
        return cand.idEspera;
      }
    } catch (e) { console.warn('ensureIdEsperaFresco error', e); }
    return window[key] || ''; // último recurso: lo que haya en memoria
  }

  async function syncServiciosBackend(slot, total, promoData) {
    const user = window.currentUser;
    if (!user) return;
    // Las partes COMPLETADAS del combo ya están registradas en el backend como áreas TM:
    // NO entran al sync ni al dedup por nombre (si no, colisionan por nombre con la parte
    // activa del mismo combo y se perdería una, además de inflar el total del área activa).
    const _allSync = slotServices[slot] || [];
    const _completadasSlot = _allSync.filter(s => s.status === 'completado' || s.completada === true);
    const _restoSync = _allSync.filter(s => !(s.status === 'completado' || s.completada === true));
    // ── DEDUP por nombre (solo activos/extras): un mismo servicio no debe contarse 2 veces.
    const _seenSync = {};
    const svcs = _restoSync.filter(s => {
      const k = String(s.name || '').trim().toLowerCase();
      if (!k) return false;
      if (_seenSync[k]) return false;
      _seenSync[k] = true;
      return true;
    });
    slotServices[slot] = _completadasSlot.concat(svcs);
    // FIX doble cobro del extra (C-1027 Melany Castro): los servicios EXTRA aprobados
    // por autorización (los que tienen authId) NO se fusionan al ticket. El backend ya
    // los registra aparte en ServiciosExtras + su propia línea en LINEAS. Si los
    // sumábamos acá, el total del ticket se inflaba y al finalizar se sumaban otra vez.
    const _activosSync = _sinExtrasAut(svcs)
      .filter(s => s.status !== 'rechazado' && s.status !== 'pendiente' && s.status !== 'enganche-enviado');
    const activeNames = _activosSync.map(s => s.name).join(' + ');
    if (!activeNames) return;
    const clientName = slot === 1
      ? (document.getElementById('as1Name')?.textContent?.replace(' ⭐', '') || '')
      : (document.getElementById('as2Name')?.textContent?.replace(' ⭐', '') || '');
    const clientCode = slot === 1 ? window._as1Client : window._as2Client;
    const idEspera = slot === 1 ? window._as1IdEspera : window._as2IdEspera;
    const totalEstaStaff = _activosSync.reduce((sum, s) => sum + Number(s.price || 0), 0);
    try {
      const payload = {
        chicaNombre   : user.name,
        clienteNombre : clientName,
        clienteCodigo : clientCode || '',
        servicios     : activeNames,
        total         : String(totalEstaStaff),
        tipo          : 'SN'
      };
      if (promoData) {
        payload.promoNombre    = promoData.promoNombre;
        payload.precioPromo    = promoData.precioPromo;
        payload.precioRegular  = promoData.precioRegular;
      }
      if (idEspera) payload.idEspera = idEspera;
      // FIX-SYNC-LINEAS-GUARD — la normalización local (dedup, _sinExtrasAut,
      // total, render) ya ocurrió arriba y se conserva para todos los slots.
      // Lo que NO debe ocurrir en un slot nativo es la escritura legacy en
      // ListaEspera: LINEAS es la fuente operativa y volver a leer ese espejo
      // pisaría estado/monto/servicio reales. Detector: el mismo que ya usa
      // todo el frontend nativo, nunca uno nuevo.
      if (typeof _esSlotNativoLineas === 'function' && _esSlotNativoLineas(slot)) return;
      await apiPost('updateServiciosAtencion', payload);
    } catch(e) { console.error('Error sync servicios:', e); }
  }
  
  // Opciones al finalizar servicio
  async function finishAndSendAll() {
    const slot = window._finishingSlot || 1;
    await ensureIdEsperaFresco(slot); // ROBUSTEZ: resolver id fresco si el local está vacío
    const user = window.currentUser;
    const clientName = document.getElementById('as' + slot + 'Name')?.textContent?.replace(' ⭐','') || '';
    const clientKey = normalizeClientKey(clientName);
    const promoData = activePromos[clientKey] || window._finishPromoData;

    // Para "hago toda la promo": usar lo que hay en slotServices (precio real de esta área)
    // Si completedAreas tiene áreas previas, no repetir el precio total — ya fue cobrado antes
    const svcsAprobados = (slotServices[slot] || []).filter(s => s.status !== 'rechazado' && s.status !== 'pendiente' && s.status !== 'enganche-enviado');
    const totalEnSlot = svcsAprobados.reduce((sum, s) => sum + Number(s.price || 0), 0);

    // Si no hay servicios en slot pero hay promo, cargar precio de esta área
    if (svcsAprobados.length === 0 && promoData && promoData.promo) {
      const myAreaAll = user?.area || 'cejas';
      const precioMiAreaAll = getMyPromoPrice(promoData.promo, myAreaAll, promoData.completedAreas || []);
      slotServices[slot] = [{ name: promoData.promo.name, price: precioMiAreaAll, area: myAreaAll }];
    }

    // FIX doble cobro: los extras con authId van en su propia línea, no en el ticket.
    const svcsAprobados2 = _sinExtrasAut(slotServices[slot] || []).filter(s => s.status !== 'rechazado' && s.status !== 'pendiente' && s.status !== 'enganche-enviado');
    const totalFinal = svcsAprobados2.reduce((sum, s) => sum + Number(s.price || 0), 0) || (promoData ? Number(promoData.promo.price) : 0);
    const svcNames = promoData ? promoData.promo.name : (svcsAprobados2.map(s => s.name).join(' + ') || 'Servicio');
    const precioRegularFinal = promoData ? String(Number(promoData.promo.regular || promoData.promo.price)) : String(totalFinal);

    // Llenar _finishingData y _finishingSlot para que finishAndSend tenga todo
    window._finishingSlot = slot;
    window._finishingData = {
      clientKey: clientKey,
      clientName: clientName,
      svcNames: svcNames,
      total: String(totalFinal),
      promoNombre: promoData ? promoData.promo.name : '',
      precioRegular: precioRegularFinal,
      idEspera: slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || ''),
      clienteCodigo: slot === 1 ? (window._as1Client || '') : (window._as2Client || ''),
      areasExtras: [],
      promasExtraPendientes: []
    };
    window._finishFullPromo = true;

    closeModal();
    await new Promise(r => setTimeout(r, 100));
    await finishAndSend();
  }

  async function cobrarPromoCompleta(slot) {
    slot = slot || window._finishingSlot || 1;
    await ensureIdEsperaFresco(slot); // ROBUSTEZ: re-resolver id real (ticket abierto mucho tiempo)
    const user = window.currentUser;
    if (!user) return;
    const clientName = document.getElementById('as' + slot + 'Name')?.textContent?.replace(' ⭐','') || '';
    const clientKey  = normalizeClientKey(clientName);
    const promoData  = activePromos[clientKey] || window._finishPromoData;
    if (!promoData || !promoData.promo) { alert('No hay datos de promo para esta clienta.'); return; }
    const promo         = promoData.promo;
    const precioPromo   = Number(promo.price   || 0);
    const precioRegular = Number(promo.regular || promo.price || 0);
    const promoNombre   = promo.name || 'Promo';
    const idEspera      = slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');
    const clienteCodigo = slot === 1 ? (window._as1Client   || '') : (window._as2Client   || '');
    const msg = `¿Cobrar promo completa "${promoNombre}" a nombre de ${user.name}?\n\n• Precio promo: $${precioPromo}\n• Todo el valor se asigna a ${user.name}\n• La clienta va directamente a cobro`;
    if (!confirm(msg)) return;
    slotServices[slot] = [{ name: promoNombre, price: precioPromo, area: user.area || '', status: 'aprobado' }];
    window._finishingSlot = slot;
    window._finishingData = {
      clientKey, clientName, svcNames: promoNombre,
      total: String(precioPromo), promoNombre, precioRegular: String(precioRegular),
      idEspera, clienteCodigo, areasExtras: [], promasExtraPendientes: [], _promoCompleta: true
    };
    window._finishFullPromo = true;
    showToast('⏳ Enviando a cobro...');
    try { await finishAndSend(); } catch(e) { alert('Error al enviar a cobro: ' + e.message); }
  }

  // ── MANDAMIENTO #6: staff toma precio completo de promo en ticket TM ──────
  // Cuando el área de esta staff tiene promo (precio < precioNormal),
  // puede optar por cobrar el precio normal completo en lugar del precio promo.
  async function cobrarPromoCompletaTM(slot) {
    slot = slot || window._finishingSlot || 1;
    await ensureIdEsperaFresco(slot); // ROBUSTEZ: re-resolver id real (ticket abierto mucho tiempo)
    const user = window.currentUser;
    if (!user) return;
    const idEspera = slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');
    if (!idEspera.startsWith('TM-')) return;

    let miAreaTM = null;
    let totalPromoCombo = 0;
    try {
      const _tmRaw = await LineaService.obtenerGrupoTicket(window._cobrarId || '');
      const tmData = { success: true, activos: _tmRaw ? [_tmRaw] : [] };
      if (tmData.success) {
        const tm = (tmData.activos || []).find(t => t.idEspera === idEspera);
        if (tm) {
          miAreaTM = (tm.areas || []).find(a => a.staff === user.name && String(a.estado||'').toLowerCase() === 'en servicio');
          totalPromoCombo = (tm.areas || []).reduce(function(s, a){
            if (!a || String(a.estado||'').toLowerCase() === 'cancelado') return s;
            return s + Number(a.precio || 0);
          }, 0);
        }
      }
    } catch(e) {}

    if (!miAreaTM) { alert('No se encontraron datos del área en servicio.'); return; }

    const precioPromoArea = Number(miAreaTM.precio || 0);
    if (!totalPromoCombo || totalPromoCombo <= 0) totalPromoCombo = precioPromoArea;
    const clientName   = document.getElementById('as' + slot + 'Name')?.textContent?.replace(' ⭐','') || '';

    const msg = `¿Asignar la PROMO COMPLETA a nombre de ${user.name}?\n\n• Valor completo de la promo: $${totalPromoCombo.toFixed(2)}\n• Todo el valor se le asigna a ${user.name}\n• La clienta va directamente a cobro\n\nUsar cuando la clienta paga la promo completa pero no realiza todas las áreas (ej: promo "pestañas y depilación de cejas" y solo se hace pestañas).`;
    if (!confirm(msg)) return;

    // Mostrar el valor COMPLETO de la promo a nombre de esta staff (no el precio normal)
    slotServices[slot] = [{ name: miAreaTM.tentativo || miAreaTM.confirmado || miAreaTM.area, price: totalPromoCombo, area: user.area || '', status: 'aprobado', _promoCompleta: true }];
    renderServicesForSlot(slot);
    document.getElementById('as' + slot + 'Total').textContent = '$' + totalPromoCombo.toFixed(2);

    window._finishingSlot = slot;
    window._finishingData = {
      clientKey: normalizeClientKey(clientName), clientName,
      svcNames: miAreaTM.tentativo || miAreaTM.area || 'Servicio',
      total: String(totalPromoCombo), promoNombre: miAreaTM.tentativo || '', precioRegular: String(totalPromoCombo),
      idEspera, areasExtras: [], promasExtraPendientes: [], _promoCompleta: true
    };
    window._finishFullPromo = true;
    showToast('⏳ Enviando promo completa a cobro...');
    try { await completarAreaMultiFinal(); } catch(e) { alert('Error: ' + e.message); }
  }

  // ===== PRIVACIDAD: la staff ve "código · iniciales" en vez del nombre completo =====
  function inicialesCliente(nombre) {
    const parts = String(nombre || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    const a = (parts[0][0] || '').toUpperCase();
    const b = parts.length > 1 ? (parts[parts.length - 1][0] || '').toUpperCase() : '';
    return b ? (a + '. ' + b + '.') : (a + '.');
  }
  function clienteDisplay(nombre, codigo) {
    const role = (window.currentUser && window.currentUser.role) || '';
    if (role === 'staff') {
      return codigo || inicialesCliente(nombre) || 'Clienta';
    }
    return nombre || codigo || 'Clienta';
  }
  // Pinta el nombre: textContent guarda el nombre REAL (lo leen cobros/operaciones);
  // data-mask guarda el enmascarado, que el CSS muestra solo a la staff.
  function pintarNombre(elId, nombre, codigo, esTop) {
    const el = document.getElementById(elId);
    if (!el) return;
    const star = esTop ? ' ⭐' : '';
    el.textContent = (nombre || '') + star;
    el.setAttribute('data-mask', clienteDisplay(nombre, codigo) + star);
  }

  // ===== SEGURIDAD: monitoreo de sesiones / dispositivos activos =====
  function getDeviceId() {
    let id = '';
    try { id = localStorage.getItem('nexserv_device_id') || ''; } catch(e) {}
    if (!id) {
      id = 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      try { localStorage.setItem('nexserv_device_id', id); } catch(e) {}
    }
    return id;
  }
  function getDeviceDesc() {
    const ua = navigator.userAgent || '';
    const os = /iPhone|iPad|iPod/i.test(ua) ? 'iPhone'
             : /Android/i.test(ua) ? 'Android'
             : /Windows/i.test(ua) ? 'PC Windows'
             : /Macintosh|Mac OS/i.test(ua) ? 'Mac' : 'Dispositivo';
    const br = /CriOS/i.test(ua) ? 'Chrome'
             : /FxiOS|Firefox/i.test(ua) ? 'Firefox'
             : /Chrome/i.test(ua) ? 'Chrome'
             : /Safari/i.test(ua) ? 'Safari' : '';
    let instalada = false;
    try {
      instalada = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    } catch(e) {}
    return os + (br ? ' · ' + br : '') + ' · ' + (instalada ? 'App instalada' : 'Navegador');
  }
  async function pingSesion(evento) {
    const u = window.currentUser;
    if (!u || !u.name) return null;
    try {
      return await apiPost('pingSesion', {
        staffName: u.name, rol: u.role || '',
        deviceId: getDeviceId(), dispositivo: getDeviceDesc(),
        evento: evento || 'ping'
      });
    } catch(e) { return null; }
  }
  function startHeartbeat(esLogin) {
    if (window._heartbeatTimer) clearInterval(window._heartbeatTimer);
    pingSesion(esLogin ? 'login' : 'reabrir').then(function(res){
      const u = window.currentUser;
      if (u && u.role !== 'owner' && res && (res.aprobacion === 'pendiente' || res.aprobacion === 'bloqueado')) {
        bloquearPorDispositivo(res.aprobacion);
      }
    });
    window._heartbeatTimer = setInterval(function(){ pingSesion('ping'); }, 45000);
  }
  function stopHeartbeat() {
    if (window._heartbeatTimer) { clearInterval(window._heartbeatTimer); window._heartbeatTimer = null; }
    if (window._lockPoll) { clearInterval(window._lockPoll); window._lockPoll = null; }
  }
  function bloquearPorDispositivo(estado) {
    document.querySelectorAll('.screen').forEach(function(s){ s.classList.remove('active'); });
    const lock = document.getElementById('deviceLock');
    const msg = document.getElementById('deviceLockMsg');
    const ico = document.getElementById('deviceLockIcon');
    if (estado === 'bloqueado') {
      if (msg) msg.textContent = 'Este dispositivo fue bloqueado por el administrador. Si crees que es un error, contacta al dueño.';
      if (ico) ico.textContent = '⛔';
      if (window._lockPoll) { clearInterval(window._lockPoll); window._lockPoll = null; }
    } else {
      if (msg) msg.textContent = 'Dispositivo nuevo detectado. Estamos esperando que el administrador lo autorice. Esta pantalla se actualizará sola cuando te aprueben.';
      if (ico) ico.textContent = '🔒';
      if (window._lockPoll) clearInterval(window._lockPoll);
      window._lockPoll = setInterval(verificarDesbloqueo, 8000);
    }
    if (lock) lock.classList.add('active');
  }
  async function verificarDesbloqueo() {
    const u = window.currentUser;
    if (!u) return;
    try {
      const r = await apiGet('estadoDispositivo', { staffName: u.name, deviceId: getDeviceId() });
      if (r && r.aprobacion === 'aprobado') {
        if (window._lockPoll) { clearInterval(window._lockPoll); window._lockPoll = null; }
        const lock = document.getElementById('deviceLock');
        if (lock) lock.classList.remove('active');
        show(u.screen || 'staffHome');
      } else if (r && r.aprobacion === 'bloqueado') {
        bloquearPorDispositivo('bloqueado');
      }
    } catch(e) {}
  }

  function textoUltimaVez(min) {
    if (min == null || min >= 999999) return 'sin datos';
    if (min < 1) return 'hace instantes';
    if (min < 60) return 'hace ' + min + ' min';
    const h = Math.floor(min / 60);
    if (h < 24) return 'hace ' + h + ' h';
    const d = Math.floor(h / 24);
    return 'hace ' + d + ' día' + (d > 1 ? 's' : '');
  }
  // ── Modo de descanso: bloquear/permitir acceso por staff ──────────────
  function toggleDescansoPanel() {
    const panel = document.getElementById('descansoPanel');
    const caret = document.getElementById('descansoCaret');
    if (!panel) return;
    const abierto = panel.style.display !== 'none';
    if (abierto) {
      panel.style.display = 'none';
      if (caret) caret.textContent = '▼';
    } else {
      panel.style.display = 'block';
      if (caret) caret.textContent = '▲';
      loadDescansoPanel();
    }
  }
  async function loadDescansoPanel() {
    const panel = document.getElementById('descansoPanel');
    if (!panel) return;
    panel.innerHTML = '<div style="text-align:center;padding:14px;color:var(--ink-faint);font-size:13px;">Cargando…</div>';
    let cfg = {};
    try { const r = await apiGet('getDescanso'); if (r && r.success) cfg = r.config || {}; } catch(e) {}
    window._descansoCfg = cfg;
    const staff = ['Mikaela','Diana','Yadira','Keyla','Maria','Lesly','Laura','Rosa'];
    let html = '<div class="card" style="padding:14px 16px;">'
      + '<div style="text-align:center;font-weight:700;font-size:13px;margin-bottom:4px;">🌙 Modo de descanso</div>'
      + '<div style="text-align:center;font-size:11px;color:var(--ink-soft);margin-bottom:10px;line-height:1.4;">Si una staff está bloqueada y abre la app, verá:<br>"Estás en tu tiempo de descanso, disfrútalo en familia"</div>'
      + '<div style="display:flex;justify-content:flex-end;gap:10px;font-size:10px;color:var(--ink-soft);margin-bottom:4px;padding-right:6px;"><span style="width:38px;text-align:center;">Bloqueado</span><span style="width:38px;text-align:center;">Disponible</span></div>';
    staff.forEach(function(n) {
      const blocked = cfg[n] === true;
      html += '<div style="display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--line);">'
        + '<div style="flex:1;font-size:14px;font-weight:600;color:var(--ink);">' + n + '</div>'
        + '<button onclick="setDescansoStaff(\'' + n + '\',true)" title="Bloquear acceso" style="width:38px;height:34px;border-radius:10px;border:none;cursor:pointer;font-size:15px;background:' + (blocked ? '#e5484d' : 'var(--bg)') + ';color:' + (blocked ? '#fff' : 'var(--ink-faint)') + ';">🔒</button>'
        + '<button onclick="setDescansoStaff(\'' + n + '\',false)" title="Permitir acceso" style="width:38px;height:34px;border-radius:10px;border:none;cursor:pointer;font-size:15px;background:' + (!blocked ? '#2d9d5a' : 'var(--bg)') + ';color:' + (!blocked ? '#fff' : 'var(--ink-faint)') + ';">🔓</button>'
        + '</div>';
    });
    html += '</div>';
    panel.innerHTML = html;
  }
  async function setDescansoStaff(staff, bloqueado) {
    try {
      await apiPost('setDescanso', { staff: staff, bloqueado: bloqueado });
      window._descansoCacheTs = 0;  // invalidar caché: el cambio debe verse ya
      if (!window._descansoCfg) window._descansoCfg = {};
      if (bloqueado) window._descansoCfg[staff] = true; else delete window._descansoCfg[staff];
      showToast(bloqueado ? ('🔒 ' + staff + ' en descanso') : ('🔓 ' + staff + ' habilitada'));
      loadDescansoPanel();
    } catch(e) { alert('No se pudo actualizar: ' + e.message); }
  }
  window.toggleDescansoPanel = toggleDescansoPanel;
  window.setDescansoStaff = setDescansoStaff;

  async function loadSesiones() {
    const cont = document.getElementById('sesionesList');
    if (!cont) return;
    cont.innerHTML = '<div class="card" style="text-align:center; padding:20px; color:var(--ink-faint); font-size:13px;">Cargando…</div>';
    try {
      const r = await apiGet('getSesiones');
      const modo = (r && r.modo) || 'abierto';
      let html = '';
      if (modo === 'estricto') {
        html += '<div class="card" style="margin-bottom:14px; padding:14px; border-left:4px solid var(--success);">'
              + '<div style="font-weight:700; font-size:14px; margin-bottom:4px;">🔒 Bloqueo activado</div>'
              + '<div style="font-size:12px; color:var(--ink-soft); line-height:1.5; margin-bottom:10px;">Los dispositivos nuevos quedan en espera de tu autorización.</div>'
              + '<button onclick="toggleModoSeguridad(\'abierto\')" style="width:100%; padding:10px; background:var(--bg-card); border:1.5px solid var(--line); border-radius:var(--radius-pill); font-family:inherit; font-size:12px; font-weight:700; cursor:pointer; color:var(--ink-soft);">Desactivar (volver a modo registro)</button>'
              + '</div>';
      } else {
        html += '<div class="card" style="margin-bottom:14px; padding:14px; border-left:4px solid var(--warning);">'
              + '<div style="font-weight:700; font-size:14px; margin-bottom:4px;">📝 Modo registro</div>'
              + '<div style="font-size:12px; color:var(--ink-soft); line-height:1.5; margin-bottom:10px;">Ahora cualquier dispositivo que abra la app se guarda como aprobado. Dejalo así hasta que todas hayan entrado desde su teléfono; después activá el bloqueo.</div>'
              + '<button onclick="toggleModoSeguridad(\'estricto\')" style="width:100%; padding:10px; background:var(--ink); color:#fff; border:none; border-radius:var(--radius-pill); font-family:inherit; font-size:12px; font-weight:700; cursor:pointer;">🔒 Activar bloqueo de dispositivos nuevos</button>'
              + '</div>';
      }
      if (!r || !r.success || !r.sesiones || r.sesiones.length === 0) {
        cont.innerHTML = html + '<div class="card" style="text-align:center; padding:24px; color:var(--ink-faint); font-size:13px;">Aún no hay dispositivos registrados.<br>Cuando alguien abra la app, aparecerá aquí.</div>';
        return;
      }
      const porStaff = {};
      r.sesiones.forEach(function(s){
        const k = s.staff || '—';
        if (!porStaff[k]) porStaff[k] = [];
        porStaff[k].push(s);
      });
      Object.keys(porStaff).forEach(function(staff){
        const devs = porStaff[staff];
        const algunoActivo = devs.some(function(d){ return d.activo; });
        const staffEsc = staff.replace(/'/g, "\\'");
        html += '<div class="card" style="margin-bottom:10px; padding:14px;">'
              + '<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">'
              + '<span style="font-weight:800; font-size:15px;">' + staff + '</span>'
              + '<span style="font-size:11px; color:var(--ink-faint);">' + (devs[0].rol || '') + '</span>'
              + (algunoActivo
                  ? '<span style="margin-left:auto; background:var(--success-bg); color:var(--success); font-size:10px; font-weight:700; padding:3px 8px; border-radius:100px;">🟢 En línea</span>'
                  : '<span style="margin-left:auto; background:var(--bg); color:var(--ink-faint); font-size:10px; font-weight:700; padding:3px 8px; border-radius:100px;">⚪ Desconectada</span>')
              + '</div>';
        devs.forEach(function(d){
          const conn = d.activo ? '🟢 abierta ahora' : ('⚪ ' + textoUltimaVez(d.minutosDesde) + (d.ultimoPing ? ' · ' + d.ultimoPing : ''));
          let badge;
          if (d.aprobacion === 'pendiente') badge = '<span style="background:#fdf0d5; color:#a06a00; font-size:10px; font-weight:700; padding:2px 7px; border-radius:100px;">⏳ Pendiente</span>';
          else if (d.aprobacion === 'bloqueado') badge = '<span style="background:#fde2e2; color:var(--danger); font-size:10px; font-weight:700; padding:2px 7px; border-radius:100px;">⛔ Bloqueado</span>';
          else badge = '<span style="background:var(--success-bg); color:var(--success); font-size:10px; font-weight:700; padding:2px 7px; border-radius:100px;">✓ Aprobado</span>';
          const devEsc = String(d.deviceId).replace(/'/g, "\\'");
          html += '<div style="padding:8px 0; border-top:1px solid var(--line);">'
                + '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">'
                + '<div style="font-size:12px; color:var(--ink-soft);">' + (d.dispositivo || 'Dispositivo') + '</div>'
                + badge
                + '</div>'
                + '<div style="font-size:11px; color:' + (d.activo ? 'var(--success)' : 'var(--ink-faint)') + '; margin-top:2px;">' + conn + '</div>';
          let btns = '';
          if (d.aprobacion !== 'aprobado') btns += '<button onclick="aprobarDispositivo(\'' + staffEsc + '\',\'' + devEsc + '\')" style="flex:1; padding:8px; background:var(--success); color:#fff; border:none; border-radius:var(--radius-pill); font-family:inherit; font-size:12px; font-weight:700; cursor:pointer;">✓ Aprobar</button>';
          if (d.aprobacion !== 'bloqueado') btns += '<button onclick="bloquearDispositivo(\'' + staffEsc + '\',\'' + devEsc + '\')" style="flex:1; padding:8px; background:#fff; color:var(--danger); border:1.5px solid var(--danger); border-radius:var(--radius-pill); font-family:inherit; font-size:12px; font-weight:700; cursor:pointer;">⛔ Bloquear</button>';
          if (btns) html += '<div style="display:flex; gap:8px; margin-top:8px;">' + btns + '</div>';
          html += '</div>';
        });
        html += '</div>';
      });
      cont.innerHTML = html;
    } catch(e) {
      cont.innerHTML = '<div class="card" style="text-align:center; padding:20px; color:var(--danger); font-size:13px;">Error al cargar sesiones</div>';
    }
  }
  async function aprobarDispositivo(staff, deviceId) {
    try { await apiPost('setAprobacion', { staff: staff, deviceId: deviceId, estado: 'aprobado' }); } catch(e){}
    loadSesiones();
  }
  async function bloquearDispositivo(staff, deviceId) {
    if (!confirm('¿Bloquear este dispositivo? La persona no podrá usar la app desde ahí hasta que lo apruebes.')) return;
    try { await apiPost('setAprobacion', { staff: staff, deviceId: deviceId, estado: 'bloqueado' }); } catch(e){}
    loadSesiones();
  }
  async function toggleModoSeguridad(modo) {
    try { await apiPost('setModoSeguridad', { modo: modo }); } catch(e){}
    loadSesiones();
  }

  function showConfirmServiceModal(slot) {
    // ── SP NATIVO · SIN SEGUNDA CONFIRMACIÓN ─────────────────────────────────
    // En un ticket LineasNativo la staff YA eligió qué componentes hace, en el
    // modal "¿Tomar esta clienta?" (que es la confirmación buena y la única que
    // debe existir). Este modal es el legacy de promo: vuelve a preguntar
    // "Confirmar / Cambiar / Cancelar servicio" sobre la promo COMPLETA, y por
    // eso reaparecían los 3 componentes cuando la staff solo aceptó 2 — la
    // segunda confirmación contradice la selección que ella acaba de hacer.
    // El ticket ya está tomado y las líneas escritas: no hay nada que confirmar.
    if (_esSlotNativoLineas(slot)) {
      const _m = document.getElementById('confirmServiceModal');
      if (_m) _m.classList.remove('active');
      return;
    }
    const slotStr = String(slot);
    const clientName = document.getElementById('as' + slotStr + 'Name')?.textContent?.replace(' ⭐','') || '';
    const svcs = slotServices[slot] || [];
    const svcName = svcs.length > 0 ? svcs.map(s => s.name).join(' + ') : '—';
    const svcPrice = svcs.reduce((sum, s) => sum + Number(s.price || 0), 0);
    const idEspera = slot === 1 ? (window._as1IdEspera || '') : (window._as2IdEspera || '');
    const esTM = idEspera.startsWith('TM-');

    pintarNombre('confirmSvcClientName', clientName, (slot === 1 ? window._as1Client : window._as2Client), false);
    window._confirmSvcSlot = slot;

    // ── TM: SIEMPRE traer el grupo completo fresco antes de renderizar el modal.
    //    Las áreas solo se precargaban en loadClientAfterTake (post-toma), así que
    //    la 2ª staff recién asignada por Mikaela veía el modal VACÍO. Ahora se
    //    consulta el ticket completo para que CUALQUIER staff vea la lista total:
    //    completadas ✅, las suyas (checkables) y las de otra área con candado 🔒.
    var _tmReadyKey = '_confirmSvcTMReady' + slot;
    if (esTM && !window[_tmReadyKey]) {
      window[_tmReadyKey] = true;

      // ── PILOTO: leer el ticket completo desde LINEAS (getTicketLineas) ─────────
      // Solo para clientas piloto. Clientas reales siguen con obtenerGrupoTicket
      // (TicketMulti, máx 4) hasta que el modal general migre. Aislamiento estricto.
      var _codigoCli = String(slot === 2 ? (window._as2Client || '') : (window._as1Client || '')).trim();
      if (window._esPilotoTicketLineas && window._esPilotoTicketLineas(_codigoCli)) {
        var _u = window.currentUser || {};
        // Códigos de IDENTIDAD: bloquean el modal, NUNCA hacen fallback a TicketMulti
        // (abrir legacy mostraría otro ticket y anularía la protección de identidad).
        var _ERRORES_IDENTIDAD = ['TICKET_CLIENT_MISMATCH', 'TICKET_MIXED_CLIENTS', 'TICKET_NOT_FOUND'];
        apiGet('getTicketLineas', {
          ticketRef: _ticketBaseId(idEspera),          // quita ':slot' → ticket madre
          codigo:    _codigoCli,                        // P#5: código real (texto)
          areaStaff: String(_u.area || '')              // P#5: área real de la staff
        }).then(function(r) {
          if (!r || r.success === false) {
            var _code = r && r.errorCode;
            // Corrección #1: identidad → bloquear, mostrar error, SIN fallback.
            if (_ERRORES_IDENTIDAD.indexOf(_code) !== -1) {
              console.error('[PILOTO getTicketLineas] IDENTIDAD bloqueada:', _code, r);
              closeModal();
              alert('⚠️ No se puede abrir este ticket: ' +
                (_code === 'TICKET_CLIENT_MISMATCH' ? 'no pertenece a esta clienta.' :
                 _code === 'TICKET_MIXED_CLIENTS'  ? 'tiene clientas mezcladas.' :
                 'no se encontró.') +
                '\n\nAvisá a soporte. (' + _code + ')');
              return;   // NO fallback
            }
            // Error técnico/desconocido → lanzar para que el catch haga fallback legacy.
            throw new Error(_code || 'GET_TICKET_LINEAS_FAILED');
          }
          var arr = _lineasLineasAAreasModal(r);         // mapear lineasActivas → shape del modal
          if (slot === 2) window._tmAreasActuales2 = arr; else window._tmAreasActuales = arr;
          showConfirmServiceModal(slot);
        }).catch(function(error) {
          // Solo errores TÉCNICOS llegan acá (conexión, ruta, timeout). Los de identidad
          // ya retornaron arriba sin lanzar. Fallback legacy EXPLÍCITO (P#4).
          var _msg = String(error && error.message || error || '');
          if (_ERRORES_IDENTIDAD.indexOf(_msg) !== -1) {
            // Defensa extra: si por algún camino un error de identidad llegó como throw,
            // NO hacer fallback.
            console.error('[PILOTO getTicketLineas] identidad en catch, sin fallback:', _msg);
            closeModal();
            alert('⚠️ No se puede abrir este ticket (' + _msg + ').');
            return;
          }
          console.warn('[PILOTO getTicketLineas fallback técnico]', error);
          return LineaService.obtenerGrupoTicket(idEspera).then(function(tm) {
            var arrL = (tm && tm.areas) ? tm.areas : [];
            if (slot === 2) window._tmAreasActuales2 = arrL; else window._tmAreasActuales = arrL;
            showConfirmServiceModal(slot);
          });
        });
        return;
      }

      LineaService.obtenerGrupoTicket(idEspera).then(function(tm) {
        var arr = (tm && tm.areas) ? tm.areas : [];
        if (slot === 2) window._tmAreasActuales2 = arr; else window._tmAreasActuales = arr;
        showConfirmServiceModal(slot);
      }).catch(function() { showConfirmServiceModal(slot); });
      return;
    }
    window[_tmReadyKey] = false;

    // Si hay desglose previo (promo compartida), mostrarlo en el modal
    const desgloseHtml = (window._desgloseAcumulado || []).map(function(d) {
      return '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--success-bg);border-radius:10px;margin-bottom:6px;">'
        + '<span style="font-size:14px;">&#x2705;</span>'
        + '<div style="flex:1;font-size:11px;font-weight:700;color:var(--success);">' + (d.servicio||d.area||'Servicio previo') + ' &middot; ' + (d.staff||'') + '</div>'
        + '<div style="font-size:12px;font-weight:800;color:var(--success);">$' + (d.monto||0) + '</div>'
        + '</div>';
    }).join('');

    const tmAreasSlot = slot === 2 ? window._tmAreasActuales2 : window._tmAreasActuales;
    if (esTM && tmAreasSlot) {
      // ── TICKET MULTI: mostrar TODAS las áreas con checkboxes ──
      // La staff puede marcar cuáles va a hacer ella (toma todas las marcadas de una vez)
      const areas = tmAreasSlot;
      const areaIcons = { cejas:'<svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M11.4,12.2l-6.5,2.4c-.9.3-2-.1-2.3-1.1l-.5-1.9c-.1-.3,0-.7.4-.8l8.4-2.7c1.7-.4,3.6-.3,5.3.2s2.3.9,3.2,1.6,1.8,1.8,2.4,2.9.1.6-.1.8-.5.2-.8,0c-2.7-2-6.3-2.6-9.5-1.5Z\"/></svg>', depilacion:'<svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M6.6,21.2c-2.5-1.4-4.1-4.1-4.1-7s.2-.5.3-.6c.6-.6,1.8-.9,2.6-1.1,1.1-.2,2.1-.4,3.2-.4h2.1c0,0,0-4.2,0-4.2,0-.2-.2-.3-.3-.3s-.3.1-.3.3v1.9c0,.5-.4,1-.9,1s-1-.4-1-1v-1.9c0-.2-.1-.3-.3-.3s-.3.1-.3.3c0,.5-.4,1-.9,1s-1-.4-1-1v-3.2c0-.9.7-1.6,1.6-1.6h12.7c.9,0,1.5.7,1.6,1.5s-.6,1.6-1.5,1.6h-7.3c0,.1,0,.2,0,.4v5.4c1.5.1,3,.3,4.4.9.6.3,1.3.6,1.3,1.4,0,1.3-.4,2.6-1,3.8s-1.8,2.3-3.1,3c-2.4,1.3-5.3,1.3-7.7,0ZM9.5,7.9c0-.6.4-1,1-1s.9.4.9,1v5.4c0,.2.1.4.3.4s.3-.1.3-.3v-6.8c0-.8.3-1.6.9-2.2s.2-.3.3-.5h-5.9c-.5,0-1,.4-1,.9v3.2c0,.2.1.3.3.3s.3-.1.3-.3c0-.5.4-1,1-1s.9.4.9,1v1.9c0,.2.2.3.3.3s.3-.1.3-.3v-1.9ZM20,5.7c.6,0,.9-.5.9-1s-.4-.9-.9-.9h-6.1c-.3.9-.8,1-1,1.9h7.2ZM17.6,14.1c-.8-.8-3.8-1.2-5-1.3v.5c0,.5-.5,1-1,.9s-.9-.4-.9-1v-.6c-2,0-4.5.1-6.3.8s-1.3.5-1.3.8,1.1.8,1.5.9c2.9.8,6.9.8,9.9.4.9-.1,1.7-.3,2.5-.7s1-.5.7-.8ZM7.9,16.4c-1.4-.1-3.5-.4-4.7-1.1.5,3.6,3.6,6.3,7.2,6.3s6.8-2.7,7.3-6.3c-.5.3-1.1.5-1.6.6-2.5.6-5.6.7-8.2.5Z"/></svg>', pestanas:'<svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M11.6,8.6l-6.5,2.4c-.9.3-2-.1-2.3-1.1l-.8-2.4c-.1-.3,0-.7.4-.8l8.7-2.1c1.7-.4,3.6-.3,5.3.2s2.3.9,3.2,1.6,1.8,1.8,2.4,2.9.1.6-.1.8-.5.2-.8,0c-2.7-2-6.3-2.6-9.5-1.5ZM4.7,9.9l6.4-2.3c2.7-1,5.6-.9,8.3.2-2-2-5.5-2.7-8.1-2l-8,2,.6,1.8c.1.3.4.5.8.4Z\"/><path d=\"M9.6,17l-.4,1.7c0,.3-.4.5-.7.4s-.5-.4-.5-.7l.4-1.8c-.7-.2-1.2-.5-1.8-.8l-1,1.6c-.2.3-.6.3-.8.1s-.3-.6-.1-.8l.9-1.4-.9-.5c-.3-.1-.4-.5-.2-.8s.5-.4.8-.3c1.1.5,1.9,1,3,1.5,3,1.3,6.4,1,9.1-.7s1.2-.8,1.7-1.3.6-.5.9-.7.6,0,.8.1.1.6-.1.8l-2.2,1.6,1,1.5c.2.3,0,.6-.1.8s-.6.1-.8-.1l-1-1.5c-.6.3-1.2.6-1.9.8l.4,1.7c0,.3-.1.6-.4.7s-.6,0-.7-.4l-.4-1.7c-.6.1-1.2.2-1.8.2v1.8c0,.3-.3.6-.6.6s-.6-.3-.6-.6v-1.7c-.6,0-1.2-.1-1.8-.3Z\"/></svg>', retiro_lifting:'✨', facial:'<svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M13.9,17.8c-1.3,1.3-3.4.5-5.1.6-.1,1.3-.8,2.5-1.7,3.4s-.5.1-.6,0-.1-.4,0-.6c.5-.5.9-1.1,1.2-1.7.8-1.8-.3-3.4-1-5.1s-.6-2.9,0-4.3c1.1-2.6,4.7-3.8,5.2-7.6s.3-.4.5-.4.4.3.3.5l-.2.8c1.1,1.2,1.5,2.8,1.2,4.4s-.2.7-.1,1.1c.2,1,1.1,1.7,1.5,2.8s0,1.2-.5,1.5c0,.5,0,.9-.2,1.3.2.5.1,1-.2,1.4v.6c.1.5,0,.9-.3,1.2ZM13.5,15.6c.1-.2.2-.3.2-.5-.4,0-.7.1-1,.1s-.5-.2-.5-.5.2-.4.5-.4.7-.1,1.1-.3c.1-.6-.2-1.2.4-1.4s.4-.3.3-.6c-.4-1.1-1.4-1.9-1.6-3s.9-2.7-.5-4.7c-.4,1-1.1,1.8-1.9,2.6h1.6c.3,0,.4.3.3.5s-.3.3-.6.3c-1,0-2.1,0-2.9.7s-1,1-1.3,1.7c-.5,1.2-.5,2.5,0,3.7s1,2.2,1.3,3.5h1.7c1,.2,2.2.4,2.9-.4s-.2-1.1.2-1.6Z"/><path d=\"M4.6,15.5c-.1,1.3-.8,2.2-1.7,3s-.5.2-.6,0-.1-.5,0-.7c1.1-1,1.5-1.9,1.5-3.3s0-1.7,0-2.5c0-1.6.6-3,1.6-4.3s.9-1.1,1.5-1.5l1.6-1.3c.2-.1.5,0,.6,0s.1.4,0,.6l-1.4,1.2c-.5.4-1,.9-1.4,1.4-.9,1.1-1.4,2.3-1.5,3.7s0,2.5-.1,3.7Z"/><path d=\"M18.6,8.8c-.1.3-.4.5-.7.5s-.6-.1-.7-.4l-.4-1-.9-.3c-.3-.1-.5-.4-.5-.7s.2-.6.5-.7l.9-.3.3-.9c.1-.3.4-.5.7-.5s.6.1.7.4l.4.9.8.3c.3.1.5.4.5.7s-.2.6-.6.7l-.8.3-.3.9ZM17.6,7.4l.3.8c.1-.3.2-.7.4-.9l.9-.4c-1.2-.5-.8,0-1.3-1.3l-.3.7c0,.1-.2.2-.3.3l-.7.3.7.3c.1,0,.3.2.3.3Z"/><path d=\"M18.4,16.5c-.1.3-.4.5-.7.5s-.6-.2-.7-.5l-.2-.5-.6-.2c-.3-.1-.5-.4-.5-.7s.1-.6.4-.7l.6-.3.2-.6c.1-.3.4-.5.7-.5s.6.2.7.5l.2.6.6.2c.3.1.5.4.5.7s-.2.6-.5.7l-.5.2-.2.6ZM17.7,15.9c.3-.8.2-.6.8-.9-.8-.3-.5-.1-.8-.8-.3.7-.1.5-.8.8.8.4.5.1.8.9Z"/><path d=\"M21.6,13.3c-.1.3-.4.4-.7.5s-.6-.1-.7-.4l-.3-.6-.6-.2c-.3-.1-.5-.4-.5-.7s.1-.6.5-.7l.6-.2.2-.6c.1-.3.4-.5.7-.5s.6.2.7.5l.2.6.6.2c.3.1.5.4.5.7s-.2.6-.5.7l-.5.2-.2.6ZM20.9,12.7l.3-.5c.1-.1.4-.2.6-.3l-.6-.3-.3-.6c-.3.8-.2.5-.9.8.7.3.5.1.9.8Z"/><path d=\"M9.7,10.7c-.3,0-.4-.3-.4-.5s.3-.4.5-.4c.7.2,1.4,0,2-.3s.5,0,.5.1c.2.2,0,.5-.1.6-.7.5-1.6.6-2.5.4Z"/></svg>' };
      const areaLabels = { cejas:'<svg class=\"nx-icon\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"currentColor\"><path d=\"M11.4,12.2l-6.5,2.4c-.9.3-2-.1-2.3-1.1l-.5-1.9c-.1-.3,0-.7.4-.8l8.4-2.7c1.7-.4,3.6-.3,5.3.2s2.3.9,3.2,1.6,1.8,1.8,2.4,2.9.1.6-.1.8-.5.2-.8,0c-2.7-2-6.3-2.6-9.5-1.5Z\"/></svg>', depilacion:'Depilación', pestanas:'Pestañas', retiro_lifting:'Lifting/Retiro', facial:'Facial' };
      const user = window.currentUser;

      let areasHTML = '';
      let _yaMarqueMio = false;   // regla: solo el 1er servicio de la staff queda pre-marcado
      areas.forEach((ar, i) => {
        const aKey = String(ar.area||'').toLowerCase()
          .replace(/ó/g,'o').replace(/á/g,'a').replace(/é/g,'e').replace(/ñ/g,'n');
        const icon = areaIcons[aKey] || '🔄';
        const label = areaLabels[aKey] || ar.area || 'Servicio';
        const est = String(ar.estado||'').toLowerCase();
        const esCompletado = est === 'completado';
        const esEnServicio = est === 'en servicio';
        const esEsperando  = est === 'esperando';
        const esMio = ar.staff === (user && user.name);

        if (esCompletado) {
          areasHTML += `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--success-bg);border-radius:12px;margin-bottom:8px;opacity:0.7;">
            <span style="font-size:16px;">${icon}</span>
            <div style="flex:1;">
              <div style="font-size:12px;font-weight:700;color:var(--success);">${label} · ${ar.staff||'—'}</div>
              <div style="font-size:11px;color:var(--ink-soft);">${ar.tentativo||''}</div>
            </div>
            <div style="font-size:12px;font-weight:800;color:var(--success);">$${ar.precio||0}</div>
            <span style="font-size:10px;font-weight:700;background:var(--success);color:white;padding:2px 8px;border-radius:100px;">✅</span>
          </div>`;
        } else if (esEnServicio && esMio) {
          if (!_yaMarqueMio) {
            // PRIMER servicio de la staff → preseleccionado (activo), no se desmarca.
            _yaMarqueMio = true;
            areasHTML += `<label style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--info-bg);border-radius:12px;margin-bottom:8px;border:2px solid var(--info);cursor:pointer;">
              <input type="checkbox" data-area-idx="${ar.idx}" checked disabled style="width:18px;height:18px;accent-color:var(--info);">
              <span style="font-size:16px;">${icon}</span>
              <div style="flex:1;">
                <div style="font-size:12px;font-weight:800;color:var(--info);">👇 ${label} — yo</div>
                <div style="font-size:11px;color:var(--ink-soft);">${ar.tentativo||''}</div>
              </div>
              <div style="font-size:13px;font-weight:800;color:var(--info);">$${ar.precio||0}</div>
            </label>`;
          } else {
            // Servicios ADICIONALES de la staff → DESMARCADOS, ella los agrega uno a uno.
            // Regla del owner: "1º marcado, el resto los agrega uno a uno" (Mikaela
            // asigna al ticket, pero la staff elige cuándo activar cada servicio suyo).
            areasHTML += `<label style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--bg);border-radius:12px;margin-bottom:8px;border:1.5px solid var(--line);cursor:pointer;">
              <input type="checkbox" data-area-idx="${ar.idx}" style="width:18px;height:18px;accent-color:var(--accent);">
              <span style="font-size:16px;">${icon}</span>
              <div style="flex:1;">
                <div style="font-size:12px;font-weight:700;color:var(--ink);">${label}</div>
                <div style="font-size:11px;color:var(--ink-soft);">${ar.tentativo||''}</div>
              </div>
              <div style="font-size:13px;font-weight:800;color:var(--ink);">$${ar.precio||0}</div>
            </label>`;
          }
        } else if (esEsperando) {
          // ¿Esta área es de la especialidad de la staff? Si no, se muestra bloqueada.
          const _puedeArea = window.esMismaAreaM3
            ? window.esMismaAreaM3(user && user.area, ar.area || label)
            : true;
          if (_puedeArea) {
            // Áreas disponibles que SÍ puede hacer — puede elegir tomarlas
            areasHTML += `<label style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--bg);border-radius:12px;margin-bottom:8px;border:1.5px solid var(--line);cursor:pointer;">
              <input type="checkbox" data-area-idx="${ar.idx}" style="width:18px;height:18px;accent-color:var(--accent);">
              <span style="font-size:16px;">${icon}</span>
              <div style="flex:1;">
                <div style="font-size:12px;font-weight:700;color:var(--ink);">${label}</div>
                <div style="font-size:11px;color:var(--ink-soft);">${ar.tentativo||''}</div>
              </div>
              <div style="font-size:13px;font-weight:800;color:var(--ink);">$${ar.precio||0}</div>
            </label>`;
          } else {
            // Área de OTRA especialidad — bloqueada, queda para otra staff
            areasHTML += `<div style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--bg);border-radius:12px;margin-bottom:8px;border:1.5px dashed var(--line);opacity:0.6;">
              <span style="font-size:16px;">🔒</span>
              <div style="flex:1;">
                <div style="font-size:12px;font-weight:700;color:var(--ink-soft);">${label}</div>
                <div style="font-size:11px;color:var(--ink-faint);">Para otra staff</div>
              </div>
              <div style="font-size:13px;font-weight:800;color:var(--ink-faint);">$${ar.precio||0}</div>
            </div>`;
          }
        }
      });

      document.getElementById('confirmSvcTMPanel').style.display = 'block';
      document.getElementById('confirmSvcNormalPanel').style.display = 'none';
      document.getElementById('confirmSvcTMAreas').innerHTML = areasHTML;
      document.getElementById('confirmSvcCambiarBtn').style.display = '';
      document.getElementById('confirmSvcTitle').textContent = '🎯 Ticket multi-servicio';
    } else {
      const esCompartida = window._desgloseAcumulado && window._desgloseAcumulado.length > 0;
      if (esCompartida && desgloseHtml) {
        document.getElementById('confirmSvcName').innerHTML = desgloseHtml
          + '<div style="padding:8px 10px;border:2px solid var(--info);border-radius:10px;margin-top:4px;">'
          + '<div style="font-size:10px;font-weight:700;color:var(--info);text-transform:uppercase;margin-bottom:2px;">Tu servicio</div>'
          + '<div style="font-size:13px;font-weight:800;">' + svcName + ' &middot; $' + svcPrice + '</div>'
          + '</div>';
        document.getElementById('confirmSvcPrice').textContent = '';
        document.getElementById('confirmSvcTitle').textContent = '🤝 Promo compartida';
      } else {
        document.getElementById('confirmSvcName').textContent = svcName;
        document.getElementById('confirmSvcPrice').textContent = svcPrice > 0 ? '$' + svcPrice : '—';
        const esEnganche = window._esEnganche || false;
        document.getElementById('confirmSvcTitle').textContent = esEnganche
          ? '🔄 Servicio de enganche' : '📋 Servicio asignado';
      }
    }

    document.getElementById('confirmServiceModal').classList.add('active');
  }


// ============================================
// MÓDULO EVIDENCIAS DE PESTAÑAS
// Permite a la staff fotografiar el trabajo antes/después
// para protección ante reclamos de la clienta.
// Solo aparece en el panel de atención de pestañas.
// ============================================

// Abre el panel de evidencias desplegándose hacia abajo dentro del evPanelSlot
function abrirEvidenciasPestanas(codigo, nombre, staff) {
  if (!codigo) return;
  var slot = (window._as2Client && window._as2Client === codigo) ? 2 : 1;
  window._evFichaSlot = slot;

  // Buscar el slot dedicado (cuando existe la ficha activa)
  var panelSlot = document.getElementById('evPanelSlot_' + slot);
  // Fallback: si no hay slot dedicado, usar el pestFichaQuick completo
  var container = panelSlot || document.getElementById('pestFichaQuick' + slot);
  if (!container) return;

  // Toggle: si ya está abierto cerrar
  var existing = document.getElementById('evInlinePanel_' + slot);
  if (existing) { cerrarEvidenciasOverlay(); return; }

  var panel = document.createElement('div');
  panel.id = 'evInlinePanel_' + slot;
  panel.style.cssText = 'margin-bottom:10px;';
  panel.innerHTML =
    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">' +
      '<button onclick="cerrarEvidenciasOverlay()" style="background:var(--ink);color:#fff;border:0;border-radius:var(--radius-pill);padding:9px 16px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;">← Cerrar</button>' +
      '<div>' +
        '<div style="font-size:14px;font-weight:800;color:var(--ink);">Evidencias del trabajo</div>' +
        '<div style="font-size:11px;color:var(--ink-soft);">' + (nombre||'') + ' · ' + new Date().toLocaleDateString('es-EC') + '</div>' +
      '</div>' +
    '</div>' +
    '<div id="evLoading" style="text-align:center;padding:30px;color:#888;">Cargando…</div>';

  if (panelSlot) {
    // Insertar en el slot dedicado (entre evidencias y botones Mantener/Nueva)
    panelSlot.appendChild(panel);
  } else {
    // Fallback: append al contenedor general
    container.appendChild(panel);
  }
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  _renderEvidenciasEnOverlay(codigo, nombre, staff);
}

function cerrarEvidenciasOverlay() {
  var slot = window._evFichaSlot || 1;
  var panel = document.getElementById('evInlinePanel_' + slot);
  if (panel) panel.remove();
}

// ── Evidencias desde el Historial de servicios (Mikaela / owner) ─────────────
// Mismo panel de fotos que usa la staff en Atención, pero anclado a la fila del
// historial. Permite ver Y subir fotos de cualquier clienta ya atendida.
function abrirEvidenciasHistorial(codigo, nombre, panelId) {
  if (!codigo) { if (typeof showToast === 'function') showToast('Ese registro no tiene código de clienta'); return; }
  var cont = document.getElementById(panelId);
  if (!cont) return;

  // Toggle: si este panel ya está abierto, cerrarlo
  if (cont.firstChild) { cont.innerHTML = ''; return; }
  // Cerrar cualquier otro panel de evidencias abierto en el historial
  document.querySelectorAll('[id^="evHistPanel_"]').forEach(function (d) { d.innerHTML = ''; });

  var staff = (window.currentUser && window.currentUser.name) || 'Mikaela';
  cont.innerHTML =
    '<div style="background:var(--bg);border-radius:14px;padding:12px;margin:8px 0;">' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">' +
        '<button onclick="cerrarEvidenciasHistorial(\'' + panelId + '\')" style="background:var(--ink);color:#fff;border:0;border-radius:var(--radius-pill);padding:8px 14px;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;">← Cerrar</button>' +
        '<div>' +
          '<div style="font-size:13px;font-weight:800;color:var(--ink);">Evidencias del trabajo</div>' +
          '<div style="font-size:11px;color:var(--ink-soft);">' + (nombre || '') + ' · ' + codigo + '</div>' +
        '</div>' +
      '</div>' +
      '<div id="evLoading" style="text-align:center;padding:24px;color:#888;">Cargando…</div>' +
    '</div>';

  cont.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  _renderEvidenciasEnOverlay(codigo, nombre, staff);
}

function cerrarEvidenciasHistorial(panelId) {
  var cont = document.getElementById(panelId);
  if (cont) cont.innerHTML = '';
}

window.abrirEvidenciasHistorial  = abrirEvidenciasHistorial;
window.cerrarEvidenciasHistorial = cerrarEvidenciasHistorial;

async function _renderEvidenciasEnOverlay(codigo, nombre, staff) {
  var r = await apiGet('getEvidenciasPestanas', { codigo: codigo });
  var fotos = (r && r.fotos) ? r.fotos : {};
  var secciones = [
    { titulo: 'Antes del servicio', fotos: [
      { key: 'antes_izq', label: 'Ojo Izquierdo' },
      { key: 'antes_der', label: 'Ojo Derecho'  }
    ]},
    { titulo: 'Después del servicio', fotos: [
      { key: 'despues_izq', label: 'Ojo Izquierdo' },
      { key: 'despues_der', label: 'Ojo Derecho'  }
    ]},
    { titulo: 'Separación línea de agua', fotos: [
      { key: 'linea_izq', label: 'Ojo Izquierdo' },
      { key: 'linea_der', label: 'Ojo Derecho'   }
    ]}
  ];
  var html = '';
  secciones.forEach(function(sec) {
    html += '<div style="background:var(--bg-card,#fff);border-radius:16px;padding:16px;margin-bottom:14px;box-shadow:0 1px 4px rgba(0,0,0,.08);">';
    html += '<div style="font-size:15px;font-weight:800;margin-bottom:12px;color:var(--ink);">' + sec.titulo + '</div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">';
    sec.fotos.forEach(function(f) {
      var urlFoto = fotos[f.key] || '';
      html += _evFotoSlot(f.key, f.label, urlFoto, codigo, staff || '');
    });
    html += '</div></div>';
  });
  html += '<div style="text-align:center;padding:8px;color:var(--ink-faint,#aaa);font-size:11px;">Las fotos se guardan en el perfil de la clienta</div>';
  var loading = document.getElementById('evLoading');
  if (loading) loading.outerHTML = html;
}

// Renderiza el panel de evidencias completo (se llama al cargar si ?evidencias=1)
async function renderEvidenciasPanel() {
  var params = new URLSearchParams(location.search);
  if (params.get('evidencias') !== '1') return;

  var codigo = params.get('codigo') || '';
  var nombre = params.get('nombre') || '';
  var staffParam = params.get('staff') || '';

  document.title = 'Evidencias · ' + nombre;
  document.body.style.cssText = 'margin:0;padding:0;background:#f8f8f6;font-family:-apple-system,BlinkMacSystemFont,sans-serif;';

  document.body.innerHTML =
    '<div id="evRoot" style="max-width:480px;margin:0 auto;padding:16px;">' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:18px;">' +
        '<button onclick="window.close()" style="background:#1a1a1a;color:#fff;border:0;border-radius:10px;padding:8px 14px;font-size:13px;cursor:pointer;">← Cerrar</button>' +
        '<div>' +
          '<div style="font-size:17px;font-weight:800;">Evidencias del trabajo</div>' +
          '<div style="font-size:12px;color:#666;">' + nombre + ' · ' + new Date().toLocaleDateString('es-EC') + '</div>' +
        '</div>' +
      '</div>' +
      '<div id="evLoading" style="text-align:center;padding:40px;color:#888;">Cargando evidencias…</div>' +
    '</div>';

  // Cargar fotos existentes
  var r = await apiGet('getEvidenciasPestanas', { codigo: codigo });
  var fotos = (r && r.fotos) ? r.fotos : {};

  var secciones = [
    { titulo: 'Antes del servicio', fotos: [
      { key: 'antes_izq', label: 'Ojo Izquierdo' },
      { key: 'antes_der', label: 'Ojo Derecho'  }
    ]},
    { titulo: 'Después del servicio', fotos: [
      { key: 'despues_izq', label: 'Ojo Izquierdo' },
      { key: 'despues_der', label: 'Ojo Derecho'  }
    ]},
    { titulo: 'Separación línea de agua', fotos: [
      { key: 'linea_izq', label: 'Ojo Izquierdo' },
      { key: 'linea_der', label: 'Ojo Derecho'   }
    ]}
  ];

  var html = '';
  secciones.forEach(function(sec) {
    html += '<div style="background:#fff;border-radius:16px;padding:16px;margin-bottom:14px;box-shadow:0 1px 4px rgba(0,0,0,.08);">';
    html += '<div style="font-size:15px;font-weight:800;margin-bottom:12px;color:#1a1a1a;">' + sec.titulo + '</div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">';
    sec.fotos.forEach(function(f) {
      var urlFoto = fotos[f.key] || '';
      html += _evFotoSlot(f.key, f.label, urlFoto, codigo, staffParam);
    });
    html += '</div></div>';
  });

  html += '<div style="text-align:center;padding:8px;color:#aaa;font-size:11px;">Las fotos se guardan en el perfil de la clienta</div>';

  document.getElementById('evLoading').outerHTML = html;
}

function _evFotoSlot(key, label, url, codigo, staff) {
  var inputId = 'evInput_' + key;
  var imgId   = 'evImg_'   + key;
  // Cache-buster por render: fuerza al navegador a bajar la foto de ESTA clienta y
  // no reusar una cacheada (evita que se vea la foto de otra clienta). Se agrega solo
  // al src del <img>, no a la URL que se abre en grande.
  var _srcCb  = url ? (url + (url.indexOf('?') >= 0 ? '&' : '?') + '_cb=' + encodeURIComponent(String(codigo || '')) + '_' + Date.now()) : '';
  var imgHtml = url
    ? '<div style="position:relative;cursor:pointer;" onclick="_evMenuFoto(\'' + key + '\',\'' + url + '\',\'' + inputId + '\')">'
        + '<img id="' + imgId + '" src="' + _srcCb + '" style="width:100%;height:130px;object-fit:cover;border-radius:10px;display:block;">'
        + '<div style="position:absolute;bottom:6px;right:6px;background:rgba(0,0,0,0.55);border-radius:6px;padding:3px 7px;font-size:10px;font-weight:700;color:#fff;">⋯</div>'
      + '</div>'
    : '<label for="' + inputId + '" style="display:flex;flex-direction:column;align-items:center;justify-content:center;'
      + 'height:130px;border:2px dashed #d0d0cc;border-radius:12px;cursor:pointer;background:#fafaf8;">'
      + '<span style="font-size:28px;color:#999;">+</span>'
      + '<span style="font-size:11px;color:#999;margin-top:4px;">Agregar foto</span>'
      + '</label>';
  return '<div>'
    + '<div style="font-size:11px;font-weight:700;color:#666;margin-bottom:5px;text-align:center;">' + label + '</div>'
    + '<input type="file" id="' + inputId + '" accept="image/*" style="display:none;"'
    + ' data-key="' + key + '" data-codigo="' + codigo + '" data-staff="' + staff + '"'
    + ' onchange="evSubirFotoDesdeInput(this)">'
    + imgHtml
    + '<div id="evStatus_' + key + '" style="font-size:10px;text-align:center;color:#888;margin-top:3px;min-height:14px;"></div>'
    + '</div>';
}

function _evMenuFoto(key, url, inputId) {
  var modal = document.getElementById('evFotoModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'evFotoModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;background:rgba(0,0,0,0.45);';
    modal.onclick = function(e) { if (e.target === modal) modal.style.display = 'none'; };
    document.body.appendChild(modal);
  }
  modal.innerHTML =
    '<div style="width:100%;max-width:480px;background:var(--bg-card,#fff);border-radius:24px 24px 0 0;padding:20px 16px 32px;">'
      + '<div style="width:40px;height:4px;background:#ddd;border-radius:2px;margin:0 auto 20px;"></div>'
      + '<button onclick="_evVerFoto(\'' + url + '\')" style="width:100%;padding:16px;background:var(--bg,#f8f8f6);border:1.5px solid var(--line,#e8e8e4);border-radius:var(--radius-pill,24px);font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;color:var(--ink);margin-bottom:10px;display:flex;align-items:center;justify-content:center;gap:8px;">'
        + '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5ZM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>'
        + 'Ver foto ampliada'
      + '</button>'
      + '<button onclick="document.getElementById(\'' + inputId + '\').click();document.getElementById(\'evFotoModal\').style.display=\'none\';" style="width:100%;padding:16px;background:var(--ink,#1a1a1a);border:none;border-radius:var(--radius-pill,24px);font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;color:white;display:flex;align-items:center;justify-content:center;gap:8px;">'
        + '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20 6h-2.586l-1.707-1.707A1 1 0 0 0 15 4H9a1 1 0 0 0-.707.293L6.586 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Zm-8 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/></svg>'
        + 'Cambiar foto'
      + '</button>'
    + '</div>';
  modal.style.display = 'flex';
}

function _evVerFoto(url) {
  var modal = document.getElementById('evFotoModal');
  if (modal) modal.style.display = 'none';
  var lb = document.getElementById('evLightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'evLightbox';
    lb.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,0.92);display:flex;align-items:center;justify-content:center;';
    lb.onclick = function(e) { if (e.target === lb) lb.style.display = 'none'; };
    var closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'position:absolute;top:16px;right:16px;background:rgba(255,255,255,0.15);color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:20px;cursor:pointer;';
    closeBtn.onclick = function() { lb.style.display = 'none'; };
    var img = document.createElement('img');
    img.id = 'evLightboxImg';
    img.style.cssText = 'max-width:95vw;max-height:90vh;border-radius:12px;object-fit:contain;';
    lb.appendChild(img);
    lb.appendChild(closeBtn);
    document.body.appendChild(lb);
  }
  document.getElementById('evLightboxImg').src = url;
  lb.style.display = 'flex';
}
function evCambiarFoto(key, inputId) {
  var el = document.getElementById(inputId);
  if (el) el.click();
}

async function evSubirFoto(input, key, codigo, staff) {
  var file = input.files[0];
  if (!file) return;
  var statusEl = document.getElementById('evStatus_' + key);
  var slotDiv  = input.parentElement;
  var base64 = await _evComprimirImagen(file, 800, 0.65);
  var inputId = 'evInput_' + key;
  var imgId   = 'evImg_'   + key;
  // Preview inmediato local
  var existingImg = document.getElementById(imgId);
  if (!existingImg && slotDiv) {
    var label = slotDiv.querySelector('label');
    if (label) {
      label.outerHTML =
        '<img id="' + imgId + '" src="' + base64 + '" style="width:100%;height:130px;object-fit:cover;border-radius:10px;display:block;opacity:0.7;">'
        + '<button data-input="' + inputId + '" data-key="' + key + '" '
        + 'style="width:100%;margin-top:6px;padding:6px;background:#f0f0ee;border:0;border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;" '
        + 'onclick="document.getElementById(this.dataset.input).click()">Cambiar foto</button>';
    }
  }
  if (statusEl) statusEl.textContent = 'Guardando…';
  var b64data = base64.split(',')[1] || base64;
  console.log('[Evidencias] Subiendo foto — codigo:', codigo, '| tipo:', key, '| staff:', staff, '| b64 length:', b64data.length);
  var r = await apiPost('subirEvidenciaPestanas', { codigo: codigo, tipo: key, imagen: b64data, staff: staff });
  console.log('[Evidencias] Respuesta backend:', JSON.stringify(r));
  if (r && r.success) {
    if (statusEl) { statusEl.textContent = '✓ Guardado'; statusEl.style.color = 'var(--success,#2d6a4f)'; }
    var imgEl = document.getElementById(imgId);
    if (imgEl) { imgEl.src = r.url + '&t=' + Date.now(); imgEl.style.opacity = '1'; }
  } else {
    var _errMsg = (r && r.message) ? r.message : (r && r.error) ? r.error : 'sin respuesta';
    console.error('[Evidencias] ERROR:', _errMsg, '| respuesta completa:', JSON.stringify(r));
    if (statusEl) { statusEl.textContent = '✗ ' + _errMsg.substring(0, 40); statusEl.style.color = 'var(--danger,#c0392b)'; }
    var imgEl2 = document.getElementById(imgId);
    if (imgEl2) imgEl2.style.opacity = '0.3';
  }
}

function _evComprimirImagen(file, maxPx, quality) {
  return new Promise(function(resolve) {
    var reader = new FileReader();
    reader.onload = function(e) {
      var img = new Image();
      img.onload = function() {
        var canvas = document.createElement('canvas');
        var ratio = Math.min(maxPx / img.width, maxPx / img.height, 1);
        canvas.width  = Math.round(img.width  * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Verifica al cargar si estamos en modo evidencias
(function() {
  if (location.search.indexOf('evidencias=1') >= 0) {
    document.addEventListener('DOMContentLoaded', function() {
      renderEvidenciasPanel();
    });
  }
})();

// Exponer globalmente
window.abrirEvidenciasPestanas  = abrirEvidenciasPestanas;
window.cerrarEvidenciasOverlay  = cerrarEvidenciasOverlay;
window._evMenuFoto              = _evMenuFoto;
window._evVerFoto               = _evVerFoto;
window.evSubirFoto             = evSubirFoto;
window.evCambiarFoto           = evCambiarFoto;

// ── Aliases de funciones definidas en este archivo ──────────────
// Estas funciones son referenciadas desde otros archivos de la partición
// y necesitan estar en window antes de que main-2 y main-4 se ejecuten.
window.confirmarServicioObligatorio = showConfirmServiceModal;
window.finishAndSendAll             = finishAndSendAll;



// Helper para evSubirFoto que lee el key/codigo/staff desde data-attributes
// evita el problema de escapado de strings en onclick
function evSubirFotoDesdeInput(input) {
  var key    = input.dataset.key;
  var codigo = input.dataset.codigo;
  var staff  = input.dataset.staff;
  evSubirFoto(input, key, codigo, staff);
}
window.evSubirFotoDesdeInput = evSubirFotoDesdeInput;

// ── PILOTO · LINEAS: helpers del modal (bloque piloto 1, solo lectura de LINEAS) ──
// Detección de clienta piloto por código. Clientas reales NO entran a este flujo.
window._esPilotoTicketLineas = function(codigo) {
  var c = String(codigo || '').trim();
  return c === 'C-LINEAS-TEST-001';   // allowlist piloto (espejo de LINEAS_PILOTO_CODIGOS)
};
// Ticket madre a partir de un idEspera que puede venir con slot (TM-0459:2 → TM-0459).
function _ticketBaseId(id) { return String(id || '').replace(/:.*$/, ''); }
window._ticketBaseId = _ticketBaseId;
// Mapea la respuesta de getTicketLineas (lineasActivas) al shape que el modal ya sabe
// pintar: cada "área" del modal = una línea. puedeEditar→check, !puedeEditar→candado 🔒.
function _lineasLineasAAreasModal(r) {
  var ls = (r && r.lineasActivas) ? r.lineasActivas : [];
  return ls.map(function(l) {
    return {
      area:         l.area || '',
      tentativo:    l.servicio || '',
      precio:       Number(l.monto || 0),
      precioNormal: Number(l.montoRegular || l.monto || 0),
      estado:       (l.estado === 'en_servicio') ? 'en servicio' : (l.estado || 'esperando'),
      staff:        l.staff || '',
      puedeEditar:  !!l.puedeEditar,       // informativo: check vs candado
      motivoBloqueo: l.motivoBloqueo || '',
      _lineaId:     l.id || '',
      _promoRef:    l.promoRef || '',
      _slot:        l.slot || ''
    };
  });
}
window._lineasLineasAAreasModal = _lineasLineasAAreasModal;

// Additional aliases for functions called from other modules
window.cobrarPromoCompleta = cobrarPromoCompleta;
window.finishAndContinueSameStaff = finishAndContinueSameStaff;
window.compartirSiguienteServicio = compartirSiguienteServicio;

// ============================================================
// HANDLERS NATIVOS DEL MODAL POST-PARTE (contrato SP de 4 botones)
// ------------------------------------------------------------
// La rama nativa de updateFinishButtons (arriba) pinta hasta 4 botones cuyos
// onclick invocan estas funciones. Estaban invocadas pero NUNCA definidas →
// "ReferenceError: X is not defined" al tocarlas. Se definen acá, en el scope
// global (como el resto de handlers onclick del archivo), sin tocar la rama
// que los pinta.
//
// Mapeo verificado 1:1 contra el router (NexServ_AppsScript.js):
//   nativoTerminarMandarCentral → 'finalizarComponentesStaff'   (case 1261)
//   nativoYoSigo                → 'finalizarComponentesStaff'    (case 1261) + reload
//   nativoPasarOtraStaff        → 'cederPendientesACentral'      (case 1313)
//   nativoTerminarYCancelar     → 'terminarYCancelarPendientes'  (case 1319)
//
// Identidad de staff: window.currentUser.name (patrón vigente). El backend la
// re-valida contra la sesión firmada y filtra los lineaIds del navegador
// contra las líneas realmente en servicio (MIG-007-B): los ids son pista, no
// autoridad.
// ============================================================

// Guard anti doble-clic COMÚN a los 4 (touch+click, doble tap, reintento).
// Mismo patrón que goAssign (nexserv-main-4.js): ventana de 3 s por acción.
// ── ERRORES DE LAS ACCIONES NATIVAS · criterio único ───────────────────────
// Estas acciones son MUTACIONES largas (la cadena nativa relee LINEAS completa;
// medido en PROD más de un minuto). Dos situaciones no son "error" y no deben
// dejar la pantalla congelada:
//
//  1. ABORT — el navegador cortó la espera. El backend puede haber terminado
//     igual, y de hecho suele terminar. No se afirma nada: se releen los datos
//     reales y que LINEAS pinte la pantalla.
//  2. "No tenés servicios en curso" — el ticket YA avanzó. Insistir con un
//     alert deja a la staff mirando un ticket que en el servidor ya cerró.
//
// En ambos casos: aviso suave + refresco. Cualquier otro error sí se alerta.
function _nativoEsAbort_(e) {
  var n = String((e && (e.name || '')) || '');
  var m = String((e && (e.message || '')) || '');
  return n === 'AbortError' || /abort/i.test(n + ' ' + m);
}
function _nativoYaNoHayNadaEnCurso_(r) {
  var t = String((r && (r.message || r.error)) || '');
  return /no ten[eé]s servicios en curso/i.test(t);
}
async function _nativoResolverDesincronizado_(mensaje) {
  if (typeof showToast === 'function') showToast(mensaje);
  await _nativoRefrescarStaffHome_();
}

function _nativoGuardEntrar_(nombreAccion) {
  if (window._nativoAccionEnCurso) return false;
  // La decisión cacheada deja de ser válida en cuanto la staff actúa: el
  // siguiente repintado vuelve a preguntarle al servidor en vez de repetir una
  // decisión vieja.
  window._as1BtnsCache = null;
  window._as2BtnsCache = null;
  window._nativoAccionEnCurso = nombreAccion || true;
  setTimeout(function () { window._nativoAccionEnCurso = null; }, 3000);
  return true;
}
function _nativoGuardSalir_() {
  window._nativoAccionEnCurso = null;
  _nativoRestaurarBotones_();
}

// ── FEEDBACK VISUAL DE LOS BOTONES DEL MODAL NATIVO ────────────────────────
// Estas acciones tardan (la cadena nativa relee LINEAS completa; medido en PROD
// mas de un minuto). Sin feedback la staff no sabe si el toque registro y
// vuelve a pulsar. Al pulsar: el boton dice "Loading..." y TODOS los del
// contenedor quedan deshabilitados, para que no se dispare una segunda accion
// sobre el mismo ticket. Se restaura desde _nativoGuardSalir_, que corre en el
// finally de las cuatro acciones nativas: si la accion falla y no hay repintado,
// los botones vuelven solos a su texto original y quedan usables.
// Solo toca el DOM. No cambia payloads, ni estados, ni decide nada.
function _nativoMarcarCargando_(btn) {
  try {
    if (!btn || btn.getAttribute('data-nx-cargando') === '1') return;
    var cont = btn.parentElement;
    var lista = cont ? cont.querySelectorAll('button') : [btn];
    var snapshot = [];
    for (var i = 0; i < lista.length; i++) {
      snapshot.push({ el: lista[i], html: lista[i].innerHTML,
                      opacity: lista[i].style.opacity, cursor: lista[i].style.cursor });
      if (lista[i] !== btn) {
        lista[i].disabled = true;
        lista[i].style.opacity = '0.45';
        lista[i].style.cursor = 'not-allowed';
      }
    }
    btn.setAttribute('data-nx-cargando', '1');
    btn.disabled = true;
    btn.innerHTML = 'Loading...';
    btn.style.opacity = '0.8';
    btn.style.cursor = 'wait';
    window._nativoBtnsSnapshot = snapshot;
  } catch (e) { /* best-effort: el feedback nunca bloquea la accion */ }
}

function _nativoRestaurarBotones_() {
  try {
    var snapshot = window._nativoBtnsSnapshot;
    if (!snapshot || !snapshot.length) return;
    for (var i = 0; i < snapshot.length; i++) {
      var s = snapshot[i];
      if (!s || !s.el || !s.el.isConnected) continue;   // ya repintado: no se toca
      s.el.disabled = false;
      s.el.innerHTML = s.html;
      s.el.style.opacity = s.opacity || '';
      s.el.style.cursor = s.cursor || '';
      s.el.removeAttribute('data-nx-cargando');
    }
  } catch (e) { /* best-effort */ }
  window._nativoBtnsSnapshot = null;
}

// Fail-closed: sin ticketRef o sin staff no se llama al backend.
function _nativoPrevuelo_(ticketRef) {
  var user = window.currentUser;
  var staff = (user && user.name) ? String(user.name).trim() : '';
  var ref = String(ticketRef || '').trim();
  if (!ref)   { alert('No se pudo identificar el ticket. Recargá la pantalla e intentá de nuevo.'); return null; }
  if (!staff) { alert('No se pudo identificar tu sesión. Cerrá y volvé a entrar.'); return null; }
  return { staff: staff, ref: ref };
}

// Normaliza el 2º argumento (la rama lo pinta como array JSON _idsMias).
function _nativoIdsArray_(ids) {
  if (Array.isArray(ids)) return ids.map(function (x) { return String(x); });
  if (ids == null || ids === '') return [];
  return [String(ids)];
}

// Refresco común post-acción — idéntico al cierre de completarAreaMultiFinal.
async function _nativoRefrescarStaffHome_() {
  try {
    if (typeof show === 'function') show('staffHome');
    await new Promise(function (res) { setTimeout(res, 300); });
    if (typeof loadStaffHome === 'function') loadStaffHome();
  } catch (e) { /* best-effort: la acción ya se ejecutó */ }
}

// BOTÓN "✅ Terminé — mandar a central": cerró todas sus líneas vivas y no
// hay pendientes suyos. finalizarComponentesStaff acepta lineaIds vacío y
// resuelve por (ticketRef, staff).
async function nativoTerminarMandarCentral(ticketRef, ids) {
  if (!_nativoGuardEntrar_('terminar')) return;
  try {
    var pv = _nativoPrevuelo_(ticketRef);
    if (!pv) return;
    // retries: 0 es OBLIGATORIO — es una mutación. Sin esto api.js reintentaba
    // tras el abort, y el segundo intento llegaba cuando el primero YA había
    // cerrado las líneas: el backend respondía "No tenés servicios en curso" y
    // la staff veía un error sobre una operación que en realidad salió bien.
    const r = await apiPost('finalizarComponentesStaff', {
      ticketRef: pv.ref, staff: pv.staff, lineaIds: _nativoIdsArray_(ids)
    }, { timeoutMs: 120000, retries: 0 });
    // FIN-STAFF-IDS · "Enviado a central" solo si NO quedan líneas propias vivas.
    // Backend sin el campo (despliegue escalonado): quedan_propias undefined →
    // se comporta exactamente como antes.
    var _quedan = (r && r.quedan_propias !== undefined && r.quedan_propias !== null)
      ? Number(r.quedan_propias) : 0;
    if (r && r.success && _quedan > 0) {
      var _slotFin = (window._finishingSlot === 2) ? 2 : 1;
      if (typeof showToast === 'function')
        showToast('⚠️ Quedan ' + _quedan + ' servicio(s) tuyos en curso en este ticket');
      try {
        if (typeof restaurarServiciosNormalesSlot === 'function')
          await restaurarServiciosNormalesSlot(_slotFin, { forzarNativo: true });
      } catch (eRest) {}
      // Las líneas que el backend CONFIRMÓ finalizadas no vuelven a ofrecerse,
      // aunque la atención en memoria sea anterior a esta finalización.
      try {
        var _finConf = Array.isArray(r.finalized_ids) ? r.finalized_ids.map(String) : [];
        var _atFin = window['_as' + _slotFin + 'Aten'];
        if (_atFin && Array.isArray(_atFin.serviciosDetalle)) {
          _atFin.serviciosDetalle.forEach(function (sd) {
            if (_finConf.indexOf(String(sd.id || sd.lineaId || '')) !== -1) sd.estado = 'completado';
          });
        }
        (slotServices[_slotFin] || []).forEach(function (sv) {
          if (_finConf.indexOf(String(sv.lineaId || '')) !== -1) sv.estado = 'completado';
        });
      } catch (eFinConf) {}
      try { updateFinishButtons(_slotFin); } catch (eUfb) {}
    } else if (r && r.success) {
      if (typeof showToast === 'function') showToast('✅ Enviado a central');
      await _nativoRefrescarStaffHome_();
    } else if (_nativoYaNoHayNadaEnCurso_(r)) {
      await _nativoResolverDesincronizado_('✅ Este ticket ya fue enviado a central');
    } else if (r && r.sinRespuesta === true) {
      // CORTE-RED (10/10/2026): no llegó respuesta (conexión cortada). La orden
      // pudo haberse ejecutado: se confirma el estado real, NUNCA se repite.
      await _nativoResolverDesincronizado_('⏳ Se cortó la conexión · verificando el estado real');
    } else {
      alert('Error: ' + ((r && (r.message || r.error)) || 'No se pudo finalizar'));
    }
  } catch (e) {
    if (_nativoEsAbort_(e)) {
      await _nativoResolverDesincronizado_('⏳ Está tardando más de lo normal · verificando el estado real');
      return;
    }
    alert('Error de conexión: ' + (e && e.message ? e.message : e));
  } finally {
    _nativoGuardSalir_();
  }
}

// BOTÓN "Yo sigo: <servicio>": cierra la parte actual; la misma staff seguirá
// con el siguiente componente.
//
// NOTA DE ALCANCE: 'siguientePendienteBloque' devuelve linea_id, NO areaIdx, y
// tomarServicioNormal/tomarAreaTicket exigen areaIdx — no hay conversión
// disponible desde el frontend sin un endpoint que no existe. Por eso este
// handler SOLO cierra la parte hecha (finalizarComponentesStaff) y recarga el
// home: el siguiente componente reaparece como tomable y la staff lo toma con
// el flujo de toma ya existente. NO se inventa un encadenamiento de toma ni se
// manda un campo que el backend no consume (se descartó `continuarLineaId`,
// verificado sin consumidor en el backend). Cerrar la toma automática es un
// cambio aparte, cuando exista el endpoint que mapee linea_id → toma.
async function nativoYoSigo(ticketRef, sigId) {
  if (!_nativoGuardEntrar_('yosigo')) return;
  try {
    var pv = _nativoPrevuelo_(ticketRef);
    if (!pv) return;
    const r = await apiPost('finalizarComponentesStaff', {
      ticketRef: pv.ref, staff: pv.staff, lineaIds: []   // cierra lo en servicio
    }, { timeoutMs: 120000, retries: 0 });
    if (r && r.success) {
      if (typeof showToast === 'function') showToast('✅ Parte cerrada · tomá el siguiente servicio de tu lista');
      await _nativoRefrescarStaffHome_();
    } else if (_nativoYaNoHayNadaEnCurso_(r)) {
      await _nativoResolverDesincronizado_('✅ Tu parte ya estaba cerrada');
    } else if (r && r.sinRespuesta === true) {
      // CORTE-RED (10/10/2026): no llegó respuesta (conexión cortada). La orden
      // pudo haberse ejecutado: se confirma el estado real, NUNCA se repite.
      await _nativoResolverDesincronizado_('⏳ Se cortó la conexión · verificando el estado real');
    } else {
      alert('Error: ' + ((r && (r.message || r.error)) || 'No se pudo cerrar tu parte'));
    }
  } catch (e) {
    if (_nativoEsAbort_(e)) {
      await _nativoResolverDesincronizado_('⏳ Está tardando más de lo normal · verificando el estado real');
      return;
    }
    alert('Error de conexión: ' + (e && e.message ? e.message : e));
  } finally {
    _nativoGuardSalir_();
  }
}

// BOTÓN "Yo hago la promoción completa": la staff se queda con los DOS
// componentes de la promo mixta cejas/pestañas. El backend le asigna el
// hermano, lo inicia y cierra ambos; el ticket viaja a Central, que decide
// cuándo mandarlo a cobro. Nada más del ticket madre se toca: otros SN, extras
// u otras promos quedan pendientes para que Central los reasigne.
async function nativoPromoCompleta(ticketRef) {
  if (!_nativoGuardEntrar_('promocompleta')) return;
  try {
    var pv = _nativoPrevuelo_(ticketRef);
    if (!pv) return;
    // timeoutMs generoso: la acción encadena TRES motores (reasignar, iniciar,
    // finalizar) y cada uno relee LINEAS completa. Medido en PROD: más de un
    // minuto de punta a punta. Con el timeout por defecto el navegador abortaba
    // la espera aunque el backend terminara bien.
    // retries: 0 es obligatorio — es una MUTACIÓN. Reintentar a ciegas
    // reenviaría una operación que podría estar corriendo en el servidor.
    const r = await apiPost('promoMixtaCompleta', { ticketRef: pv.ref },
                            { timeoutMs: 120000, retries: 0 });
    if (r && r.success) {
      if (typeof showToast === 'function') showToast('✅ Promo completa cerrada · va a central');
      await _nativoRefrescarStaffHome_();
    } else if (_nativoYaNoHayNadaEnCurso_(r)) {
      await _nativoResolverDesincronizado_('✅ Esta promo ya fue cerrada y enviada a central');
    } else if (r && r.sinRespuesta === true) {
      // CORTE-RED (10/10/2026): no llegó respuesta (conexión cortada). La orden
      // pudo haberse ejecutado: se confirma el estado real, NUNCA se repite.
      await _nativoResolverDesincronizado_('⏳ Se cortó la conexión · verificando el estado real');
    } else {
      alert('Error: ' + ((r && (r.message || r.error)) || 'No se pudo tomar la promo completa'));
    }
  } catch (e) {
    // ── ABORT: el navegador cortó la espera, NO es un fallo del backend ──────
    // Tras un abort el frontend no puede saber si la operación se completó (en
    // el caso real de PROD sí se completó: las dos líneas quedaron cerradas y
    // el ticket viajó a Central). Por eso no se afirma error: se releen los
    // datos reales y que el estado de LINEAS pinte la pantalla. Si de verdad no
    // se ejecutó, la staff vuelve a ver su modal intacto y puede reintentar.
    if (_nativoEsAbort_(e)) {
      await _nativoResolverDesincronizado_('⏳ Está tardando más de lo normal · verificando el estado real');
      return;
    }
    alert('Error de conexión: ' + (e && e.message ? e.message : e));
  } finally {
    _nativoGuardSalir_();
  }
}

// BOTÓN "Ya terminé mi parte — enviar a central para la siguiente staff":
// cierra lo suyo y CEDE los pendientes a Central para que los reasigne.
async function nativoPasarOtraStaff(ticketRef, ids) {
  try {
    // El guard va DENTRO del try: el onclick ya dejó el botón en "Loading..."
    // antes de entrar aquí, así que cualquier salida temprana tiene que pasar
    // por el finally para que _nativoGuardSalir_ restaure los botones. Con el
    // return fuera del try, un guard ocupado dejaba el botón muerto para
    // siempre y la petición nunca salía (SN-9306, 14/09/2026).
    if (!_nativoGuardEntrar_('pasar')) return;
    var pv = _nativoPrevuelo_(ticketRef);
    if (!pv) return;
    const r = await apiPost('cederPendientesACentral', {
      ticketRef: pv.ref, staff: pv.staff, lineaIds: _nativoIdsArray_(ids)
    }, { timeoutMs: 120000, retries: 0 });
    if (r && r.success) {
      if (typeof showToast === 'function') showToast('✅ Tu parte cerrada · el resto vuelve a central');
      await _nativoRefrescarStaffHome_();
    } else if (_nativoYaNoHayNadaEnCurso_(r)) {
      await _nativoResolverDesincronizado_('✅ Tu parte ya estaba cerrada · el resto está en central');
    } else if (r && r.sinRespuesta === true) {
      // CORTE-RED (10/10/2026): no llegó respuesta (conexión cortada). La orden
      // pudo haberse ejecutado: se confirma el estado real, NUNCA se repite.
      await _nativoResolverDesincronizado_('⏳ Se cortó la conexión · verificando el estado real');
    } else {
      alert('Error: ' + ((r && (r.message || r.error)) || 'No se pudo enviar a central'));
    }
  } catch (e) {
    if (_nativoEsAbort_(e)) {
      await _nativoResolverDesincronizado_('⏳ Está tardando más de lo normal · verificando el estado real');
      return;
    }
    alert('Error de conexión: ' + (e && e.message ? e.message : e));
  } finally {
    _nativoGuardSalir_();
  }
}

// BOTÓN "✅ Terminé todo — la clienta se retira, mandar a central": cierra lo
// suyo y ANULA los pendientes. Acción destructiva → exige confirmación.
async function nativoTerminarYCancelar(ticketRef, ids, sigLbl) {
  if (!_nativoGuardEntrar_('cancelar')) return;
  try {
    var pv = _nativoPrevuelo_(ticketRef);
    if (!pv) return;
    var _confirmar = (typeof confirm === 'function')
      ? confirm('¿La clienta se retira y se cancelan los servicios pendientes? Esta acción no se puede deshacer.')
      : true;
    if (!_confirmar) return;
    var motivo = 'La clienta se retira — pendientes cancelados por ' + pv.staff
      + (sigLbl ? ' (' + String(sigLbl) + ')' : '');
    const r = await apiPost('terminarYCancelarPendientes', {
      ticketRef: pv.ref, staff: pv.staff, lineaIds: _nativoIdsArray_(ids), motivo: motivo
    }, { timeoutMs: 120000, retries: 0 });
    if (r && r.success) {
      if (typeof showToast === 'function') showToast('✅ Ticket cerrado · pendientes cancelados');
      await _nativoRefrescarStaffHome_();
    } else if (_nativoYaNoHayNadaEnCurso_(r)) {
      await _nativoResolverDesincronizado_('✅ Este ticket ya estaba cerrado');
    } else if (r && r.sinRespuesta === true) {
      // CORTE-RED (10/10/2026): no llegó respuesta (conexión cortada). La orden
      // pudo haberse ejecutado: se confirma el estado real, NUNCA se repite.
      await _nativoResolverDesincronizado_('⏳ Se cortó la conexión · verificando el estado real');
    } else {
      alert('Error: ' + ((r && (r.message || r.error)) || 'No se pudo cerrar el ticket'));
    }
  } catch (e) {
    if (_nativoEsAbort_(e)) {
      await _nativoResolverDesincronizado_('⏳ Está tardando más de lo normal · verificando el estado real');
      return;
    }
    alert('Error de conexión: ' + (e && e.message ? e.message : e));
  } finally {
    _nativoGuardSalir_();
  }
}

window.nativoTerminarMandarCentral = nativoTerminarMandarCentral;
window.nativoYoSigo                = nativoYoSigo;
window.nativoPasarOtraStaff        = nativoPasarOtraStaff;
window.nativoTerminarYCancelar     = nativoTerminarYCancelar;
