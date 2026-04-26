const songs = [
    {
        title: "Neon Dreams",
        artist: "Synthwave Architect",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        color: "rgba(139, 92, 246, 0.2)"
    },
    {
        title: "Midnight Drive",
        artist: "Retrowave Collective",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        cover: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        color: "rgba(236, 72, 153, 0.2)"
    },
    {
        title: "Ocean Breeze",
        artist: "Chillhop Beats",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        color: "rgba(56, 189, 248, 0.2)"
    },
    {
        title: "Urban Groove",
        artist: "Lofi Study",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        cover: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        color: "rgba(250, 204, 21, 0.2)"
    },
    {
        title: "Cosmic Journey",
        artist: "Ambient Space",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        cover: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        color: "rgba(168, 85, 247, 0.2)"
    }
];

// DOM Elements
const audio = document.getElementById('audio');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const repeatBtn = document.getElementById('repeat-btn');
const muteBtn = document.getElementById('mute-btn');
const volumeIcon = document.getElementById('volume-icon');

const title = document.getElementById('title');
const artist = document.getElementById('artist');
const cover = document.getElementById('cover');

const progressBar = document.getElementById('progress-bar');
const progressFilled = document.getElementById('progress-filled');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');

const volumeSlider = document.getElementById('volume-slider');
const volumeFilled = document.getElementById('volume-filled');

const playlistToggle = document.getElementById('playlist-toggle');
const closePlaylist = document.getElementById('close-playlist');
const playerContainer = document.querySelector('.player-container');
const playlistList = document.getElementById('playlist-list');
const mainPlayer = document.querySelector('.main-player');
const ambientBg = document.getElementById('ambient-bg');

// State
let songIndex = 0;
let isPlaying = false;
let isRepeat = false;

// Initialize
function initPlayer() {
    loadSong(songs[songIndex]);
    renderPlaylist();
    
    // Set initial volume
    audio.volume = volumeSlider.value / 100;
    updateVolumeUI(audio.volume);
}

// Load Song Details
function loadSong(song) {
    title.innerText = song.title;
    artist.innerText = song.artist;
    cover.src = song.cover;
    audio.src = song.src;
    
    // Update ambient background color
    ambientBg.style.background = `radial-gradient(circle at center, ${song.color} 0%, rgba(15, 17, 26, 1) 60%)`;

    // Highlight active playlist item
    const items = document.querySelectorAll('.playlist-item');
    items.forEach(item => item.classList.remove('active'));
    if (items[songIndex]) {
        items[songIndex].classList.add('active');
        // Scroll to active item
        items[songIndex].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// Play & Pause
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function playSong() {
    isPlaying = true;
    mainPlayer.classList.add('playing');
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    audio.play().catch(e => console.log("Audio play failed, likely requires user interaction first."));
}

function pauseSong() {
    isPlaying = false;
    mainPlayer.classList.remove('playing');
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
    audio.pause();
}

// Previous & Next
function prevSong() {
    songIndex--;
    if (songIndex < 0) {
        songIndex = songs.length - 1;
    }
    loadSong(songs[songIndex]);
    if (isPlaying) playSong();
}

function nextSong() {
    songIndex++;
    if (songIndex > songs.length - 1) {
        songIndex = 0;
    }
    loadSong(songs[songIndex]);
    if (isPlaying) playSong();
}

// Time Formatting
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' + sec : sec}`;
}

// Update Progress
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (isNaN(duration)) return;
    
    const progressPercent = (currentTime / duration) * 100;
    progressBar.value = progressPercent;
    progressFilled.style.width = `${progressPercent}%`;
    
    currentTimeEl.innerText = formatTime(currentTime);
    durationEl.innerText = formatTime(duration);
}

// Set Progress
function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.type.includes('touch') ? e.touches[0].clientX - this.getBoundingClientRect().left : e.offsetX;
    const duration = audio.duration;
    
    if (duration) {
        audio.currentTime = (clickX / width) * duration;
    }
}

function setProgressSlider() {
    const duration = audio.duration;
    if (duration) {
        audio.currentTime = (progressBar.value / 100) * duration;
    }
}

// Volume Control
function updateVolume() {
    const vol = volumeSlider.value / 100;
    audio.volume = vol;
    updateVolumeUI(vol);
}

function updateVolumeUI(vol) {
    volumeFilled.style.width = `${vol * 100}%`;
    
    if (vol === 0) {
        volumeIcon.className = 'fas fa-volume-mute';
    } else if (vol < 0.5) {
        volumeIcon.className = 'fas fa-volume-down';
    } else {
        volumeIcon.className = 'fas fa-volume-up';
    }
}

function toggleMute() {
    if (audio.volume > 0) {
        audio.volume = 0;
        volumeSlider.value = 0;
    } else {
        audio.volume = 1;
        volumeSlider.value = 100;
    }
    updateVolumeUI(audio.volume);
}

// Render Playlist
function renderPlaylist() {
    playlistList.innerHTML = '';
    songs.forEach((song, index) => {
        const li = document.createElement('li');
        li.className = `playlist-item ${index === songIndex ? 'active' : ''}`;
        li.innerHTML = `
            <img src="${song.cover}" alt="Thumb" class="item-thumb">
            <div class="item-info">
                <h4 class="item-title">${song.title}</h4>
                <p class="item-artist">${song.artist}</p>
            </div>
            <i class="fas fa-chart-bar playing-icon"></i>
        `;
        
        li.addEventListener('click', () => {
            songIndex = index;
            loadSong(songs[songIndex]);
            playSong();
            playerContainer.classList.remove('playlist-active'); // Auto close on mobile/small screens
        });
        
        playlistList.appendChild(li);
    });
}

// Event Listeners
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);

audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', () => {
    durationEl.innerText = formatTime(audio.duration);
});

// Autoplay features
audio.addEventListener('ended', () => {
    if (isRepeat) {
        audio.currentTime = 0;
        playSong();
    } else {
        nextSong();
    }
});

// Progress Bar interaction
progressBar.addEventListener('input', setProgressSlider);
progressBar.parentElement.addEventListener('click', setProgress);

// Volume interaction
volumeSlider.addEventListener('input', updateVolume);
muteBtn.addEventListener('click', toggleMute);

// Repeat Toggle
repeatBtn.addEventListener('click', () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active');
});

// Playlist Toggle
playlistToggle.addEventListener('click', () => {
    playerContainer.classList.add('playlist-active');
});

closePlaylist.addEventListener('click', () => {
    playerContainer.classList.remove('playlist-active');
});

// Initialize
initPlayer();
