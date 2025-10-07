class VideoPlayer {
    constructor() {
        this.video = document.getElementById('weather-video');
        this.playPauseBtn = document.querySelector('.play-pause');
        this.volumeBtn = document.querySelector('.volume-btn');
        this.volumeSlider = document.querySelector('.volume-slider');
        this.progressBar = document.querySelector('.progress-bar');
        this.fullscreenBtn = document.querySelector('.fullscreen-btn');
        
        this.init();
    }
    
    init() {
        // Обработчики кнопок
        this.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        this.volumeSlider.addEventListener('input', () => this.setVolume());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        // Обработчики видео
        this.video.addEventListener('click', () => this.togglePlay());
        this.video.addEventListener('timeupdate', () => this.updateProgress());
        this.video.addEventListener('loadedmetadata', () => this.setupProgress());
        
        // Обработчики клавиатуры
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Обработчик прогресс-бара
        this.progressBar.addEventListener('click', (e) => this.seek(e));
    }
    
    togglePlay() {
        if (this.video.paused) {
            this.video.play();
            this.playPauseBtn.textContent = '⏸️';
        } else {
            this.video.pause();
            this.playPauseBtn.textContent = '▶️';
        }
    }
    
    toggleMute() {
        this.video.muted = !this.video.muted;
        this.volumeBtn.textContent = this.video.muted ? '🔇' : '🔊';
    }
    
    setVolume() {
        this.video.volume = this.volumeSlider.value / 100;
        this.volumeBtn.textContent = this.video.volume === 0 ? '🔇' : '🔊';
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.video.parentElement.requestFullscreen().catch(err => {
                console.log(`Ошибка полноэкранного режима: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    setupProgress() {
        this.progressBar.max = this.video.duration;
    }
    
    updateProgress() {
        this.progressBar.value = this.video.currentTime;
    }
    
    seek(e) {
        const rect = this.progressBar.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        this.video.currentTime = pos * this.video.duration;
    }
    
    handleKeyPress(e) {
        switch(e.key.toLowerCase()) {
            case ' ':
            case 'k':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'm':
                this.toggleMute();
                break;
            case 'f':
                this.toggleFullscreen();
                break;
            case 'arrowleft':
                this.video.currentTime -= 5;
                break;
            case 'arrowright':
                this.video.currentTime += 5;
                break;
            case 'arrowup':
                this.video.volume = Math.min(this.video.volume + 0.1, 1);
                this.volumeSlider.value = this.video.volume * 100;
                break;
            case 'arrowdown':
                this.video.volume = Math.max(this.video.volume - 0.1, 0);
                this.volumeSlider.value = this.video.volume * 100;
                break;
        }
    }
}

// Инициализация видеоплеера
document.addEventListener('DOMContentLoaded', () => {
    new VideoPlayer();
});