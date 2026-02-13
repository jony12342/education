import { useState, useRef, useEffect } from 'react';
import { Modal, message, Slider, Button, Space, Tooltip } from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  VolumeUpOutlined,
  VolumeUpOutlined,
  SettingOutlined,
} from '@ant-design/icons';

interface VideoPlayerProps {
  src: string;
  title?: string;
  poster?: string;
  autoplay?: boolean;
  onProgress?: (currentTime: number, duration: number) => void;
  onComplete?: () => void;
}

const VideoPlayer = ({
  src,
  title,
  poster,
  autoplay = false,
  onProgress,
  onComplete,
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(autoplay);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      onProgress?.(video.currentTime, video.duration);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handleEnded = () => {
      setPlaying(false);
      onComplete?.();
    };

    const handlePlay = () => setPlaying(true);
    const handlePause = () => setPlaying(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, [onProgress, onComplete]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (playing) {
      video.pause();
    } else {
      video.play().catch((err) => {
        console.error('Play error:', err);
        message.error('无法播放视频');
      });
    }
  };

  const handleSeek = (value: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = value;
    setCurrentTime(value);
  };

  const handleVolumeChange = (value: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = value;
    setVolume(value);
  };

  const handlePlaybackRateChange = (rate: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.playbackRate = rate;
    setPlaybackRate(rate);
    message.success(`播放速度: ${rate}x`);
  };

  const skip = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.min(Math.max(0, video.currentTime + seconds), duration);
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!fullscreen) {
      if (container.requestFullscreen) {
        container.requestFullscreen();
      } else if ((container as any).webkitRequestFullscreen) {
        (container as any).webkitRequestFullscreen();
      } else if ((container as any).mozRequestFullScreen) {
        (container as any).mozRequestFullScreen();
      } else if ((container as any).msRequestFullscreen) {
        (container as any).msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      } else if ((document as any).mozCancelFullScreen) {
        (document as any).mozCancelFullScreen();
      } else if ((document as any).msExitFullscreen) {
        (document as any).msExitFullscreen();
      }
    }
    setFullscreen(!fullscreen);
  };

  const formatTime = (seconds: number): string => {
    if (!isFinite(seconds)) return '0:00';

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoplay}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
        onClick={togglePlay}
      >
        您的浏览器不支持HTML5视频播放。
      </video>

      {/* Overlay Controls */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
          padding: '12px 16px',
          opacity: showControls ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        {/* Progress Bar */}
        <div
          style={{
            marginBottom: '12px',
            cursor: 'pointer',
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const newTime = (clickX / rect.width) * duration;
            handleSeek(newTime);
          }}
        >
          <Slider
            min={0}
            max={100}
            value={progress}
            tooltip={{
              formatter: (value) => {
                const time = (value / 100) * duration;
                return formatTime(time);
              },
            }}
            trackStyle={{
              backgroundColor: 'rgba(255,255,255,0.3)',
            }}
            railStyle={{
              backgroundColor: 'rgba(255,255,255,0.2)',
            }}
            handleStyle={{
              backgroundColor: '#fff',
              boxShadow: '0 0 4px rgba(0,0,0,0.3)',
            }}
            onChange={(value) => {
              const newTime = (value / 100) * duration;
              handleSeek(newTime);
            }}
            style={{ width: '100%' }}
          />
        </div>

        {/* Control Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Play/Pause */}
          <Tooltip title={playing ? '暂停' : '播放'}>
            <Button
              type="text"
              icon={playing ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              style={{ color: '#fff', fontSize: '20px' }}
              onClick={togglePlay}
            />
          </Tooltip>

          {/* Skip Backward */}
          <Tooltip title="-10秒">
            <Button
              type="text"
              icon={<StepBackwardOutlined />}
              style={{ color: '#fff', fontSize: '16px' }}
              onClick={() => skip(-10)}
            />
          </Tooltip>

          {/* Skip Forward */}
          <Tooltip title="+10秒">
            <Button
              type="text"
              icon={<StepForwardOutlined />}
              style={{ color: '#fff', fontSize: '16px' }}
              onClick={() => skip(10)}
            />
          </Tooltip>

          {/* Time Display */}
          <div style={{ color: '#fff', fontSize: '14px', minWidth: '100px', textAlign: 'center' }}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>

          {/* Volume */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
            <VolumeUpOutlined style={{ color: '#fff' }} />
            <Slider
              min={0}
              max={1}
              step={0.1}
              value={volume}
              onChange={handleVolumeChange}
              style={{ width: '80px' }}
              railStyle={{
                backgroundColor: 'rgba(255,255,255,0.3)',
              }}
              trackStyle={{
                backgroundColor: volume > 0.5 ? '#52c41a' : '#1890ff',
              }}
              handleStyle={{
                backgroundColor: '#fff',
                opacity: volume > 0 ? 1 : 0.3,
              }}
            />
          </div>

          {/* Playback Speed */}
          <Tooltip title="播放速度">
            <Button
              type="text"
              style={{ color: '#fff', fontSize: '14px', minWidth: '50px' }}
              onClick={() => {
                const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
                const currentIndex = rates.indexOf(playbackRate);
                const nextIndex = (currentIndex + 1) % rates.length;
                handlePlaybackRateChange(rates[nextIndex]);
              }}
            >
              {playbackRate}x
            </Button>
          </Tooltip>

          {/* Fullscreen */}
          <Tooltip title={fullscreen ? '退出全屏' : '全屏'}>
            <Button
              type="text"
              icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
              style={{ color: '#fff', fontSize: '18px' }}
              onClick={toggleFullscreen}
            />
          </Tooltip>
        </div>

        {/* Title */}
        {title && (
          <div style={{
            position: 'absolute',
            top: '12px',
            left: '16px',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 'bold',
            textShadow: '0 1px 3px rgba(0,0,0,0.8)',
            background: 'rgba(0,0,0,0.6)',
            padding: '6px 12px',
            borderRadius: '4px',
          }}>
            {title}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoPlayer;
