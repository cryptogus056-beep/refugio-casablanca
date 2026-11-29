// Las distancias del modelo están expresadas en metros. Los ángulos de las
// vistas están en grados para poder ajustar las diez paradas en un solo lugar.
export const vistas = {
  llegada: [312, -3], estac: [308, -5], terraza: [236, -10],
  parrilla: [294, -21], tinaja: [0, -15], comedor: [117, -12],
  bano: [120, -14], hab1: [296, -14], hab2: [42, -14], piscina: [177, -12]
};

export const luz = {
  day: {
    fog: 0xc9d7df, cloud: 0xfff7ea, cloudAmt: 0.9, sunDir: [-0.43, 0.58, -0.69],
    sunCol: 0xffe8c6, sunI: 3.0, hemiSky: 0xe6efff, hemiGround: 0xc1ac94,
    hemiI: 1.16, lampI: 2.3, exp: 1.08, turbidity: 3.1, rayleigh: 1.52,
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

  muebles.sailBeige.userData.cobertura = 0.75;
  muebles.sailGreen.userData.cobertura = 0.62;
  muebles.rattan.userData.tile = 0.18;
  muebles.glassTop.color.set(0xd2d6c5);
  muebles.glassTop.opacity = 0.54;
  muebles.glassTop.metalness = 0.09;
  muebles.glassTop.roughness = 0.28;
  muebles.contact.opacity = 0.65;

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
  const lino = material(0xd5bfa2, {rough: 1});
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

  for (const z of [-3.4, -0.1, 3.2]) {
    batch.box(5.42, 0.016, 0.016, m.steel, -6.45, 2.67, z);
  }
}

// La segunda foto de la terraza muestra la tapa cerrada y el frente del carro.
export function construirParrilla(batch, m, {Cylinder, Circle, material}) {
  const esmalte = material(0x323635, {rough: 0.44, metal: 0.38, side: 2});
  const hierro = material(0x303230, {rough: 0.65, metal: 0.28});
  const radio = 0.245;
  const ancho = 0.77;
  const junta = 0.88;
  const tapa = new Cylinder(radio, radio, ancho, 48, 1, true, 0, Math.PI);
  tapa.rotateZ(Math.PI / 2);
  batch.geo(tapa, esmalte, 0, junta, 0);
  for (const lado of [-1, 1]) {
    const costado = new Circle(radio, 48, 0, Math.PI);
    costado.rotateY(lado * Math.PI / 2);
    batch.geo(costado, esmalte, lado * ancho / 2, junta, 0);
  }
  batch.box(ancho, 0.19, 2 * radio, hierro, 0, junta - 0.19, 0);
  batch.box(ancho + 0.013, 0.014, 2 * radio + 0.013, esmalte, 0, junta - 0.007, 0);
  // El caño queda hueco y arranca bajo la superficie curva.
  batch.geo(new Cylinder(0.035, 0.035, 0.20, 24, 1, true), esmalte, 0.21, 1.195, -0.05);
  for (const x of [-0.16, 0.16]) batch.box(0.017, 0.017, 0.081, hierro, x, 0.898, 0.253);
  batch.geo(new Cylinder(0.018, 0.018, 0.37, 20), m.woodOak, 0, 0.906, 0.29, 0, 0, Math.PI / 2);
  batch.box(0.22, 0.025, 0.33, m.woodOak, -0.47, 0.865, 0);

  for (const z of [-0.18, 0.18]) {
    batch.box(0.029, 0.71, 0.029, hierro, -0.30, -0.018, z);
    batch.box(0.029, 0.60, 0.029, hierro, 0.30, 0.09, z);
    batch.box(0.61, 0.025, 0.022, hierro, 0, 0.23, z);
    const wheelZ = Math.sign(z) * 0.215;
    batch.geo(new Cylinder(0.109, 0.109, 0.042, 28), m.blackMatte, 0.30, 0.09, wheelZ, Math.PI / 2);
    batch.geo(new Cylinder(0.034, 0.034, 0.048, 16), hierro, 0.30, 0.09, wheelZ, Math.PI / 2);
  }
  for (let x = -0.3; x <= 0.31; x += 0.06) batch.box(0.012, 0.012, 0.36, hierro, x, 0.242, 0);
}

// El respaldo de fibra se curva hacia los brazos alrededor del asiento.
export function sillaTerraza(batch, m, Box, x, z, giro) {
  batch.push(x, 0, z, giro);
  batch.box(0.45, 0.038, 0.44, m.rattan, 0, 0.418, 0);
  const respaldo = new Box(0.47, 0.36, 0.022, 18, 6, 1);
  const pos = respaldo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const borde = Math.abs(pos.getX(i)) / 0.235;
    const v = pos.getY(i) / 0.36 + 0.5;
    pos.setXYZ(i, pos.getX(i) * (1 + v * 0.04), pos.getY(i) - v * 0.115 * borde ** 4,
      pos.getZ(i) + 0.23 * borde ** 2.8 - v * 0.06);
  }
  respaldo.computeVertexNormals();
  batch.geo(respaldo, m.rattan, 0, 0.637, -0.205);
  for (const lado of [-1, 1]) {
    batch.cyl(0.012, 0.014, 0.47, m.black, lado * 0.20, -0.019, -0.18, 10, -0.10, -lado * 0.04);
    batch.cyl(0.012, 0.014, 0.47, m.black, lado * 0.20, -0.019, 0.18, 10, 0.12, -lado * 0.04);
    batch.box(0.021, 0.021, 0.34, m.steel, lado * 0.228, 0.64, 0.017);
    batch.cyl(0.011, 0.011, 0.21, m.steel, lado * 0.226, 0.444, 0.178, 10);
  }
  batch.pop();
}

export function colgarMalla(batch, muebles, {Plane, material}) {
  // Paño lateral detrás del carro. El borde inferior queda libre sobre el suelo.
  const tejido = material(0xffffff, {
    map: muebles.sailGreen.map, rough: 1, side: 2, opacity: 0.87, keepUV: true
  });
  tejido.userData.cobertura = 0.62;
  const alto = 1.83;
  const largo = 3.25;
  const paño = new Plane(largo, alto, 24, 10);
  const pos = paño.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / largo + 0.5;
    const v = 0.5 - pos.getY(i) / alto;
    const caida = Math.sin(Math.PI * u);
    pos.setXYZ(i, pos.getX(i), pos.getY(i) - caida * (0.045 + 0.09 * v),
      caida * v * (0.07 + 0.035 * Math.sin(u * 15)));
  }
  paño.computeVertexNormals();
  batch.geo(paño, tejido, -9.09, 2.68 - alto / 2, -1.75, 0, Math.PI / 2);
}

export function configurarSol(renderer, sol, movil, filtroPCF) {
  renderer.shadowMap.type = filtroPCF;
  const sombra = sol.shadow;
  const resolucion = Math.min(renderer.capabilities.maxTextureSize, movil ? 2048 : 3072);
  sombra.mapSize.set(resolucion, resolucion);
  // La casa, su jardín y los árboles próximos caben en esta proyección.
  Object.assign(sombra.camera, {left: -22, right: 22, top: 22, bottom: -22, near: 35, far: 155});
  sombra.camera.updateProjectionMatrix();
  sombra.bias = -0.000075;
  sombra.normalBias = 0.007;
  sombra.radius = 1.55;
}

export function sombrasDeMalla(grupo, DepthMaterial, rgbaPacking) {
  // El mapa solar almacena profundidad binaria. Una trama estable de cuatro
  // texeles deja pasar luz por las telas y el filtro PCF la promedia en el piso.
  for (const objeto of grupo.children) {
    const cobertura = objeto.material.userData.cobertura;
    if (cobertura === undefined) continue;
    objeto.castShadow = true;
    const profundidad = new DepthMaterial({depthPacking: rgbaPacking});
    profundidad.onBeforeCompile = shader => {
      shader.uniforms.cobertura = {value: cobertura};
      shader.fragmentShader = 'uniform float cobertura;\n' + shader.fragmentShader.replace(
        '#include <alphatest_fragment>', `#include <alphatest_fragment>
          vec2 cell = mod(floor(gl_FragCoord.xy), 2.);
          float umbral = (2. * mod(cell.x + cell.y, 2.) + cell.y + 0.5) / 4.;
          if (umbral > cobertura) discard;`
      );
    };
    objeto.customDepthMaterial = profundidad;
  }
  return grupo;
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
