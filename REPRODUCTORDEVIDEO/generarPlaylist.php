<?php
$folder = 'Videos/';
$files = array_diff(scandir($folder), array('.', '..'));

$playlist = [];

// Filtrar y ordenar alfabéticamente los .mp4
foreach ($files as $file) {
    if (is_file($folder . $file) && pathinfo($file, PATHINFO_EXTENSION) === 'mp4') {
        $playlist[] = $folder . $file;
    }
}

// Guardar el JSON
file_put_contents('playlist.json', json_encode($playlist, JSON_PRETTY_PRINT));
