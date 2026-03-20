/* ── localStorage helpers ── */
function getTorneos() {
  localStorage.removeItem('torreon_torneos'); // limpia cache viejo
  var data = localStorage.getItem('torreon_torneos');
  if (data) return JSON.parse(data);
  var defaults = [
    { id: 1, nombre: 'Chess Blitz', modalidad: 'Blitz 5+3', fecha: '2026-02-20', cupo: 26, premio: '$2,500 MXN + desayuno gratis', estado: 'full', descripcion: 'Torneo de partidas rápidas (5+3). Abierto a todos los niveles. Premio al 1°, 2° y 3° lugar.' },
    { id: 2, nombre: 'Festival de Ajedrez Femenil', modalidad: '10 min + 5 seg de incremento', fecha: '2026-03-08', cupo: 24, premio: '$1,200 MXN', estado: 'full', descripcion: 'Torneo exclusivo femenil. Sistema suizo, 5 rondas. ¡Todas las jugadoras son bienvenidas!' },
    { id: 3, nombre: 'Viernes Tradicional de Blitz', modalidad: 'Round Robin · 3+2', fecha: '2026-08-15', cupo: 0, premio: '$2,500 MXN (1ro 40% · 2do 30% · 3ro 20% · 10% campeón de campeones)', estado: 'soon', descripcion: 'Torneo blitz en la Plazuela de la Merced. Sistema Round Robin, ritmo 3+2. Desempate por encuentro directo y color. Inicio: 18:00 hrs.' }
  ];
  localStorage.setItem('torreon_torneos', JSON.stringify(defaults));
  return defaults;
}

function getInscritos() {
  var data = localStorage.getItem('torreon_inscritos');
  return data ? JSON.parse(data) : [];
}

function saveInscritos(lista) {
  localStorage.setItem('torreon_inscritos', JSON.stringify(lista));
}

function formatFecha(iso) {
  if (!iso) return '';
  var p = iso.split('-');
  var m = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  return p[2] + ' ' + m[parseInt(p[1]) - 1] + ' ' + p[0];
}

/* ── Render torneos en página pública ── */
function renderTorneos() {
  var lista = document.getElementById('torneos-lista');
  var sel   = document.getElementById('sel-torneo');
  if (!lista) return;

  var torneos  = getTorneos();
  var etiqueta = { open: 'Inscripciones abiertas', soon: 'Próximamente', full: 'Completo' };

  lista.innerHTML = '';
  if (sel) sel.innerHTML = '<option value="">— Selecciona un torneo —</option>';

  torneos.forEach(function(t) {
    var card = document.createElement('div');
    card.className = 'torneo-card';
    card.innerHTML =
      '<span class="torneo-badge ' + t.estado + '">' + etiqueta[t.estado] + '</span>' +
      '<h3 class="torneo-name">' + t.nombre + '</h3>' +
      '<p class="torneo-desc">' + t.descripcion + '</p>' +
      '<div class="torneo-meta">' +
        '<div class="torneo-meta-item">♟ <span>Modalidad:</span> ' + t.modalidad + '</div>' +
        '<div class="torneo-meta-item">📅 <span>Fecha:</span> ' + formatFecha(t.fecha) + '</div>' +
        '<div class="torneo-meta-item">👤 <span>Cupo:</span> ' + t.cupo + ' jugadores</div>' +
        '<div class="torneo-meta-item">🏆 <span>Premio:</span> ' + t.premio + '</div>' +
      '</div>';
    lista.appendChild(card);

    if (sel && t.estado === 'open') {
      var opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.nombre + ' (' + formatFecha(t.fecha) + ')';
      sel.appendChild(opt);
    }
  });
}

/* ── Reveal on scroll ── */
function initReveal() {
  var els = document.querySelectorAll('.reveal');
  var obs = new IntersectionObserver(function(entries) {
    entries.forEach(function(e, i) {
      if (e.isIntersecting) setTimeout(function() { e.target.classList.add('visible'); }, i * 120);
    });
  }, { threshold: 0.1 });
  els.forEach(function(el) { obs.observe(el); });
}

/* ── Formulario inscripción ── */
function initFormulario() {
  var btnSubmit = document.getElementById('btn-submit');
  var btnReset  = document.getElementById('btn-reset');
  if (!btnSubmit) return;

  btnSubmit.addEventListener('click', function() {
    var requeridos = ['sel-torneo','inp-nombre','inp-email','sel-nivel'];
    var valido = true;
    requeridos.forEach(function(id) {
      var f = document.getElementById(id);
      if (!f.value) {
        f.style.borderColor = '#9e4c4c';
        setTimeout(function() { f.style.borderColor = ''; }, 2000);
        valido = false;
      }
    });
    if (!valido) return;

    var torneos  = getTorneos();
    var tid      = parseInt(document.getElementById('sel-torneo').value);
    var torneo   = torneos.find(function(t) { return t.id === tid; });
    var inscritos = getInscritos();

    inscritos.push({
      id:           Date.now(),
      torneoId:     tid,
      torneoNombre: torneo ? torneo.nombre : '',
      nombre:       document.getElementById('inp-nombre').value.trim(),
      apellido:     document.getElementById('inp-apellido').value.trim(),
      email:        document.getElementById('inp-email').value.trim(),
      tel:          document.getElementById('inp-tel').value.trim(),
      nivel:        document.getElementById('sel-nivel').value,
      lichess:      document.getElementById('inp-lichess').value.trim(),
      fechaReg:     new Date().toLocaleDateString('es-MX')
    });

    saveInscritos(inscritos);
    document.getElementById('form-content').style.display = 'none';
    document.getElementById('success-msg').style.display  = 'block';
  });

  btnReset.addEventListener('click', function() {
    ['sel-torneo','inp-nombre','inp-apellido','inp-email','inp-tel','sel-nivel','inp-lichess']
      .forEach(function(id) { document.getElementById(id).value = ''; });
    document.getElementById('form-content').style.display = 'block';
    document.getElementById('success-msg').style.display  = 'none';
  });
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', function() {
  renderTorneos();
  initReveal();
  initFormulario();
});

