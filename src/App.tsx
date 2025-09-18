import { useState, useEffect, useRef } from "react";
import "./App.css";

const COLORS = ["blue", "red", "black", "green", "grey"];

const getRandomNumber = () => Math.floor(Math.random() * 10);
const getRandomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

function App() {
  const [number, setNumber] = useState<number>(getRandomNumber());
  const [bgColor, setBgColor] = useState<string>(getRandomColor());
  const [duration, setDuration] = useState<number>(4000);
  const [fontSize, setFontSize] = useState<number>(80);
  const [fontFamily, SetFontFamily] = useState<string>("sans-serif");
  const [paused, SetPaused] = useState<boolean>(false);
  const [fullscreen, setFullScreen] = useState<boolean>(false);
  const intervalRef = useRef<number | null>(null);

  // number & color change
  useEffect(() => {
    if (!paused) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      intervalRef.current = window.setInterval(() => {
        setNumber(getRandomNumber());
        setBgColor(getRandomColor());
      }, duration);
    } else {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [duration, paused]);

  const toggleFullscreen = () => {
    if (!fullscreen) {
      document.documentElement.requestFullscreen?.();
      setFullScreen(true);
    } else {
      document.exitFullscreen?.();
      setFullScreen(false);
    }
  };

  const handleExit = () => {
    // Exit fullscreen if in it, else try to close tab
    if (fullscreen) {
      document.exitFullscreen?.();
      setFullScreen(false);
    } else {
      window.close(); // works only if user opened via window.open
    }
  };

  return (
    <div
      className="app-container"
      style={{
        backgroundColor: bgColor,
        fontFamily: fontFamily,
      }}
    >
      {/* X button */}
      <button className="close-btn" onClick={handleExit}>
        X
      </button>

      <div className="number-center">
        <h1 style={{ fontSize: `${fontSize}px` }}>{number}</h1>
      </div>

      <div className="controls">
        <button onClick={toggleFullscreen}>
          {fullscreen ? "Exit Fullscreen" : "Go Fullscreen"}
        </button>
        <button onClick={() => SetPaused((p) => !p)}>
          {paused ? "Play" : "Pause"}
        </button>

        <div className="input-row">
          <label>Duration (ms):</label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value) || 1000)}
          />
        </div>

        <div className="input-row">
          <label>Font size:</label>
          <input
            type="number"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value) || 40)}
          />
        </div>

        <div className="input-row">
          <label>Font family:</label>
          <input
            type="text"
            value={fontFamily}
            onChange={(e) => SetFontFamily(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
