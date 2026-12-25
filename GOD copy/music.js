(() => {
  const spotifyUrl = "https://open.spotify.com/track/7oZMxikk5ISnp4pDjwtvQ7";
  const music = document.createElement("aside");
  music.className = "site-music";
  music.setAttribute("aria-label", "Background music");
  music.innerHTML = `
    <h2>Relaxed Scene — James Clarke</h2>
    <div id="spotifyPlayer"></div>
    <p class="site-music-status" id="musicStatus" role="status" aria-live="polite">
      Autoplay will be attempted. If it doesn't start, press Play in Spotify.
    </p>
    <a id="spotifyFallback" href="${spotifyUrl}" target="_blank" rel="noopener noreferrer" hidden>
      Open track on Spotify
    </a>`;
  document.body.append(music);

  const player = document.getElementById("spotifyPlayer");
  const status = document.getElementById("musicStatus");
  const fallback = document.getElementById("spotifyFallback");

  window.onSpotifyIframeApiReady = IFrameAPI => {
    IFrameAPI.createController(
      player,
      { uri: "spotify:track:7oZMxikk5ISnp4pDjwtvQ7", width: "100%", height: 80 },
      controller => {
        controller.addListener("playback_started", () => {
          status.textContent = "Now playing. Playback may restart when you move to another page.";
        });
        controller.addListener("playback_update", event => {
          if (event.data.isPaused) status.textContent = "Paused. Press Play in Spotify to resume.";
        });
        controller.play();
      }
    );
  };

  const api = document.createElement("script");
  api.src = "https://open.spotify.com/embed/iframe-api/v1";
  api.async = true;
  api.onerror = () => {
    status.textContent = "Spotify couldn't load. Check your connection or open the track directly.";
    fallback.hidden = false;
  };
  document.head.append(api);
})();
