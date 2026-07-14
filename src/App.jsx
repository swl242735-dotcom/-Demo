import { useEffect, useMemo, useState } from 'react';
import Hyperspeed from './Hyperspeed.jsx';
import JourneyHUD from './JourneyHUD.jsx';
import ScenicBackdrop from './ScenicBackdrop.jsx';

const DEMO_DURATION_SECONDS = 30;
const ASSET_BASE_URL = import.meta.env.BASE_URL;
const createEventSchedule = () => ({
  signal: 8 + Math.random() * 5,
  convoy: 28 + Math.random() * 8,
  rescue: 58 + Math.random() * 10,
  arrival: 94
});

export default function App() {
  const [distance, setDistance] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [eventSchedule, setEventSchedule] = useState(createEventSchedule);
  const journeyComplete = distance >= 100;

  useEffect(() => {
    if (isPaused || isScrubbing || journeyComplete) return undefined;

    let frameId = 0;
    let last = performance.now();

    const tick = now => {
      const delta = Math.min((now - last) / 1000, 0.08);
      last = now;
      setDistance(value => Math.min(100, value + delta * (100 / DEMO_DURATION_SECONDS)));
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPaused, isScrubbing, journeyComplete]);

  useEffect(() => {
    if (journeyComplete && !isScrubbing) setMemoryOpen(true);
  }, [journeyComplete, isScrubbing]);

  const resetJourney = () => {
    setDistance(0);
    setMemoryOpen(false);
    setIsPaused(false);
    setIsScrubbing(false);
    setEventSchedule(createEventSchedule());
  };

  const seekJourney = value => {
    const nextDistance = Math.min(100, Math.max(0, value));
    setDistance(nextDistance);
    if (nextDistance < 100) setMemoryOpen(false);
  };

  const effectOptions = useMemo(
    () => ({
      onSpeedUp: () => {},
      onSlowDown: () => {},
      distortion: 'straightDistortion',
      length: 400,
      roadWidth: 10,
      islandWidth: 2,
      lanesPerRoad: 4,
      fov: 90,
      fovSpeedUp: 150,
      speedUp: 2,
      carLightsFade: 0.4,
      totalSideLightSticks: 20,
      lightPairsPerRoadWay: 10,
      shoulderLinesWidthPercentage: 0.05,
      brokenLinesWidthPercentage: 0.1,
      brokenLinesLengthPercentage: 0.5,
      lightStickWidth: [0.12, 0.5],
      lightStickHeight: [1.3, 1.7],
      movingAwaySpeed: [60, 80],
      movingCloserSpeed: [-120, -160],
      carLightsLength: [400 * 0.035, 400 * 0.095],
      carLightsRadius: [0.025, 0.07],
      carWidthPercentage: [0.18, 0.32],
      carShiftX: [-0.55, 0.55],
      carFloorSeparation: [0, 2.2],
      roadOpacity: 0.04,
      islandOpacity: 0.02,
      fsdVisualMode: true,
      lightFieldScale: 0.32,
      assetBaseUrl: ASSET_BASE_URL,
      colors: {
        roadColor: 0x080808,
        islandColor: 0x0a0a0a,
        background: 0x000000,
        shoulderLines: 0xffffff,
        brokenLines: 0xffffff,
        leftCars: [0x78d9ff, 0xa8efff, 0xd8f8ff],
        rightCars: [0x39c6cf, 0x6fc9ff, 0x8f9ee8],
        sticks: 0x65dff2
      }
    }),
    []
  );

  return (
    <main className="stage">
      <ScenicBackdrop />
      <Hyperspeed
        effectOptions={effectOptions}
        modelUrl={`${ASSET_BASE_URL}car.glb`}
        journeyDistance={distance}
        eventSchedule={eventSchedule}
        isPaused={isPaused || isScrubbing || journeyComplete}
      />
      <JourneyHUD
        distance={distance}
        isPaused={isPaused}
        memoryOpen={memoryOpen}
        eventSchedule={eventSchedule}
        journeyComplete={journeyComplete}
        onTogglePause={() => setIsPaused(value => !value)}
        onSeek={seekJourney}
        onScrubStart={() => setIsScrubbing(true)}
        onScrubEnd={() => setIsScrubbing(false)}
        onCloseMemory={() => setMemoryOpen(false)}
        onOpenMemory={() => setMemoryOpen(true)}
        onReset={resetJourney}
      />
    </main>
  );
}
