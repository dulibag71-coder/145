function initSocket() {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = location.host;
    window.socket = new WebSocket(`${protocol}//${host}`);

    window.socket.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        
        switch(payload.type) {
            case 'INIT':
                handleInit(payload.data);
                break;
            case 'CONCERT_STARTED':
                startConcertSync(payload.startTime, payload.songUrl);
                break;
            case 'CHEER_UPDATE':
                updateCheerUI(payload.cheerCount);
                break;
        }
    };
}

function handleInit(data) {
    console.log('Server state received:', data);
    if(data.concertState.isPlaying) {
        startConcertSync(data.concertState.startTime, data.concertState.currentSong);
    }
    updateCheerUI(data.concertState.cheerCount);
}

function updateCheerUI(count) {
    const display = document.getElementById('cheer-display');
    if(display) display.innerText = `응원: ${count}`;
    window.cheerLevel = count; // stage.js에서 참조
}
