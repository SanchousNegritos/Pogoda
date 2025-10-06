// Кастомный видеоплеер
class VideoPlayer {
    constructor() {
        this.video = document.getElementById('main-video');
        this.playPauseBtn = document.querySelector('.play-pause');
        this.timeline = document.querySelector('.timeline');
        this.volumeSlider = document.querySelector('.volume-slider');
        this.volumeBtn = document.querySelector('.volume-btn');
        this.fullscreenBtn = document.querySelector('.fullscreen-btn');
        this.currentTimeEl = document.querySelector('.current-time');
        this.durationEl = document.querySelector('.duration');
        this.timelineProgress = document.querySelector('.timeline-progress');
        
        this.init();
    }
    
    init() {
        // Обработчики событий
        this.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.video.addEventListener('click', () => this.togglePlay());
        this.timeline.addEventListener('input', () => this.seek());
        this.volumeSlider.addEventListener('input', () => this.changeVolume());
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        // Обновление времени
        this.video.addEventListener('timeupdate', () => this.updateTime());
        this.video.addEventListener('loadedmetadata', () => this.updateDuration());
        
        // Клавиатура
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Обновление прогресса таймлайна
        this.video.addEventListener('timeupdate', () => this.updateTimelineProgress());
    }
    
    togglePlay() {
        if (this.video.paused) {
            this.video.play();
            this.playPauseBtn.textContent = '❚❚';
        } else {
            this.video.pause();
            this.playPauseBtn.textContent = '▶';
        }
    }
    
    seek() {
        const time = (this.video.duration * this.timeline.value) / 100;
        this.video.currentTime = time;
    }
    
    changeVolume() {
        this.video.volume = this.volumeSlider.value;
        this.updateVolumeIcon();
    }
    
    toggleMute() {
        this.video.muted = !this.video.muted;
        this.volumeSlider.value = this.video.muted ? 0 : this.video.volume;
        this.updateVolumeIcon();
    }
    
    updateVolumeIcon() {
        if (this.video.muted || this.video.volume === 0) {
            this.volumeBtn.textContent = '🔇';
        } else if (this.video.volume < 0.5) {
            this.volumeBtn.textContent = '🔈';
        } else {
            this.volumeBtn.textContent = '🔊';
        }
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.video.parentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }
    
    updateTime() {
        const minutes = Math.floor(this.video.currentTime / 60);
        const seconds = Math.floor(this.video.currentTime % 60);
        this.currentTimeEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    updateDuration() {
        const minutes = Math.floor(this.video.duration / 60);
        const seconds = Math.floor(this.video.duration % 60);
        this.durationEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    updateTimelineProgress() {
        const value = (this.video.currentTime / this.video.duration) * 100;
        this.timeline.value = value;
        this.timelineProgress.style.width = value + '%';
    }
    
    handleKeyPress(e) {
        switch(e.key.toLowerCase()) {
            case ' ':
            case 'k':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'f':
                this.toggleFullscreen();
                break;
            case 'm':
                this.toggleMute();
                break;
            case 'arrowleft':
                this.video.currentTime -= 5;
                break;
            case 'arrowright':
                this.video.currentTime += 5;
                break;
            case 'arrowup':
                this.video.volume = Math.min(1, this.video.volume + 0.1);
                this.volumeSlider.value = this.video.volume;
                this.updateVolumeIcon();
                break;
            case 'arrowdown':
                this.video.volume = Math.max(0, this.video.volume - 0.1);
                this.volumeSlider.value = this.video.volume;
                this.updateVolumeIcon();
                break;
        }
    }
}

// Инициализация видеоплеера
document.addEventListener('DOMContentLoaded', () => {
    new VideoPlayer();
});