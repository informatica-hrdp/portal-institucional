FROM nginx:stable-alpine

LABEL org.opencontainers.image.title="Portal Institucional" \
      org.opencontainers.image.description="Portal institucional estatico (SPA React) y reproductor de video"

# Configuracion propia de nginx
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

# Sitio principal (SPA ya compilada)
COPY index.html /usr/share/nginx/html/index.html
COPY assets/ /usr/share/nginx/html/assets/
COPY data/ /usr/share/nginx/html/data/

# Reproductor de video estatico (sin PHP)
# Los videos NO se copian en la imagen: se montan como volumen en runtime.
COPY REPRODUCTORDEVIDEO/index.html REPRODUCTORDEVIDEO/playlist.js REPRODUCTORDEVIDEO/playlist.json /usr/share/nginx/html/reproductor/
RUN mkdir -p /usr/share/nginx/html/reproductor/Videos

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
