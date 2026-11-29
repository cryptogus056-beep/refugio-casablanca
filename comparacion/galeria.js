const descripciones = {
  llegada: 'La luz lateral separa el volumen de la cabaña del cerro. El talud termina en una pendiente y las matas bajas marcan el borde de la grava.',
  estac: 'La fachada de madera tiene un relieve más fino. Los vidrios dejan pasar más luz y las plantas delimitan el estacionamiento.',
  terraza: 'Las mallas de sombra usan texturas de las fotos del refugio. En primer plano se distinguen la vajilla, las juntas del pavimento y la mesa de vidrio.',
  parrilla: 'El tambor abierto muestra la rejilla y el carbón. La cámara mira hacia el interior de la parrilla desde el costado de la terraza.',
  tinaja: 'El borde de madera deja el agua al descubierto. Dos bandas metálicas rodean el cuerpo de la tinaja.',
  comedor: 'La luz interior permite distinguir la mesa del mesón. La frutera, la tabla y los cojines aportan referencias de escala.',
  bano: 'Los perfiles de la mampara y las juntas del revestimiento dan profundidad a la ducha. La iluminación revela el acabado del lavamanos.',
  hab1: 'La luz de relleno levanta las sombras del dormitorio. El nuevo encuadre reúne la cama, el ventanal y la salida a la terraza.',
  hab2: 'La iluminación cálida y la textura de la ropa de cama hacen más legible el volumen del dormitorio y el cojín frente a las almohadas.',
  piscina: 'La superficie del agua refleja el cielo con pequeñas ondulaciones. El borde del jardín gana piedras y vegetación baja.'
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
    img.src = './comparacion/' + id + '-' + version + '.webp';
    img.alt = nombre + (version === 'antes' ? ', versión original' : ', versión revisada');
  }
  document.querySelector('#detalle').textContent = descripciones[id];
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
mostrarDivision();
mostrarParada();
