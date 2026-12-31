VIDEOJUEGO DE EXPLORACION Y SUPERVIVENCIA
====================================

Contenido del paquete:
- index.html         : Juego interactivo de exploración libre (HTML/CSS/JS)
- extraer_clips.sh   : Script para Linux/macOS (requiere ffmpeg)
- extraer_clips.bat  : Script para Windows (requiere ffmpeg)
- README.txt         : Estas instrucciones

Cómo jugar:
- Muévete con las flechas del teclado o WASD; en móvil, usa las flechas en pantalla.
- Explora el bosque sin etapas ni un orden obligatorio: las seis acciones están disponibles desde el inicio.
- Acércate a un lugar y pulsa el aviso para realizar o repetir esa acción.
- Reúne madera, carne, comida, agua y refugio; observa también las barras de energía, hambre y sed.

Como ejecutarlo:
1. Coloca tu video original (Screenrecorder-2026-12-30-22-14-19-301-1.mp4) en esta misma carpeta.
2. Ejecuta extraer_clips.sh o extraer_clips.bat para crear la carpeta assets/ con los 6 clips.
3. Inicia un servidor local en esta carpeta:
     python3 -m http.server
4. Abre http://localhost:8000 en tu navegador.

Publicación en GitHub Pages:
- El sitio se publica desde la carpeta docs/ de la rama main.
- URL: https://erwinbrath.github.io/tatotifa/
