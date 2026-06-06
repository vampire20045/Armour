import { useState, useEffect, useRef } from 'react';
import '../styles/DataLogger.css';

const RECORD_DURATION = 60;            // seconds
const SAVE_URL = 'http://localhost:8766/save-recording';

export default function DataLogger({ isRecordingRef, recordingDataRef, onSaved }) {
  const [phase, setPhase] = useState('idle'); // idle | naming | recording | saving | saved | error
  const [username, setUsername] = useState('');
  const [progress, setProgress]   = useState(0);
  const [elapsed, setElapsed]     = useState(0);
  const [pointCount, setPointCount] = useState(0);
  const [savedFile, setSavedFile] = useState('');
  const [errorMsg, setErrorMsg]   = useState('');

  const startTimeRef = useRef(null);
  const timerRef     = useRef(null);

  // ── Progress ticker ────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'recording') return;

    timerRef.current = setInterval(() => {
      const el = (Date.now() - startTimeRef.current) / 1000;
      const clamped = Math.min(el, RECORD_DURATION);
      setElapsed(clamped);
      setProgress((clamped / RECORD_DURATION) * 100);
      setPointCount(recordingDataRef.current.length);

      if (el >= RECORD_DURATION) {
        clearInterval(timerRef.current);
        finishRecording();
      }
    }, 100);

    return () => clearInterval(timerRef.current);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Actions ───────────────────────────────────────────────────────────
  const openNaming = () => { setErrorMsg(''); setPhase('naming'); };

  const cancelNaming = () => { setPhase('idle'); setUsername(''); };

  const startRecording = () => {
    const name = username.trim();
    if (!name) return;
    recordingDataRef.current = [];
    isRecordingRef.current   = true;
    startTimeRef.current     = Date.now();
    setProgress(0);
    setElapsed(0);
    setPointCount(0);
    setPhase('recording');
  };

  const finishRecording = async () => {
    isRecordingRef.current = false;
    setPhase('saving');
    const collected = [...recordingDataRef.current];

    try {
      const res = await fetch(SAVE_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ username: username.trim(), data: collected }),
      });
      const result = await res.json();
      if (result.status === 'ok') {
        setSavedFile(result.filename);
        setPhase('saved');
        if (onSaved) {
          onSaved({
            filename:  result.filename,
            username:  username.trim(),
            startTime: new Date(startTimeRef.current).toISOString(),
          });
        }
        setTimeout(() => { setPhase('idle'); setUsername(''); setSavedFile(''); }, 4000);
      } else {
        setErrorMsg(result.message || 'Server returned an error');
        setPhase('error');
      }
    } catch {
      setErrorMsg('Could not reach save server (localhost:8766). Is the server running?');
      setPhase('error');
    }
  };

  const cancelRecording = () => {
    clearInterval(timerRef.current);
    isRecordingRef.current   = false;
    recordingDataRef.current = [];
    setPhase('idle');
    setUsername('');
    setProgress(0);
    setElapsed(0);
    setPointCount(0);
  };

  const secondsLeft = Math.max(0, RECORD_DURATION - Math.round(elapsed));

  const btnLabel =
    phase === 'recording' ? 'Recording…' :
    phase === 'saving'    ? 'Saving…'    :
    phase === 'saved'     ? 'Saved ✓'    : 'Record';

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Record button (sits inline in header-actions) ── */}
      <button
        className={`record-btn${phase !== 'idle' ? ' record-btn--active' : ''}`}
        onClick={openNaming}
        disabled={phase !== 'idle'}
        title="Record a 60-second sensor session"
      >
        <span className={`record-dot${phase === 'recording' ? ' record-dot--pulse' : ''}`} />
        <span>{btnLabel}</span>
      </button>

      {/* ── Name input modal ── */}
      {phase === 'naming' && (
        <div className="dl-overlay" onClick={cancelNaming}>
          <div className="dl-modal" onClick={e => e.stopPropagation()}>
            <div className="dl-modal-icon">⏺</div>
            <h3 className="dl-modal-title">New Recording Session</h3>
            <p className="dl-modal-sub">
              Enter the participant name. Sensor data will be logged for{' '}
              <strong>60 seconds</strong> then saved to the server.
            </p>
            <input
              className="dl-name-input"
              type="text"
              placeholder="Participant name…"
              value={username}
              onChange={e => setUsername(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') startRecording();
                if (e.key === 'Escape') cancelNaming();
              }}
              autoFocus
              maxLength={50}
            />
            <div className="dl-modal-btns">
              <button className="dl-btn dl-btn--cancel" onClick={cancelNaming}>Cancel</button>
              <button
                className="dl-btn dl-btn--start"
                onClick={startRecording}
                disabled={!username.trim()}
              >
                Start Recording
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Recording / saving status box (fixed, top-right) ── */}
      {(phase === 'recording' || phase === 'saving') && (
        <div className="dl-status-box">
          <div className="dl-status-header">
            <span className={`dl-rec-dot${phase === 'recording' ? ' dl-rec-dot--live' : ''}`} />
            <span className="dl-status-label">
              {phase === 'saving' ? 'Saving recording…' : `Logging — ${username}`}
            </span>
            {phase === 'recording' && (
              <button className="dl-close-btn" onClick={cancelRecording} title="Cancel">✕</button>
            )}
          </div>

          {/* Progress bar */}
          <div className="dl-track">
            <div className="dl-fill" style={{ width: `${progress}%` }} />
          </div>

          <div className="dl-footer">
            <span className="dl-pts">{pointCount} pts</span>
            {phase === 'recording' && (
              <span className="dl-countdown">{secondsLeft}s left</span>
            )}
            {phase === 'saving' && (
              <span className="dl-saving-text">Please wait…</span>
            )}
          </div>
        </div>
      )}

      {/* ── Saved confirmation ── */}
      {phase === 'saved' && (
        <div className="dl-status-box dl-status-box--saved">
          <span className="dl-check">✓</span>
          <div>
            <div className="dl-saved-title">Session saved!</div>
            <div className="dl-saved-file">{savedFile}</div>
          </div>
        </div>
      )}

      {/* ── Error state ── */}
      {phase === 'error' && (
        <div className="dl-status-box dl-status-box--error">
          <span className="dl-error-msg">❌ {errorMsg}</span>
          <button
            className="dl-close-btn"
            onClick={() => { setPhase('idle'); setUsername(''); }}
          >✕</button>
        </div>
      )}
    </>
  );
}
