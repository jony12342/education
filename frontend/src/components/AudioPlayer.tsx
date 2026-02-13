import { useState, useRef, useEffect } from 'react';
import { Card, Slider, Button, Space, Tooltip, Progress } from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  SoundOutlined,
  UndoOutlined,
  RedoOutlined,
} from '@ant-design/icons';

interface AudioPlayerProps {
  src: string;
  title?: string;
  author?: string;
  cover?: string;
  autoplay?: boolean;
  onProgress?: (currentTime: number, duration: number) => void;
  onComplete?: () => void;
}

const AudioPlayer = ({
  src,
  title = '音频标题',
  author = '未知作者',
  cover,
  autoplay = false,
  onProgress,
  onComplete,
}: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(autoplay);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      onProgress?.(audio.currentTime, audio.duration);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      setPlaying(false);
      onComplete?.();
    };

    const handlePlay = () => setPlaying(true);
    const handlePause = () => setPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [onProgress, onComplete]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
    } else {
      audio.play().catch((err) => {
        console.error('Play error:', err);
      });
    }
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = value;
    setCurrentTime(value);
  };

  const handleVolumeChange = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = value;
    setVolume(value);
  };

  const handlePlaybackRateChange = (rate: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.playbackRate = rate;
    setPlaybackRate(rate);
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = Math.min(Math.max(0, audio.currentTime + seconds), duration);
  };

  const formatTime = (seconds: number): string => {
    if (!isFinite(seconds)) return '0:00';

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <Card
      style={{
        width: '100%',
        maxWidth: '600px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
      bodyStyle={{
        padding: '20px',
      }}
    >
      {/* Cover Art */}
      <div style={{ display: 'flex', marginBottom: '20px' }}>
        <div
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '8px',
            overflow: 'hidden',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          }}
        >
          {cover ? (
            <img
              src={cover}
              alt="封面"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SoundOutlined style={{ fontSize: '48px', color: '#fff' }} />
            </div>
          )}
        </div>

        {/* Track Info */}
        <div style={{ flex: 1, marginLeft: '20px', color: '#fff' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px' }}>
            {title}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>
            {author}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ marginBottom: '16px' }}>
        <Progress
          percent={Math.round(progress)}
          strokeColor={{
            '0%': '#fff',
            '100%': '#fff',
          }}
          trailColor="rgba(255,255,255,0.3)"
          strokeWidth={6}
          showInfo={false}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', color: '#fff' }}>
          <span style={{ fontSize: '14px' }}>{formatTime(currentTime)}</span>
          <span style={{ fontSize: '14px' }}>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Seek Slider */}
      <div style={{ marginBottom: '16px' }}>
        <Slider
          min={0}
          max={duration}
          value={currentTime}
          onChange={handleSeek}
          tooltip={{
            formatter: (value) => formatTime(value || 0),
          }}
          trackStyle={{
            backgroundColor: 'rgba(255,255,255,0.3)',
          }}
          handleStyle={{
            backgroundColor: '#fff',
            boxShadow: '0 0 4px rgba(0,0,0,0.2)',
          }}
        />
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
        {/* Play/Pause */}
        <Tooltip title={playing ? '暂停' : '播放'}>
          <Button
            type="primary"
            shape="circle"
            size="large"
            icon={playing ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
            style={{
              width: '56px',
              height: '56px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderColor: '#fff',
            }}
            onClick={togglePlay}
          />
        </Tooltip>

        {/* Skip Backward */}
        <Tooltip title="-15秒">
          <Button
            type="text"
            icon={<StepBackwardOutlined />}
            style={{ color: '#fff', fontSize: '20px' }}
            onClick={() => skip(-15)}
          />
        </Tooltip>

        {/* Playback Speed */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Tooltip title="减速">
            <Button
              type="text"
              icon={<UndoOutlined />}
              disabled={playbackRate <= 0.5}
              style={{ color: '#fff' }}
              onClick={() => handlePlaybackRateChange(Math.max(0.5, playbackRate - 0.25))}
            />
          </Tooltip>
          <span style={{ color: '#fff', fontSize: '12px', minWidth: '40px', textAlign: 'center' }}>
            {playbackRate}x
          </span>
          <Tooltip title="加速">
            <Button
              type="text"
              icon={<RedoOutlined />}
              disabled={playbackRate >= 2}
              style={{ color: '#fff' }}
              onClick={() => handlePlaybackRateChange(Math.min(2, playbackRate + 0.25))}
            />
          </Tooltip>
        </div>

        {/* Skip Forward */}
        <Tooltip title="+15秒">
          <Button
            type="text"
            icon={<StepForwardOutlined />}
            style={{ color: '#fff', fontSize: '20px' }}
            onClick={() => skip(15)}
          />
        </Tooltip>

        {/* Volume */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '16px' }}>
          <SoundOutlined style={{ color: '#fff' }} />
          <Slider
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={handleVolumeChange}
            style={{ width: '100px' }}
            trackStyle={{
              backgroundColor: 'rgba(255,255,255,0.3)',
            }}
            handleStyle={{
              backgroundColor: '#fff',
            }}
          />
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={src}
        autoPlay={autoplay}
        style={{ display: 'none' }}
      />
    </Card>
  );
};

export default AudioPlayer;
