// Menú móvil
  const menuBtn = document.getElementById('menuBtn');
  const menuMovil = document.getElementById('menu-movil');
  function alternarMenu(abrir){
    menuMovil.classList.toggle('abierto', abrir);
    menuBtn.setAttribute('aria-expanded', menuMovil.classList.contains('abierto'));
  }
  menuBtn.addEventListener('click', () => alternarMenu());
  menuMovil.querySelectorAll('a').forEach(a => a.addEventListener('click', () => alternarMenu(false)));

  // Organigrama y mapa de procesos interactivos (clic para desplegar/ocultar)
  document.querySelectorAll('[data-toggle]').forEach(el => {
    el.addEventListener('click', () => {
      const destino = document.getElementById(el.dataset.toggle);
      if (!destino) return;
      const estabaOculto = destino.classList.contains('oculto');
      destino.classList.toggle('oculto');
      el.classList.toggle('activo', estabaOculto);
    });
  });

  const prefiereMenosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Animaciones de entrada (los estilos están en remodelacion.css) ----------
  // Stagger: cada hijo de .escalonado recibe el efecto con un retraso creciente
  document.querySelectorAll('.escalonado').forEach(grupo => {
    const inicio = Number(grupo.dataset.inicio || 0);
    [...grupo.children].forEach((hijo, i) => {
      hijo.classList.add('anim-' + grupo.dataset.efecto);
      hijo.style.setProperty('--retraso', inicio + (i % 4) * 130 + 'ms');
    });
  });

  // Text Reveal: separa el título en palabras que suben una tras otra
  document.querySelectorAll('.anim-texto').forEach(titulo => {
    if (!prefiereMenosMovimiento) {
      const texto = titulo.textContent.trim();
      titulo.setAttribute('aria-label', texto);
      titulo.textContent = '';
      texto.split(/\s+/).forEach((palabra, i) => {
        const marco = document.createElement('span');
        const interior = document.createElement('span');
        marco.className = 'palabra';
        marco.setAttribute('aria-hidden', 'true');
        interior.style.setProperty('--i', i);
        interior.textContent = palabra;
        marco.append(interior);
        titulo.append(i ? ' ' : '', marco);
      });
    }
    titulo.classList.add('listo');
  });

  const CLASES_ENTRADA = ['anim-fade', 'anim-subir', 'anim-zoom'];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.anim-fade, .anim-subir, .anim-zoom, .anim-texto').forEach(el => observer.observe(el));

  // Al terminar la entrada se limpian las clases para no interferir con el hover
  document.addEventListener('animationend', (e) => {
    if (['fade-in', 'slide-up', 'zoom-in'].includes(e.animationName) && !e.pseudoElement) {
      e.target.classList.remove('visible', ...CLASES_ENTRADA);
    }
  });

  // ---------- Smooth Scroll (si Lenis no carga, queda el desplazamiento normal) ----------
  if (window.Lenis && !prefiereMenosMovimiento) {
    const lenis = new Lenis({ lerp: 0.1 });
    const cuadro = (t) => { lenis.raf(t); requestAnimationFrame(cuadro); };
    requestAnimationFrame(cuadro);
  }

  // ---------- Parallax y menú compacto ----------
  const navegacion = document.querySelector('header.nav');
  const capasParallax = document.querySelectorAll('[data-parallax]');
  const fotosParallax = document.querySelectorAll('.item-galeria img');
  const seccionCobertura = document.getElementById('cobertura');
  // -1 cuando el elemento entra por abajo, 0 en el centro, 1 cuando sale por arriba
  function posicionEnPantalla(el){
    const r = el.getBoundingClientRect();
    const p = (window.innerHeight / 2 - (r.top + r.height / 2)) / ((window.innerHeight + r.height) / 2);
    return Math.max(-1, Math.min(1, p));
  }
  let cuadroPendiente = false;
  function actualizarScroll(){
    cuadroPendiente = false;
    const y = window.scrollY;
    navegacion.classList.toggle('compacto', y > 60);
    if (prefiereMenosMovimiento) return;
    if (y < 1400) capasParallax.forEach(el => { el.style.translate = `0 ${(y * el.dataset.parallax).toFixed(1)}px`; });
    fotosParallax.forEach(img => { img.style.translate = `0 ${(posicionEnPantalla(img.parentElement) * 6.5).toFixed(2)}%`; });
    if (seccionCobertura) seccionCobertura.style.setProperty('--py', posicionEnPantalla(seccionCobertura).toFixed(3));
  }
  function pedirActualizacion(){
    if (cuadroPendiente) return;
    cuadroPendiente = true;
    requestAnimationFrame(actualizarScroll);
  }
  window.addEventListener('scroll', pedirActualizacion, { passive: true });
  window.addEventListener('resize', pedirActualizacion);
  actualizarScroll();

  // Mascota que se desplaza por el costado según el scroll
  const mascota = document.getElementById('mascotaFlotante');
  const fideoSvg = document.getElementById('fideoSvg');
  const fideoPath = document.getElementById('fideoPath');

  function trazoFideo(alto){
    const seguro = Math.max(alto, 1);
    const amplitud = 6.5;
    const paso = 22;
    let d = `M 12 ${seguro}`;
    let y = seguro;
    let dir = 1;
    while (y > 0){
      const siguienteY = Math.max(y - paso, 0);
      const medioY = y - (y - siguienteY) / 2;
      d += ` Q ${12 + dir * amplitud} ${medioY} 12 ${siguienteY}`;
      dir *= -1;
      y = siguienteY;
    }
    return d;
  }

  if (mascota) {
    let objetivo = 120;
    let actual = 120;
    function calcularObjetivo(){
      const alturaTotal = document.documentElement.scrollHeight - window.innerHeight;
      const progreso = alturaTotal > 0 ? window.scrollY / alturaTotal : 0;
      const margenSuperior = 110;
      const margenInferior = 90;
      const rango = Math.max(window.innerHeight - margenSuperior - margenInferior, 0);
      objetivo = margenSuperior + progreso * rango;
    }
    function animar(){
      actual += (objetivo - actual) * 0.15;
      mascota.style.top = actual + 'px';
      if (fideoSvg && fideoPath) {
        const alto = Math.max(actual, 1);
        fideoSvg.setAttribute('viewBox', `0 0 24 ${alto}`);
        fideoSvg.setAttribute('height', alto);
        fideoPath.setAttribute('d', trazoFideo(alto));
      }
      requestAnimationFrame(animar);
    }
    window.addEventListener('scroll', calcularObjetivo, { passive: true });
    window.addEventListener('resize', calcularObjetivo);
    calcularObjetivo();
    actual = objetivo;
    requestAnimationFrame(animar);
  }

// Formulario PQRSF: arma el mensaje y lo envía por WhatsApp (sitio estático, sin backend)
const formPqrs = document.getElementById('formPqrs');
if (formPqrs) {
  formPqrs.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (id) => document.getElementById(id).value.trim();

    const nombre = val('pqrsNombre');
    const cedula = val('pqrsCedula');
    const correo = val('pqrsCorreo');
    const tipo = val('pqrsTipo');
    const telefono = val('pqrsTelefono');
    const pais = val('pqrsPais');
    const pedido = val('pqrsPedido');
    const descripcion = val('pqrsDescripcion');

    let mensaje = 'Hola Sabor y Sazón S.A.S., quiero radicar una PQRSF:\n\n';
    mensaje += `Tipo: ${tipo}\n`;
    mensaje += `Nombre: ${nombre}\n`;
    mensaje += `Cédula: ${cedula}\n`;
    mensaje += `Correo: ${correo}\n`;
    mensaje += `Teléfono: ${telefono}\n`;
    mensaje += `País: ${pais}\n`;
    if (pedido) mensaje += `Número de pedido: ${pedido}\n`;
    mensaje += `Descripción: ${descripcion}`;

    const url = `https://wa.me/573125788604?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
    formPqrs.reset();
  });
}

// Barra de progreso de lectura
const barraProgreso = document.getElementById('barraProgreso');
function actualizarBarraProgreso(){
  if (!barraProgreso) return;
  const alturaTotal = document.documentElement.scrollHeight - window.innerHeight;
  const progreso = alturaTotal > 0 ? (window.scrollY / alturaTotal) * 100 : 0;
  barraProgreso.style.width = progreso + '%';
}
window.addEventListener('scroll', actualizarBarraProgreso, { passive: true });
window.addEventListener('resize', actualizarBarraProgreso);
actualizarBarraProgreso();

// Transición suave al navegar entre páginas del sitio
// (al volver con el botón Atrás se quita el desvanecido; si no, la página quedaba en blanco)
window.addEventListener('pageshow', () => document.body.classList.remove('pagina-saliendo'));
if (!prefiereMenosMovimiento) {
  document.querySelectorAll('a[href$=".html"]').forEach(enlace => {
    enlace.addEventListener('click', function (e) {
      if (this.target === '_blank' || this.hasAttribute('download')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const destino = this.getAttribute('href');
      e.preventDefault();
      document.body.classList.add('pagina-saliendo');
      setTimeout(() => { window.location.href = destino; }, 260);
    });
  });
}
