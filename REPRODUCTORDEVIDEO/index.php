<?php include 'generarPlaylist.php'; ?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <title>Video</title>
    <style>
        .video-container {
            display: flex;
            justify-content: center;
            align-items: start;
            height: 100vh;
        }
        video {
            max-width: 90%;
        }
    </style>
</head>
<body>
    <div class="video-container">
        <video autoplay muted controls  id="videoPlayer">
            <source src="" type="video/mp4" id="mp4">
        </video>
    </div>
    <script src="playlist.js"></script>
</body>
</html>
