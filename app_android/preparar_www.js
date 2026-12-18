// Copia a www/ SOLO lo que la app necesita: index.html, Phaser local y el paquete de imágenes (las imágenes van
// dentro de paquete_assets.js). Correr después de cualquier cambio en el juego: npm run sync
const fs = require('fs'), path = require('path');
const J = path.join(__dirname, '..'), W = path.join(__dirname, 'www');
fs.rmSync(W, { recursive: true, force: true });
for (const f of ['index.html', 'lib/phaser.min.js', 'lib/PHASER_LICENSE.md', 'assets/paquete_assets.js', 'assets/paquete_assets2.js', 'assets/paquete_assets3.js', 'assets/menus/titulo_video.mp4', 'assets/menus/mapa_video.mp4', 'assets/musica/cajita_del_taller.mp3', 'assets/musica/paseo_de_lumi.mp3', 'assets/musica/jardin_de_botones.mp3', 'assets/musica/nubes_de_algodon.mp3', 'assets/musica/hilo_de_estrellas.mp3', 'assets/musica/engranajes_de_colores.mp3', 'assets/musica/rio_de_cintas.mp3', 'assets/musica/nieve_de_algodon.mp3']) {   // los videos de la portada y del mapa del mundo van aparte (no caben en el paquete; 17 dic 2026: faltaba el del mapa)
  fs.mkdirSync(path.dirname(path.join(W, f)), { recursive: true }); fs.copyFileSync(path.join(J, f), path.join(W, f));
}
console.log('www/ listo:', fs.readdirSync(W, { recursive: true }).join(', '));
