# Rutina Hipertrofia + Salón de Mascotas 3D (`EjerciciosV2.github.io`)

Proyecto web estático listo para levantar localmente o desplegar directamente en **GitHub Pages**.

## Estructura del proyecto
- `index.html`: Pantalla principal con resumen del plan, selector de fase (Adaptación vs. Al Fallo), **Salón de Mascotas 3D** y accesos a los 4 días.
- `diaUno.html` a `diaCuatro.html`: Páginas individuales de entrenamiento (Empuje, Tirón, Piernas y Hombros/Brazos).
- `js/rutina.js`: Configuración central de ejercicios, series, descansos y rutas/URLs de los GIFs.
- `js/gacha.js`: Sistema de puntos por entrenamiento (+25 pts por ejercicio, +50 pts bonus de sesión completa), máquina gachapón y generador de quimeras coleccionables.
- `js/lounge3d.js`: Escena interactiva 3D en Three.js donde se muestran hasta 3 mascotas elegidas de tu colección.
- `js/app.js`: Cronómetro de descanso (60s / 90s), progreso de sesión y renderizado dinámico.
- `styles/styles.css`: Estilos completos en tema oscuro moderno.
- `img/`: Imágenes y GIFs locales de los ejercicios.

## Cómo personalizar GIFs o ejercicios
Abrí `js/rutina.js`. En cada ejercicio podés pegar una URL externa dentro de `gif: "https://..."` o dejarlo vacío (`gif: ""`) para que cargue automáticamente la imagen local de `img/`.


https://facuconforti.github.io/Ejercicios2026/
