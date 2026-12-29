# Lauluphine Wrapped 2026

Presentación estática de historias, construida con HTML, CSS y módulos JavaScript. No requiere backend ni compilación; los datos de la experiencia viven en `data/`. El libro usa PageFlip 2.0.7, GSAP 3.12.5 y canvas-confetti 1.9.3 desde jsDelivr, y Google Fonts para IM Fell English SC, Special Elite y Caveat.

## Estructura

- `data/`: perfil, estadísticas y colecciones editables en JSON.
- `js/`: carga de datos, componentes, navegación, formato y animaciones.
- `css/`: estilos del libro, animaciones, ajustes responsive y el tema gótico de revisión.
- `assets/`: incluye `fondo.png`, `portada.png`, `pergamino.png` (folios de sección) y `pergamino-limpio.png` (los demás folios).
- `index.html`: punto de entrada.

El libro presenta todas las historias en su orden. La página introductoria y la carta comunitaria de `letter.json` aparecen entre la bienvenida y las estadísticas; la carta se abre desde su sobre y se reparte en dos folios. El libro admite navegación por botones, teclado y deslizamiento; los controles interactivos de sus páginas no activan el volteo.

## Datos de juegos

Añade los juegos a `games` en `data/games.json`. En cada introducción aparecen solo los nombres, mezclados y sin posiciones ni portadas; después se muestran hasta diez juegos más transmitidos y diez menos transmitidos, en grupos de hasta cuatro por folio. El orden del ranking se calcula con `hours`. No crea una historia individual por juego.

Campos reconocidos:

- `id`, `name`, `hours`: identificador, nombre y horas transmitidas.
- `coverUrl`: URL opcional conservada en los datos; las historias actuales del ranking no muestran portadas.
- `percentage`, `category`, `rank`: porcentaje, categoría y posición opcionales.

Las métricas opcionales ausentes no se sustituyen por valores inventados. La presentación no muestra seguidores por juego ni la fecha de última transmisión. `rank` permite proporcionar una posición explícita; si se omite, se usa la posición de la lista ordenada.

No se muestran las estadísticas generales de audiencia promedio, pico de espectadores ni posición de ranking. En los rankings de juegos tampoco aparecen seguidores ni fecha de última transmisión. La posición del top se calcula por horas transmitidas.

## Otras fuentes

- `statistics.json`: lista `items` con `id`, `label`, `value`, `unit` y `description`.
- `statistics.json` también puede incluir `currentFollowers` para mostrar los totales actuales de cada plataforma en una historia separada.
- `moments.json`: cada elemento genera una historia independiente con el momento, su descripción y una URL opcional.
- `assets/premios.csv`: fuente de los premios. Cada sección del CSV abre una página con el trofeo; después aparecen sus premios, con finalistas tomados de `opciones` y ganador de `ganador`. Al revelar, un trazo de sangre tacha progresivamente a quienes no ganan y aparece el ganador en dorado. Si el ganador no está definido, aparece “Aún es un secreto”. Tras revelar uno, se habilita “Ver Premio” y se genera el diploma usando `assets/diploma.png`.
- `community.json`: lista `greetings` con nombre y saludo; muestra cinco sobres por historia y abre cada saludo en un modal fuera del libro. La historia final de agradecimiento destaca los nombres de quienes enviaron saludos.
- `letter.json`: contiene el texto introductorio y la carta comunitaria. La introducción ocupa una historia y la carta se muestra en dos páginas; el contenido no se duplica en JavaScript.
- `expedientes.json`: contiene título, subtítulo y cinco expedientes con ruta de imagen, título y nota. Se muestran como un tablero de evidencias antes del agradecimiento comunitario; al abrir uno, el modal permite recorrer los cinco. Las fotos faltantes muestran “Archivo perdido”.
- `especiales.json`: define las páginas finales de pósteres, cumpleaños, logro y bienvenida a 2027, además de la ruta de la contraportada. `cancionUrl` acepta un enlace de YouTube o una ruta/URL `.mp3`; si está vacío, el botón queda desactivado hasta configurar una canción. Las escenas se agregan después del agradecimiento y la contraportada usa `assets/contraportada.png` sin texto superpuesto.
- `profile.json`: `name`, `year`, `tagline` y `musicUrl` (opcional; sin reproducción automática).

Si una lista no tiene contenido, la historia muestra un estado vacío en lugar de inventar información.

## Cómo compartir los datos

Puedes adjuntar los archivos `.json` o pegar su contenido en bloques separados indicando el nombre del archivo. Completa los valores que tengas; omite las propiedades opcionales desconocidas y no hace falta inventar cifras. Estas son las estructuras:

`profile.json`

```json
{
  "name": "Lauluphine",
  "year": 2026,
  "tagline": "Una frase para resumir el año",
  "musicUrl": null
}
```

`statistics.json` — incluye solo las métricas anuales que quieras mostrar. `currentFollowers` es opcional y contiene los totales actuales de redes.

```json
{
  "title": "Tu año en números",
  "items": [
    {
      "id": "followers",
      "label": "Nuevos seguidores",
      "value": 540,
      "unit": "seguidores",
      "description": "Personas nuevas que se sumaron."
    },
    {
      "id": "tiktok-followers",
      "label": "Nuevos seguidores en TikTok",
      "value": 7500,
      "unit": "seguidores",
      "description": "Personas que se sumaron durante 2026."
    }
  ],
  "currentFollowers": {
    "title": "Así estamos hoy",
    "message": "Y seguimos creciendo.",
    "platforms": [
      { "name": "Twitch", "value": "1K" },
      { "name": "TikTok", "value": "15K" }
    ]
  }
}
```

`games.json` — repite el objeto por cada juego; `coverUrl` acepta una URL o una ruta como `./assets/images/mi-juego.jpg`.

```json
{
  "title": "Tus mundos de juego",
  "games": [
    {
      "id": "nombre-del-juego",
      "name": "Nombre del juego",
      "hours": 42,
      "percentage": 12,
      "coverUrl": "https://ejemplo.com/portada.jpg",
      "category": "Aventura"
    }
  ]
}
```

`moments.json` — repite los elementos que tengas. `url` es opcional; si se incluye, aparece un enlace para abrirlo.

```json
{
  "title": "Momentos para recordar",
  "items": [
    {
      "moment": "Nombre del momento",
      "description": "Qué pasó en ese momento.",
      "url": "https://ejemplo.com/video"
    }
  ]
}
```

`assets/premios.csv` — columnas `seccion`, `categoria`, `descripcion`, `opciones` y `ganador`. Separa las opciones/finalistas con `|`; usa comillas dobles alrededor de un campo si contiene comas.

```csv
seccion,categoria,descripcion,opciones,ganador
Chat,"Premio de ejemplo","Descripción con, coma","Nombre 1|Nombre 2","Nombre 2"
```

`data/awards.json` ya no se carga; los premios se leen directamente de `assets/premios.csv`.

`community.json` — repite un saludo por persona. Cada historia muestra hasta cinco nombres; al tocar uno se abre un modal con su mensaje. La historia aparte de agradecimiento toma los nombres de esta lista.

```json
{
  "title": "Saludos de la comunidad",
  "greetings": [
    {
      "name": "Nombre en el chat",
      "message": "El saludo que se abre en el modal."
    }
  ]
}
```

`letter.json` — guarda el contenido de la carta sin incluirlo en los módulos JavaScript.

```json
{
  "title": "Una carta para ti",
  "introduction": {
    "title": "Antes de empezar",
    "text": "Un mensaje introductorio antes de la carta."
  },
  "text": "Lau:\n\nEl texto de la carta."
}
```

`expedientes.json` — completa `title` y `note` cuando tengas los textos de cada foto. Las rutas son relativas a la carpeta publicada.

```json
{
  "title": "Archivos del 2026",
  "subtitle": "Gracias por todo",
  "items": [
    {
      "number": 1,
      "image": "assets/expediente-1.jpg",
      "title": "",
      "note": ""
    },
    {
      "number": 2,
      "image": "assets/expediente-2.jpg",
      "title": "",
      "note": ""
    },
    {
      "number": 3,
      "image": "assets/expediente-3.jpg",
      "title": "",
      "note": ""
    },
    {
      "number": 4,
      "image": "assets/expediente-4.jpg",
      "title": "",
      "note": ""
    },
    {
      "number": 5,
      "image": "assets/expediente-5.jpg",
      "title": "",
      "note": ""
    }
  ]
}
```

`especiales.json` — conserva las rutas, textos y canción de las cinco páginas finales. Agrega la URL real a `birthday.cancionUrl` cuando esté disponible; se admite YouTube o `.mp3`. La contraportada se carga desde `closingCover.image`.

```json
{
  "mansion": {
    "title": "Mensajes desde la mansión",
    "posters": [
      { "image": "./assets/poster-1.jpg", "alt": "Póster 1" },
      { "image": "./assets/poster-2.jpg", "alt": "Póster 2" },
      { "image": "./assets/poster-3.jpg", "alt": "Póster 3" },
      { "image": "./assets/poster-4.jpg", "alt": "Póster 4" }
    ]
  },
  "birthday": {
    "title": "¡Feliz cumpleaños, Maii!",
    "portrait": { "image": "./assets/maii.jpg", "alt": "Retrato antiguo de Maii" },
    "cake": { "image": "./assets/pastel.png", "alt": "Pastel de cumpleaños" },
    "message": "Que cumplas muchos más. Con cariño, la comunidad",
    "cancionUrl": ""
  },
  "achievement": {
    "title": "Logro desbloqueado",
    "image": "./assets/placa.png",
    "alt": "Placa del logro desbloqueado",
    "message": "Alexis, nivel 50 de fan. Gracias por estar en cada directo, cuidar el chat y ser parte de esta historia"
  },
  "newYear": {
    "title": "¡Feliz 2027!",
    "message": "Que este nuevo año te traiga todo lo que sueñas..."
  },
  "closingCover": {
    "image": "./assets/contraportada.png",
    "alt": "Contraportada del libro"
  },
  "closingTitle": "Fin del capítulo 2026"
}
```

Los nombres, descripciones y URL de los ejemplos son ilustrativos: reemplázalos por los reales. Si todavía no tienes datos, puedes dejar las listas vacías.

## Vista previa y publicación

En Windows, haz doble clic en `iniciar-wrapped.bat` para abrir una vista previa local. El servidor usa PowerShell, incluido con Windows. No abras directamente `index.html`: los navegadores bloquean los módulos JavaScript y la lectura de JSON externos bajo `file://`; en ese caso, la página explica cómo iniciar la vista previa. La vista local y GitHub Pages necesitan conexión a Internet para cargar las bibliotecas y las fuentes alojadas en CDN.

La presentación respeta la preferencia de movimiento reducido del sistema. El botón `ON/OFF` del encabezado permite activar o pausar las animaciones. Cada vez que se llega a una historia, sus entradas y contadores vuelven a animarse; los saludos se abren en sobres y los premios solo muestran ganador si el JSON lo define.

Para GitHub Pages, publica la carpeta raíz del proyecto; las rutas relativas también funcionan cuando el sitio se sirve desde un subdirectorio.
