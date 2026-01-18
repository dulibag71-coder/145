let audioContext, audioBuffer, audioSource;
let currentLoadedUrl = null;

async function initAudio() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    console.log('Audio Context Initialized');
}

async function loadAudio(url) {
    if (currentLoadedUrl === url) return audioBuffer;
    
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        currentLoadedUrl = url;
        console.log('Audio loaded:', url);
        return audioBuffer;
    } catch (e) {
        console.error('Audio load error:', e);
        return null;
    }
}

async function startConcertSync(startTime, songUrl) {
    if (!songUrl) return;
    
    const buffer = await loadAudio(songUrl);
    if (!buffer) return;
    
    if (audioSource) {
        try { audioSource.stop(); } catch(e) {}
    }

    const now = Date.now();
    const offsetMs = now - startTime;
    const offsetSec = offsetMs / 1000;

    if (offsetSec >= buffer.duration) {
        console.log('Concert already finished');
        return;
    }

    audioSource = audioContext.createBufferSource();
    audioSource.buffer = buffer;
    audioSource.connect(audioContext.destination);
    
    const startAt = Math.max(0, offsetSec);
    audioSource.start(0, startAt);
    console.log(`Concert sync started at ${startAt}s with ${songUrl}`);
}
