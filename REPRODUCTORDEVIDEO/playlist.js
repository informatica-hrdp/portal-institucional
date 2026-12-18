let videoList = [];
let currentIndex = 0;
const videoPlayer = document.getElementById("videoPlayer");

fetch("playlist.json")
    .then(response => response.json())
    .then(list => {
        videoList = list;
        if (videoList.length > 0) {
            loadVideo(videoList[currentIndex]);
            calcularDuracionTotal(videoList);
        }
    })
    .catch(err => {
        console.error("Error al cargar playlist.json:", err);
    });

function loadVideo(src) {
    videoPlayer.src = src;
    videoPlayer.load();
    videoPlayer.play();
}

videoPlayer.onended = function () {
    currentIndex++;
    if (currentIndex < videoList.length) {
        loadVideo(videoList[currentIndex]);
    }
};

function calcularDuracionTotal(lista) {
    let totalDuracion = 0;
    let contador = 0;
    const tempVideo = document.createElement('video');
    tempVideo.muted = true;

    function cargarSiguiente() {
        if (contador >= lista.length) {
            const duracionRedondeada = Math.ceil(totalDuracion);
            agregarMetaRefresh(duracionRedondeada);
            return;
        }

        tempVideo.src = lista[contador];
        tempVideo.load();
        tempVideo.onloadedmetadata = () => {
            totalDuracion += tempVideo.duration;
            contador++;
            cargarSiguiente();
        };
    }

    cargarSiguiente();
}

function agregarMetaRefresh(duracion) {
    const meta = document.createElement("meta");
    meta.httpEquiv = "refresh";
    meta.content = duracion.toString();
    document.head.appendChild(meta);
    console.log(`Meta refresh insertado: ${duracion} segundos`);
}
