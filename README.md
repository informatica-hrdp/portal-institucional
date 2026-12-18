# Portal Institucional

Sitio web institucional compuesto por una **SPA de React/Vite ya compilada** y un **reproductor de video** estatico, empaquetados en una imagen **nginx** liviana lista para Docker Desktop y Dokploy.

## Analisis del proyecto

| Componente | Estado | Detalle |
|---|---|---|
| `index.html` + `assets/` | Activo | Build de React + Vite (React Router, Tailwind, Framer Motion, lucide-react). No hay codigo fuente, solo el bundle compilado. |
| `data/*.json` | Activo | Datos que consume la SPA via `fetch("/data/<archivo>.json")`: `procedures`, `faq`, `siteConfig`, `services`, `calidad`. |
| `REPRODUCTORDEVIDEO/` | Activo | Reproductor secuencial de videos. Originalmente usaba PHP (`index.php` + `generarPlaylist.php`) solo para generar `playlist.json`; en Docker se sirve estaticamente con `index.html` y nginx. |
| `REPRODUCTORDEVIDEO/Videos/` | No versionado | Videos `.mp4` (~33 MB) ignorados por `.gitignore`. Se montan como volumen. |
| `server.cjs` + `server.cjs.map` | Legado / sin uso | Servidor Express+Vite compilado de otra version. Sus dependencias no estan instaladas y espera carpetas `public/data` y `dist/` que no existen. No se usa en Docker. |
| `assets/index-hJmfYXyz.js` | Sin uso | Bundle duplicado no referenciado por `index.html`. |

### Puntos importantes detectados

- **Modo solo lectura:** en el bundle actual la funcion de guardado lanza `"La aplicación está en modo de solo lectura."`. El panel admin no persiste cambios; el contenido se edita en `data/*.json` y se redepliega.
- **Contrasena admin eliminada:** `data/siteConfig.json` incluia `adminPassword` en texto plano y la SPA descarga ese JSON publicamente, por lo que cualquiera podia verla desde el navegador. Se quito del repositorio. El panel admin de todos modos es de solo lectura.
- **Videos fuera de Git:** por peso, los `.mp4` no se suben a GitHub. En local se monta `./REPRODUCTORDEVIDEO/Videos`; en Dokploy se configura `VIDEOS_PATH` en el servidor.
- **Fuentes externas:** el sitio carga Google Fonts (`Plus Jakarta Sans`); requiere salida a internet en el navegador del visitante.

## Estructura

```text
.
├── Dockerfile
├── docker-compose.yml
├── nginx/default.conf
├── .dockerignore
├── .env.example
├── .gitignore
├── index.html
├── assets/
├── data/
└── REPRODUCTORDEVIDEO/
    ├── index.html          # version estatica del reproductor (la usa Docker)
    ├── index.php           # version PHP original (referencia, no se sirve en Docker)
    ├── generarPlaylist.php # script de referencia para regenerar playlist.json
    ├── playlist.js
    ├── playlist.json
    ├── Reproductor2.html   # obsoleto (rutas antiguas)
    └── Videos/             # videos .mp4 (ignorados por Git, montados como volumen)
```

## Ejecucion local en Docker Desktop

Requisitos: Docker Desktop encendido.

```bash
docker compose up -d --build
```

- Portal: <http://localhost:8080/>
- Reproductor: <http://localhost:8080/reproductor/>
- Healthcheck: <http://localhost:8080/healthz>

Comandos utiles:

```bash
docker compose ps
docker compose logs -f web
docker compose up -d --build   # reconstruir tras cambios
docker compose down            # detener y eliminar el contenedor
```

### Variables de entorno

Copiar `.env.example` a `.env` solo si necesitas cambiar valores:

| Variable | Default | Uso |
|---|---|---|
| `APP_PORT` | `8080` | Puerto publicado en el host. |
| `VIDEOS_PATH` | `./REPRODUCTORDEVIDEO/Videos` | Carpeta del host con los `.mp4`. |

## Actualizar contenido

1. Editar los JSON en `data/` (o reemplazar el build en `index.html` + `assets/`).
2. `docker compose up -d --build`
3. Hacer commit y push; en Dokploy redeploy.

Para el reproductor, si cambian los videos: agregar/quitar archivos en `Videos/` y actualizar `playlist.json` (o ejecutar `php REPRODUCTORDEVIDEO/generarPlaylist.php` desde esa carpeta si tienes PHP).

## Publicar en GitHub

El repositorio local ya esta inicializado con la rama `main` y el commit inicial. Para subirlo:

```bash
# Crear primero el repositorio vacio en GitHub (sin README ni .gitignore)
git remote add origin https://github.com/<usuario>/<repositorio>.git
git push -u origin main
```

Si usas SSH, reemplaza la URL por `git@github.com:<usuario>/<repositorio>.git`.

## Desplegar en Dokploy

1. En GitHub, crear el repositorio y subir la rama `main`.
2. En Dokploy: **Create Service → Compose**.
3. Conectar el proveedor GitHub y seleccionar el repositorio y la rama `main`.
4. Ruta del compose: `./docker-compose.yml`.
5. Variables de entorno (pestana Environment):
   ```env
   APP_PORT=8080
   VIDEOS_PATH=/opt/portal-institucional/videos
   ```
   `APP_PORT` debe ser un puerto libre en el servidor (o el que uses para pruebas directas). El acceso publico se hace por el dominio de Dokploy.
6. En **Domains**: agregar el dominio, servicio `web`, puerto de contenedor `80`, y activar HTTPS (Let's Encrypt).
7. **Deploy**.

### Subir los videos al servidor

El repositorio no incluye los `.mp4`. Crear la carpeta en el servidor y copiarlos una sola vez:

```bash
sudo mkdir -p /opt/portal-institucional/videos
sudo scp REPRODUCTORDEVIDEO/Videos/*.mp4 usuario@tu-servidor:/opt/portal-institucional/videos/
```

El compose los monta en solo lectura en `/reproductor/Videos`. Si en el futuro cambian los videos, copiarlos a esa carpeta y actualizar `playlist.json` en el repo (redeploy).

> Alternativa sin tocar el servidor: cambiar `VIDEOS_PATH` por una ruta relativa dentro del proyecto, pero las rutas absolutas como `/opt/portal-institucional/videos` sobreviven a los redeploys.

## Seguridad

- No agregar contrasenas, tokens ni claves a `data/*.json`: todo lo que este ahi es publico.
- El contenedor no ejecuta PHP ni Node; solo sirve archivos estaticos.
- `.env` esta ignorado por Git; usar `.env.example` como plantilla.
- Si mas adelante se necesita edicion desde el panel admin, se debe implementar un backend real con autenticacion y almacenamiento persistente.

## Notas

- El modo desarrollo con Vite/Express (`server.cjs`) no es funcional en este snapshot porque no se incluye el codigo fuente ni `node_modules`. Para cambios de interfaz hay que compilar el proyecto original y reemplazar `index.html` + `assets/`.
- `Reproductor2.html` referencia archivos inexistentes (`VIDEOS/PieDiabetico-Alimentacion.mp4`); usar `/reproductor/`.
