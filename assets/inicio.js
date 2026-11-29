try {
  await import('./index-4eea5cac.js');
} catch (error) {
  const estado = document.getElementById('loadingTxt');
  estado.hidden = false;
  document.getElementById('fotoAlternativa').hidden = false;
  estado.textContent = 'No se pudo iniciar el recorrido 3D en este navegador.';
  document.getElementById('start').disabled = true;
  document.getElementById('howto').hidden = true;
  console.error('Error al iniciar el recorrido', error);
}
