const seedTracks = [
  { title: "Demo Track 1", artist: "Local Folder", src: "music/song1.mp3" },
  { title: "Demo Track 2", artist: "Local Folder", src: "music/song2.mp3" },
  { title: "Demo Track 3", artist: "Local Folder", src: "music/song3.mp3" }
];

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const loopBtn = document.getElementById("loopBtn");
const progress = document.getElementById("progress");
const volume = document.getElementById("volume");
const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const statusText = document.getElementById("statusText");
const playlistEl = document.getElementById("playlist");
const fileInput = document.getElementById("fileInput");
const coverVisual = document.getElementById("coverVisual");

const tracks = [...seedTracks];
let currentIndex = -1;
let isPlaying = false;
let isShuffle = false;
let isLoop = false;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) {
    return "00:00";
  }
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${secs}`;
}

function setStatus(text) {
  statusText.textContent = text;
}

function parseTrackName(fileName) {
  const name = fileName.replace(/\.[^/.]+$/, "");
  if (name.includes(" - ")) {
    const [artist, title] = name.split(" - ");
    return { artist: artist.trim() || "Unknown Artist", title: title.trim() || name };
  }
  return { artist: "Unknown Artist", title: name };
}

function renderPlaylist() {
  playlistEl.innerHTML = "";

  if (tracks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "song-item empty";
    empty.textContent = "No tracks yet";
    playlistEl.appendChild(empty);
    return;
  }

  tracks.forEach((track, index) => {
    const item = document.createElement("li");
    item.className = "song-item";
    if (index === currentIndex) {
      item.classList.add("active");
    }
    item.innerHTML = `<strong>${track.title}</strong><small>${track.artist}</small>`;
    item.addEventListener("click", () => {
      loadTrack(index);
      playCurrent();
    });
    playlistEl.appendChild(item);
  });
}

function loadTrack(index) {
  if (index < 0 || index >= tracks.length) {
    return;
  }
  currentIndex = index;
  const track = tracks[index];
  audio.src = track.src;
  songTitle.textContent = track.title;
  songArtist.textContent = track.artist;
  progress.value = 0;
  currentTimeEl.textContent = "00:00";
  durationEl.textContent = "00:00";
  setStatus("Loaded");
  renderPlaylist();
}

async function playCurrent() {
  if (currentIndex < 0) {
    setStatus("Choose a track");
    return;
  }
  try {
    await audio.play();
    isPlaying = true;
    playBtn.textContent = "Pause";
    coverVisual.classList.add("playing");
    setStatus("Playing");
  } catch (error) {
    isPlaying = false;
    playBtn.textContent = "Play";
    coverVisual.classList.remove("playing");
    setStatus("Cannot play this file");
  }
}

function pauseCurrent() {
  audio.pause();
  isPlaying = false;
  playBtn.textContent = "Play";
  coverVisual.classList.remove("playing");
  setStatus("Paused");
}

function pickNextIndex() {
  if (tracks.length === 0) {
    return -1;
  }
  if (isShuffle && tracks.length > 1) {
    let next = currentIndex;
    while (next === currentIndex) {
      next = Math.floor(Math.random() * tracks.length);
    }
    return next;
  }
  return (currentIndex + 1) % tracks.length;
}

function pickPrevIndex() {
  if (tracks.length === 0) {
    return -1;
  }
  return (currentIndex - 1 + tracks.length) % tracks.length;
}

function nextTrack() {
  const next = pickNextIndex();
  if (next === -1) {
    return;
  }
  loadTrack(next);
  playCurrent();
}

function prevTrack() {
  const prev = pickPrevIndex();
  if (prev === -1) {
    return;
  }
  loadTrack(prev);
  playCurrent();
}

function togglePlay() {
  if (isPlaying) {
    pauseCurrent();
  } else {
    playCurrent();
  }
}

function toggleShuffle() {
  isShuffle = !isShuffle;
  shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
  shuffleBtn.textContent = isShuffle ? "Shuffle On" : "Shuffle Off";
}

function toggleLoop() {
  isLoop = !isLoop;
  audio.loop = isLoop;
  loopBtn.setAttribute("aria-pressed", String(isLoop));
  loopBtn.textContent = isLoop ? "Loop On" : "Loop Off";
}

function handleUpload(event) {
  const files = Array.from(event.target.files || []);
  if (files.length === 0) {
    return;
  }
  files.forEach((file) => {
    const meta = parseTrackName(file.name);
    tracks.push({
      title: meta.title,
      artist: meta.artist,
      src: URL.createObjectURL(file)
    });
  });

  const startIndex = tracks.length - files.length;
  renderPlaylist();
  loadTrack(startIndex);
  playCurrent();
  fileInput.value = "";
  setStatus(`Added ${files.length} track(s)`);
}

playBtn.addEventListener("click", togglePlay);
prevBtn.addEventListener("click", prevTrack);
nextBtn.addEventListener("click", nextTrack);
shuffleBtn.addEventListener("click", toggleShuffle);
loopBtn.addEventListener("click", toggleLoop);
fileInput.addEventListener("change", handleUpload);

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) {
    return;
  }
  progress.value = (audio.currentTime / audio.duration) * 100;
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("ended", () => {
  if (!isLoop) {
    nextTrack();
  }
});

audio.addEventListener("error", () => {
  setStatus("Track file not found");
  pauseCurrent();
});

progress.addEventListener("input", () => {
  if (!audio.duration) {
    return;
  }
  const nextTime = (Number(progress.value) / 100) * audio.duration;
  audio.currentTime = nextTime;
});

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
});

document.addEventListener("keydown", (event) => {
  if (event.code !== "Space") {
    return;
  }
  if (event.target instanceof HTMLElement && event.target.matches("input, button")) {
    return;
  }
  event.preventDefault();
  togglePlay();
});

audio.volume = Number(volume.value);
renderPlaylist();
if (tracks.length > 0) {
  loadTrack(0);
}
