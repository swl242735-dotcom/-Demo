import { useEffect, useMemo, useRef, useState } from 'react';

const createEventLibrary = schedule => [
  {
    type: 'signal',
    km: schedule.signal,
    title: '远星信标',
    text: '极夜边缘出现一束断续信号，像有人在冰雾深处校准航线。',
    tag: 'SIGNAL'
  },
  {
    type: 'convoy',
    km: schedule.convoy,
    title: '同行车队',
    text: '两辆蓝色巡航车短暂并行，它们的尾灯把冰面照成一条安静的航道。',
    tag: 'ALLY'
  },
  {
    type: 'rescue',
    km: schedule.rescue,
    title: '抛锚车辆',
    text: '一台旧式探险车停在路肩，车身结霜，仪表仍在发送低功率求援码。',
    tag: 'ENCOUNTER'
  },
  {
    type: 'arrival',
    km: schedule.arrival,
    title: '北境基地',
    text: '远处基地的轮廓亮起，像一枚安静悬浮在夜色里的银色徽章。',
    tag: 'BASE'
  }
];

const ENVIRONMENTS = ['极夜冰原', '星尘峡谷', '蓝雾荒原', '静默环线'];
const MEMORY_VIDEO_URL = `${import.meta.env.BASE_URL}ai-driving-memory.mp4`;
function buildMemory(events, distance) {
  const highlights = events.slice(-5).map(event => event.title).join('、');
  const companion = events.some(event => event.type === 'convoy') ? '同行车队' : '远星信号';
  const rescue = events.some(event => event.type === 'rescue') ? '，并在冰路旁遇见一台抛锚的探险车' : '';

  return `这段 ${Math.round(distance)}km 的星际极地驾驶像一场缓慢展开的极夜远征。你沿着青蓝色光轨向前，穿过${highlights || '无声冰原'}，${companion}曾短暂与你并肩${rescue}。当最后一段路被极光照亮，车机把这些片段封存为一段记忆：这不是一次普通行驶，而是一条从现实道路映射到遥远冰星的个人航线。`;
}

export default function JourneyHUD({
  distance,
  isPaused,
  memoryOpen,
  eventSchedule,
  journeyComplete,
  onTogglePause,
  onSeek,
  onScrubStart,
  onScrubEnd,
  onCloseMemory,
  onOpenMemory,
  onReset
}) {
  const [videoOpen, setVideoOpen] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const videoRef = useRef(null);
  const videoFrameRef = useRef(null);

  useEffect(() => {
    if (!memoryOpen) {
      setVideoOpen(false);
      setVideoError(false);
      setVideoPlaying(false);
      setVideoTime(0);
    }
  }, [memoryOpen]);

  const eventLibrary = useMemo(() => createEventLibrary(eventSchedule), [eventSchedule]);
  const activeEvents = useMemo(() => eventLibrary.filter(event => distance >= event.km), [distance, eventLibrary]);
  const currentEvent = activeEvents[activeEvents.length - 1];
  const progress = Math.min(distance, 100);
  const environment = ENVIRONMENTS[Math.min(ENVIRONMENTS.length - 1, Math.floor(progress / 25))];
  const simulatedSpeed = Math.round(78 + Math.sin(distance * 0.24) * 3);
  const rpm = (4.7 + Math.sin(distance * 0.18) * 0.2).toFixed(1);
  const remainingMemory = Math.max(0, Math.ceil(100 - progress));
  const memory = useMemo(() => buildMemory(activeEvents, progress), [activeEvents, progress]);
  const progressEvents = eventLibrary.filter(event => event.type !== 'arrival');

  const showMemoryVideo = () => {
    setVideoError(false);
    if (!videoOpen) {
      setVideoOpen(true);
      return;
    }

    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => setVideoError(true));
  };

  const toggleVideoPlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => setVideoError(true));
    } else {
      video.pause();
    }
  };

  const seekVideo = event => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Number(event.target.value);
    setVideoTime(video.currentTime);
  };

  const toggleVideoFullscreen = () => {
    const frame = videoFrameRef.current;
    const video = videoRef.current;
    if (!frame || !video) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (frame.requestFullscreen) {
      frame.requestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  };

  const formatVideoTime = value => {
    if (!Number.isFinite(value)) return '00:00';
    const minutes = Math.floor(value / 60);
    const seconds = Math.floor(value % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const closeMemory = () => {
    const video = videoRef.current;
    if (video) video.pause();
    setVideoOpen(false);
    setVideoPlaying(false);
    onCloseMemory();
  };

  return (
    <section className="journey-ui" aria-label="星际极地驾驶状态">
      <header className="cluster-top">
        <span className="turn-indicator active">◀</span>
        <div className="time-weather">
          <span>12:00</span>
          <span>25°C</span>
        </div>
        <span className="turn-indicator muted">▶</span>
      </header>

      <section className="speed-readout" aria-label="当前速度">
        <span>{simulatedSpeed}</span>
        <small>km/h</small>
      </section>

      <section className="rpm-readout" aria-label="转速">
        <span>{rpm}</span>
        <small>
          ×1000
          <br />
          RPM
        </small>
      </section>

      <section className="nav-readout" aria-label="导航提示">
        <span className="turn-symbol">↰</span>
        <div className="nav-divider" />
        <div>
          <strong>{remainingMemory}</strong>
          <small>km</small>
          <p>{environment.toUpperCase()} ROAD</p>
        </div>
      </section>

      <div className="side-panel side-panel-left">
        <span />
      </div>

      <div className="side-panel side-panel-right">
        <span />
      </div>

      <div className="event-strip" aria-live="polite">
        <p>{currentEvent ? currentEvent.title : '航线稳定'}</p>
        <span>{currentEvent ? currentEvent.text : '星际极地映射已同步，正在记录本次驾驶记忆。'}</span>
      </div>

      <footer className="cluster-bottom">
        <div className="trip-meter">
          <span>TRIP</span>
          <strong>{Math.round(380 + progress)}</strong>
          <small>km</small>
        </div>

        <div className="fuel-meter">
          <span>▯</span>
          <small>E</small>
          <i>
            <b />
          </i>
          <small>F</small>
        </div>

        <div className="drive-center">
          <div className="journey-progress" style={{ '--progress': `${progress}%` }}>
            <div className="journey-progress-meta">
              <span>MEMORY ROUTE</span>
              <strong>{Math.round(progress)} <small>/ 100 km</small></strong>
            </div>
            <div className="journey-progress-track">
              {progressEvents.map(event => (
                <span
                  key={event.type}
                  className={`journey-event-marker${distance >= event.km ? ' completed' : ''}`}
                  style={{ '--event-position': `${event.km}%` }}
                  title={`${event.title} ${Math.round(event.km)}km`}
                />
              ))}
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={progress}
                onChange={event => onSeek(Number(event.target.value))}
                onPointerDown={onScrubStart}
                onPointerUp={onScrubEnd}
                onPointerCancel={onScrubEnd}
                onKeyDown={onScrubStart}
                onKeyUp={onScrubEnd}
                onBlur={onScrubEnd}
                aria-label="驾驶里程进度"
              />
            </div>
            {journeyComplete && !memoryOpen && (
              <button type="button" className="memory-reopen" onClick={onOpenMemory}>
                查看驾驶记忆
              </button>
            )}
          </div>
          <div className="gear-meter">
            <span>P</span>
            <span>R</span>
            <span>N</span>
            <strong>D</strong>
          </div>
        </div>

        <div className="temp-meter">
          <span>C</span>
          <i>
            <b />
          </i>
          <span>H</span>
        </div>

        <div className="odo-meter">
          <span>ODO</span>
          <strong>{String(99999 + Math.round(progress)).padStart(5, '0')}</strong>
          <small>km</small>
        </div>
      </footer>

      <div className="hud-controls">
        <button type="button" onClick={onTogglePause}>
          {isPaused ? '继续' : '暂停'}
        </button>
        <button type="button" onClick={onReset}>
          重置
        </button>
      </div>

      {memoryOpen && (
        <div className="memory-overlay" role="dialog" aria-modal="true" aria-label="驾驶记忆">
          <article className={`memory-card${videoOpen ? ' memory-card-with-video' : ''}`}>
            <button type="button" className="memory-close" onClick={closeMemory} aria-label="关闭驾驶记忆" title="关闭">
              ×
            </button>
            {videoOpen && (
              <div className="memory-video-frame" ref={videoFrameRef}>
                <video
                  ref={videoRef}
                  src={MEMORY_VIDEO_URL}
                  autoPlay
                  playsInline
                  preload="metadata"
                  muted={videoMuted}
                  onLoadedMetadata={event => setVideoDuration(event.currentTarget.duration)}
                  onTimeUpdate={event => setVideoTime(event.currentTarget.currentTime)}
                  onPlay={() => setVideoPlaying(true)}
                  onPause={() => setVideoPlaying(false)}
                  onEnded={() => setVideoPlaying(false)}
                  onError={() => setVideoError(true)}
                />
                {videoError && <p className="memory-video-error">视频暂时无法播放，请重新尝试。</p>}
                <div className="memory-video-controls">
                  <button type="button" onClick={toggleVideoPlayback}>
                    {videoPlaying ? '暂停' : '播放'}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max={videoDuration || 0}
                    step="0.05"
                    value={Math.min(videoTime, videoDuration || 0)}
                    onChange={seekVideo}
                    aria-label="视频进度"
                  />
                  <time>
                    {formatVideoTime(videoTime)} / {formatVideoTime(videoDuration)}
                  </time>
                  <button type="button" onClick={() => setVideoMuted(value => !value)}>
                    {videoMuted ? '取消静音' : '静音'}
                  </button>
                  <button type="button" onClick={toggleVideoFullscreen}>
                    全屏
                  </button>
                </div>
              </div>
            )}
            <div className="memory-copy">
              <p className="eyebrow">MEMORY UNLOCKED</p>
              <h2>第 100km 记忆</h2>
              <p>{memory}</p>
              <div className="memory-actions">
                <button type="button" className="memory-generate" onClick={showMemoryVideo}>
                  {videoOpen ? '重新播放' : '生成回顾视频'}
                </button>
                <button type="button" onClick={onReset}>
                  开始下一段
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
