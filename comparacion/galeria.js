const descripciones = {
  llegada: 'La luz lateral separa el volumen de la cabaña del cerro. El talud termina en una pendiente y las matas bajas marcan el borde de la grava.',
  estac: 'La fachada de madera tiene un relieve más fino. Los vidrios dejan pasar más luz y las plantas delimitan el estacionamiento.',
  terraza: 'Las mallas verde y beige dejan pasar parte del sol. Sobre el radier se distinguen las sombras de las sillas, los postes y la mesa de vidrio.',
  parrilla: 'La parrilla recupera la tapa curva cerrada, el tirador de madera, la chimenea corta y el carro con ruedas que se ven en la foto de la terraza.',
  tinaja: 'El borde de madera deja el agua al descubierto. Dos bandas metálicas rodean el cuerpo de la tinaja.',
  comedor: 'La luz interior permite distinguir la mesa del mesón. Las superficies despejadas y las sombras de contacto siguen la referencia del comedor.',
  bano: 'Los perfiles de la mampara y las juntas del revestimiento dan profundidad a la ducha. La iluminación revela el acabado del lavamanos.',
  hab1: 'La luz de relleno levanta las sombras del dormitorio. El nuevo encuadre reúne la cama, el ventanal y la salida a la terraza.',
  hab2: 'La iluminación cálida y la textura de la ropa de cama hacen más legible el volumen de la cama y la posición de las almohadas.',
  piscina: 'La superficie del agua refleja el cielo con pequeñas ondulaciones. El borde del jardín gana piedras y vegetación baja.'
};
const fotos = {
  terraza: 'terraza-1', parrilla: 'terraza-2', tinaja: 'terraza-3', comedor: 'comedor-2',
  bano: 'bano-2', hab1: 'hab1-1', hab2: 'hab2-1', piscina: 'piscina-1'
};
const elegir = document.querySelector('#parada');
const division = document.querySelector('#division');
const visor = document.querySelector('.visor');
function mostrarDivision() {
  visor.style.setProperty('--division', division.value + '%');
  division.setAttribute('aria-valuetext', division.value + ' % de la versión original');
}
function mostrarParada() {
  const id = elegir.value;
  const nombre = elegir.selectedOptions[0].textContent.split(' · ')[1];
  for (const version of ['antes', 'despues']) {
    const img = document.getElementById(version);
    img.src = './comparacion/' + id + '-' + version + '.webp?v=sombras';
    img.alt = nombre + (version === 'antes' ? ', versión original' : ', versión revisada');
  }
  document.querySelector('#detalle').textContent = descripciones[id];
  const referencia = document.querySelector('#referencia');
  referencia.hidden = !fotos[id];
  if (fotos[id]) referencia.href = './fotos/' + fotos[id] + '.jpg';
  document.querySelector('#visitar').href = './index.html?lang=es&spot=' + id;
  document.querySelector('#anterior').disabled = elegir.selectedIndex === 0;
  document.querySelector('#siguiente').disabled = elegir.selectedIndex === elegir.length - 1;
}
elegir.addEventListener('change', mostrarParada);
for (const [id,paso] of [['anterior',-1], ['siguiente',1]]) {
  document.getElementById(id).addEventListener('click', () => {
    elegir.selectedIndex += paso;
    mostrarParada();
  });
}
division.addEventListener('input', mostrarDivision);
const paradaInicial = new URLSearchParams(location.search).get('spot');
if (Object.hasOwn(descripciones, paradaInicial)) elegir.value = paradaInicial;
mostrarDivision();
mostrarParada();
