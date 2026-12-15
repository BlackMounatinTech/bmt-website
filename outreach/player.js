(() => {
  'use strict';
  const video = document.getElementById('video');
  const play = document.getElementById('play');
  const frame = document.getElementById('player');
  const hint = document.getElementById('hint');
  const error = document.getElementById('error');
  play.addEventListener('click', () => {
    video.play().catch(() => { play.hidden = false; hint.textContent = 'Tap the video’s play control'; });
  });
  video.addEventListener('play', () => { play.hidden = true; hint.textContent = '67-second overview'; });
  video.addEventListener('pause', () => { play.hidden = false; });
  video.addEventListener('ended', () => { play.hidden = false; hint.textContent = 'Reply to Michael’s email'; });
  video.addEventListener('error', () => { play.hidden = true; error.hidden = false; });
  document.getElementById('fullscreen').addEventListener('click', async () => {
    try {
      if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else if (frame.requestFullscreen) await frame.requestFullscreen();
      else if (video.requestFullscreen) await video.requestFullscreen();
      else hint.textContent = 'Use the fullscreen control on the video';
    } catch (_) { hint.textContent = 'Use the fullscreen control on the video'; }
  });
})();
