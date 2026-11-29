// Las distancias del modelo están expresadas en metros. Los ángulos de las
// vistas están en grados para poder ajustar las diez paradas en un solo lugar.
export const vistas = {
  llegada: [312, -3], estac: [308, -5], terraza: [236, -10],
  parrilla: [282, -16], tinaja: [0, -15], comedor: [117, -12],
  bano: [120, -14], hab1: [296, -14], hab2: [42, -14], piscina: [177, -12]
};

export const luz = {
  day: {
    fog: 0xc9d7df, cloud: 0xfff7ea, cloudAmt: 0.9, sunDir: [-0.61, 0.67, 0.43],
    sunCol: 0xffe8c6, sunI: 2.7, hemiSky: 0xe6efff, hemiGround: 0xc1ac94,
    hemiI: 1.42, lampI: 2.3, exp: 1.08, turbidity: 3.1, rayleigh: 1.52,
    mie: 0.004, envI: 0.48, groundBounce: 0xa89579
  },
  sunset: {
    fog: 0xe4bc9e, cloud: 0xffc9a8, cloudAmt: 0.86, sunDir: [-0.97, 0.14, 0.19],
    sunCol: 0xffaa69, sunI: 3, hemiSky: 0xc7d9ed, hemiGround: 0xb1795c,
    hemiI: 0.92, lampI: 7, exp: 1.05, turbidity: 5.2, rayleigh: 2.1,
    mie: 0.006, envI: 0.4, groundBounce: 0xae876d
  }
};

export const tiempoAgua = { value: 0 };

export function prepararMateriales(casa, muebles, fotos) {
  casa.paint.color.set(0xfff7ee);
  casa.paint.bumpScale = 0.018;
  casa.ceiling.bumpScale = 0.015;
  casa.clad.bumpScale = 0.05;
  casa.clad.color.set(0xdabda0);
  casa.glass.color.set(0xe0e9eb);
  casa.glass.metalness = 0.05;
  casa.glass.opacity = 0.14;
  casa.floorBano.color.set(0xaaa49b);
  muebles.steel.metalness = 0.63;
  muebles.steel.roughness = 0.34;
  muebles.linen.bumpScale = 0.022;
  muebles.concrete.color.set(0xe2d2b6);
  muebles.concrete.bumpMap = muebles.concrete.map;
  muebles.concrete.bumpScale = 0.018;
  muebles.sailBeige.map = fotos.sailBeige();
  muebles.sailGreen.map = fotos.sailGreen();
  for (const tela of [muebles.sailBeige, muebles.sailGreen]) {
    tela.userData.tile = 2.3;
    tela.bumpMap = tela.map;
    tela.bumpScale = 0.008;
  }

  const agua = muebles.water;
  agua.color.set(0x368d92);
  agua.roughness = 0.16;
  agua.metalness = 0.19;
  agua.userData.envI = 1.7;
  agua.onBeforeCompile = shader => {
    shader.uniforms.rcTime = tiempoAgua;
    shader.vertexShader = 'varying vec2 rcSurface;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nrcSurface = position.xz;'
    );
    shader.fragmentShader = 'varying vec2 rcSurface;\nuniform float rcTime;\n' + shader.fragmentShader.replace(
      '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float a = dot(rcSurface, vec2(4.8, 7.2)) + rcTime * 0.9;
        float b = dot(rcSurface, vec2(13.1, -8.0)) - rcTime * 1.3;
        vec2 slope = 0.059 * vec2(cos(a), sin(a)) + 0.026 * vec2(sin(b), cos(b));
        normal = normalize(normal + mat3(viewMatrix) * vec3(slope.x, 0., slope.y));`
    );
  };
}

// La cubeta tiene cuatro paredes y cuatro tablas de coronación. Así el agua
// queda dentro de la madera y se ve desde las escaleras.
export function construirTinaja(batch, m, tub) {
  const {x, z, w} = tub;
  const d = tub.d * 0.62;
  batch.box(w - 0.08, 0.04, d - 0.08, m.water, x, 0.9, z);
  for (const lado of [-1, 1]) {
    const bordeZ = z + lado * (d / 2 - 0.03);
    const bordeX = x + lado * (w / 2 - 0.03);
    batch.box(w, 1, 0.06, m.tinajaWood, x, 0, bordeZ);
    batch.box(0.06, 1, d - 0.12, m.tinajaWood, bordeX, 0, z);
    batch.box(w + 0.1, 0.057, 0.106, m.woodDark, x, 1, bordeZ);
    batch.box(0.106, 0.057, d - 0.166, m.woodDark, bordeX, 1, z);
    for (const altura of [0.22, 0.76]) {
      batch.box(w + 0.014, 0.028, 0.012, m.blackMatte, x, altura, z + lado * d / 2);
      batch.box(0.012, 0.028, d, m.blackMatte, x + lado * w / 2, altura, z);
    }
  }
}

export function completarEspacios(batch, m, {roundedBox, material}) {
  const arcilla = material(0xad5847, {rough: 0.92});
  const lino = material(0xd5bfa2, {rough: 1});
  const ceramica = material(0xdad2bb, {rough: 0.47});
  function cojin(x, y, z, acabado, ancho, alto, fondo, giro) {
    batch.geo(new roundedBox(ancho, alto, fondo, 2, 0.055), acabado, x, y, z, -0.20, giro);
  }
  cojin(-3.04, 0.64, 2.77, arcilla, 0.38, 0.34, 0.17, 0.1);
  cojin(-1.96, 0.62, 2.75, lino, 0.37, 0.32, 0.16, -0.16);
  for (const [x, acabado] of [[-2.3, lino], [2.32, arcilla]]) {
    cojin(x, 0.66, -2.65, acabado, 0.42, 0.17, 0.25, 0.03);
  }
  // Cerámica, fruta y tabla en las superficies existentes de la cocina.
  batch.cyl(0.14, 0.09, 0.04, ceramica, 0.06, 0.76, 1.78, 24);
  for (const [x,z] of [[0.02,1.75],[0.1,1.77],[0.06,1.83]]) {
    batch.sphere(0.043, m.green, x, 0.812, z, 1, 0.91, 1);
  }
  batch.box(0.32, 0.018, 0.21, m.woodOak, 0.07, 0.902, 2.75, 0.13);
  // Las juntas siguen las dos paredes revestidas que aparecen en las fotos.
  const lechada = material(0x9d9991, {rough: 0.92});
  for (let altura = 0.38; altura < 2.15; altura += 0.48) {
    batch.box(0.985, 0.006, 0.003, lechada, 3.0, altura, 3.018);
    batch.box(0.003, 0.006, 0.975, lechada, 3.473, altura, 2.55);
  }
  for (const x of [2.74,3.22]) batch.box(0.005, 2.15, 0.003, lechada, x, 0, 3.018);
  for (const z of [2.36,2.84]) batch.box(0.003, 2.15, 0.005, lechada, 3.473, 0, z);
  batch.box(0.018, 2.01, 0.02, m.chrome, 2.50, 0, 2.05);
  batch.box(1, 0.022, 0.024, m.chrome, 3.0, 1.99, 2.05);
  batch.geo(new roundedBox(0.21, 0.055, 0.15, 2, 0.018), lino, 3.25, 0.865, 0.31);

  // Juntas del pavimento de terraza y tensores de la malla.
  const junta = material(0x978671, {rough: 1});
  for (let x = -8.95; x < -3.55; x += 1.2) batch.box(0.009, 0.001, 7.48, junta, x, -0.019, -0.15);
  for (let z = -3.3; z < 3.61; z += 1.2) batch.box(6.05, 0.001, 0.009, junta, -6.575, -0.019, z);
  for (const z of [-3.4, -0.1, 3.2]) {
    batch.box(5.42, 0.016, 0.016, m.steel, -6.45, 2.67, z);
  }
  // Platos y vasos bajo la malla, a escala respecto de la mesa exterior.
  for (const [x,z] of [[-6.98,2.01],[-6.22,2.39]]) {
    batch.cyl(0.12, 0.093, 0.018, ceramica, x, 0.752, z, 28);
    batch.cyl(0.03, 0.028, 0.1, m.glassTop, x + 0.18, 0.752, z, 16);
  }
}

// Parrilla de tambor abierta. El medio cilindro y las tapas comparten el
// mismo eje que las varillas y descansan sobre el bastidor existente.
export function construirParrilla(batch, m, {Cylinder, Circle, material}) {
  const acero = material(0x454841, {rough: 0.62, metal: 0.35, side: 2});
  const ceniza = material(0x59534e, {rough: 1});
  const radio = 0.24;
  const largo = 0.84;
  const cuerpo = new Cylinder(radio, radio, largo, 24, 1, true, 0, Math.PI);
  cuerpo.rotateZ(-Math.PI / 2);
  batch.geo(cuerpo, acero, 0, 0.98, 0);
  for (const x of [-largo / 2, largo / 2]) {
    const tapa = new Circle(radio, 24, Math.PI, Math.PI);
    tapa.rotateY(Math.PI / 2);
    batch.geo(tapa, acero, x, 0.98, 0);
  }
  for (let x = -0.38; x <= 0.39; x += 0.065) {
    batch.box(0.013, 0.013, 0.46, m.steel, x, 0.973, 0);
  }
  for (let i = 0; i < 10; i++) {
    batch.sphere(0.05, ceniza, -0.34 + (i % 5) * 0.16, 0.8, i < 5 ? -0.045 : 0.055, 1.5, 0.65, 1, 8);
  }
  for (const z of [-0.245,0.245]) batch.box(0.86, 0.021, 0.021, acero, 0, 0.97, z);
}

export function bordeJardin(batch, {Icosahedron, Plane, material}) {
  const piedra = [0xa19582,0x908674,0xbaad94].map(color => material(color,{rough:1}));
  const hoja = [0x686b45,0x808052,0xa19760].map(color => material(color,{rough:1,side:2}));
  // Vegetación baja en los bordes de la grava y del césped, fuera de la ruta.
  const grupos = [[4.87,5.1],[4.93,6.5],[4.87,8.15],[5.01,9.32],
    [-13.28,6.21],[-13.31,8.54],[-13.32,10.14],[-13.29,13.94],
    [-4.27,6.38],[-4.23,8.89],[-4.22,10.18],[-10.18,-3.81],[-10.52,-2.59]];
  for (const [i,[x,z]] of grupos.entries()) {
    for (let j=0; j<3; j++) {
      const rock = new Icosahedron(0.12 + (j+1)*0.026, 0);
      rock.scale(1.18,0.56,0.85);
      batch.geo(rock, piedra[(i+j)%3], x+Math.cos(i+j)*0.28,-0.105,z+Math.sin(i+j)*0.28,0,i+j);
    }
    for (let j=0; j<23; j++) {
      const angle = j * 2.39996 + i;
      const h = 0.24 + 0.17 * (0.5 + 0.5*Math.sin(j*4.6+i));
      const blade = new Plane(0.038,h,1,3);
      const pos = blade.attributes.position;
      for (let v=0; v<pos.count; v++) {
        const u = pos.getY(v)/h+0.5;
        pos.setXYZ(v,pos.getX(v)*(1-0.96*u),u*h,u*u*h*0.69);
      }
      blade.computeVertexNormals();
      batch.geo(blade,hoja[j%3],x+Math.sin(angle)*0.10,-0.14,z+Math.cos(angle)*0.10,0,angle);
    }
  }
}
