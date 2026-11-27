# Calendario de pesca: Cubillas, Colomera y Béznar

Web para compartir con amigos. La previsión de AEMET se actualiza sola cada mañana, gratis y sin clave de AEMET.

## Qué hay en esta carpeta

- `index.html`: la app entera (mapas, zonas, señuelos, diario).
- `prevision.json`: la previsión de los tres embalses. Lo reescribe el script cada día.
- `scripts/actualizar-prevision.mjs`: descarga la predicción municipal de AEMET (Albolote, Colomera y El Pinar) y escribe `prevision.json`.
- `.github/workflows/prevision.yml`: le dice a GitHub que ejecute el script cada mañana.

## Publicarla gratis en GitHub Pages (unos 10 minutos, una sola vez)

1. Crea una cuenta en github.com, si no la tienes.
2. Pulsa **New repository**. Ponle un nombre (por ejemplo `pesca`), márcalo como **Public** y créalo.
3. En el repositorio nuevo, pulsa **uploading an existing file**. Arrastra **todo el contenido** de esta carpeta, incluida la carpeta `.github`, y pulsa **Commit changes**.
   - La carpeta `.github` empieza por punto. Si tu ordenador la oculta, actívalo para ver archivos ocultos (en Mac: Cmd + Mayús + punto).
4. Ve a **Settings → Pages**. En «Branch» elige `main` y la carpeta `/ (root)`, y guarda. En un par de minutos tendrás la web en `https://TU-USUARIO.github.io/pesca/`.
5. Ve a **Settings → Actions → General**. En «Workflow permissions» marca **Read and write permissions** y guarda. Sin esto, el script no puede guardar la previsión.
6. Pruébalo: pestaña **Actions → Actualizar previsión AEMET → Run workflow**. Si sale en verde, ya está. Desde ahí se ejecuta solo cada mañana.

Manda el enlace a tus amigos. Cada uno tiene su propio diario de salidas, guardado en su navegador.

## Si prefieres Netlify (sin cuenta de GitHub)

Arrastra la carpeta a app.netlify.com/drop y la web funciona al momento. Eso sí, la previsión se queda congelada en la del día en que la subiste. Para que se actualice sola hace falta el paso de GitHub.

## Cosas a saber

- Los fondos de Colomera y Béznar son un modelo hecho con el relieve del terreno y los volúmenes oficiales. Fíate de la forma, no del metro exacto.
- Las profundidades de Cubillas están leídas de Navionics. Para una web privada entre amigos vale. Si algún día la haces pública de verdad, quítalas o sustitúyelas.
- Los créditos (AEMET, Copernicus, OpenStreetMap, IGN) ya van al pie de la página. No los quites.
- La normativa cambia: compruébala en la web de la Junta antes de cada temporada.
