import React, { useState, useEffect } from 'react';

interface FastingProgressBarProps {
  fajrRaw: string;
  maghribRaw: string;
}

export default function FastingProgressBar({ fajrRaw, maghribRaw }: FastingProgressBarProps) {
  const [percent, setPercent] = useState<number>(0);
  const [statusLabel, setStatusLabel] = useState<string>('Fasting Progress');

  useEffect(() => {
    const parseToTodayDate = (raw: string) => {
      const clean = raw.split(' ')[0];
      const [h, m] = clean.split(':').map(Number);
      const d = new Date();
      d.setHours(h, m, 0, 0);
      return d.getTime();
    };

    const calculateProgress = () => {
      const now = Date.now();
      const fajrMs = parseToTodayDate(fajrRaw);
      const maghribMs = parseToTodayDate(maghribRaw);

      if (now < fajrMs) {
        setPercent(0);
        setStatusLabel('Pre-Fajr (Suhoor Window)');
      } else if (now >= maghribMs) {
        setPercent(100);
        setStatusLabel('Fast Complete • Mubarak!');
      } else {
        const total = maghribMs - fajrMs;
        const elapsed = now - fajrMs;
        const pct = Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
        setPercent(pct);
        setStatusLabel(`Today's Fast: ${pct}% Complete`);
      }
    };

    calculateProgress();
    const interval = setInterval(calculateProgress, 10000);
    return () => clearInterval(interval);
  }, [fajrRaw, maghribRaw]);

  return (
    <div className="progress-wrapper">
      <div className="progress-meta">
        <span>{statusLabel}</span>
        <strong>{percent}%</strong>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
