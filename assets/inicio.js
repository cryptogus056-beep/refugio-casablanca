try {
  await import('./index-C1QTbcJS.js');
} catch (error) {
  // El comparativo también se puede explorar en dispositivos sin WebGL2.
  const estado = document.getElementById('loadingTxt');
  estado.hidden = false;
  estado.textContent = 'No se pudo iniciar el recorrido 3D en este navegador. Puedes ver las diez paradas en «Antes y después».';
  document.getElementById('start').disabled = true;
  document.getElementById('howto').hidden = true;
  console.error('Error al iniciar el recorrido', error);
}
