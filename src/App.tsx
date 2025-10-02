import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

const ALLOWED_COLORS = ["blue", "red", "white", "yellow", "green"];

function App() {
  const [color1, setColor1] = useState<string>("blue");
  const [color2, setColor2] = useState<string>("red");
  const [colorIdx, setColorIdx] = useState<number>(0); // 0 -> color1, 1 -> color2
  const [bgColor, setBgColor] = useState<string>("blue");
  const [duration, setDuration] = useState<number>(4000);
  const [paused, setPaused] = useState<boolean>(false);
  const [fullscreen, setFullScreen] = useState<boolean>(!!document.fullscreenElement);
  const intervalRef = useRef<number | null>(null);

  const clamp = useCallback((value: number, min: number, max: number) => {
    return Math.min(max, Math.max(min, value));
  }, []);

  const tick = useCallback(() => {
    // toggle between color1 and color2
    setColorIdx((prev) => (prev === 0 ? 1 : 0));
  }, []);

  // keep bgColor derived from current index and selected colors
  useEffect(() => {
    setBgColor(colorIdx === 0 ? color1 : color2);
  }, [colorIdx, color1, color2]);

  // number & color change
  useEffect(() => {
    if (paused) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(tick, duration);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [duration, paused, tick]);

  // keep fullscreen state in sync with actual browser state (Esc etc.)
  useEffect(() => {
    const handleFsChange = () => setFullScreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  const handleExit = useCallback(() => {
    // Exit fullscreen if in it, else try to close tab
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      window.close(); // works only if user opened via window.open
    }
  }, []);

  return (
    <div
      className="app-container"
      style={{
        backgroundColor: bgColor,
      }}
    >
      {/* X button */}
      <button className="close-btn" onClick={handleExit}>
        X
      </button>

      <div className="controls">
        <button onClick={toggleFullscreen}>
          {fullscreen ? "Exit Fullscreen" : "Go Fullscreen"}
        </button>
        <button onClick={() => setPaused((p) => !p)}>
          {paused ? "Play" : "Pause"}
        </button>

        <div className="input-row">
          <label>Color 1:</label>
          <select value={color1} onChange={(e) => setColor1(e.target.value)}>
            {ALLOWED_COLORS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="input-row">
          <label>Color 2:</label>
          <select value={color2} onChange={(e) => setColor2(e.target.value)}>
            {ALLOWED_COLORS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="input-row">
          <label>Duration (ms):</label>
          <input
            type="number"
            value={duration}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              const safe = clamp(Number.isFinite(parsed) ? parsed : 1000, 250, 60000);
              setDuration(safe);
            }}
          />
        </div>

      </div>
    </div>
  );
}

export default App;
