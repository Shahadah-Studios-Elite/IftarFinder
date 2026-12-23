import React, { useState, useEffect, useCallback } from 'react';
import { Moon, MapPin, Navigation, Search, Sparkles } from 'lucide-react';
import FastingProgressBar from './components/FastingProgressBar';
import DailyHadithCard from './components/DailyHadithCard';

interface PrayerData {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

interface LocationInfo {
  lat: number;
  lon: number;
  label: string;
}

export default function App() {
  const [location, setLocation] = useState<LocationInfo>({
    lat: 21.4225,
    lon: 39.8262,
    label: 'Makkah, Saudi Arabia (Default)',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [timings, setTimings] = useState<PrayerData | null>(null);
  const [hijriDate, setHijriDate] = useState<string>('');
  const [countdown, setCountdown] = useState<string>('--:--:--');
  const [isNextDay, setIsNextDay] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cleanTime = (raw: string) => raw.split(' ')[0];
  const format12Hour = (raw: string) => {
    const [hourStr, minuteStr] = cleanTime(raw).split(':');
    let hour = parseInt(hourStr, 10);
    const period = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minuteStr} ${period}`;
  };
  const fetchTimings = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();

      const res = await fetch(
        `https://api.aladhan.com/v1/timings/{dd}-${mm}-${yyyy}?latitude=${lat}&longitude=${lon}&method=2&tune=0,0,0,0,0,2,0,0,0`
      );
      if (!res.ok) throw new Error('API failed');
      const json = await res.json();

      if (json.code === 200) {
        setTimings(json.data.timings);
        const h = json.data.date.hijri;
        setHijriDate(`${h.day} ${h.month.en} ${h.year} AH`);
      } else {
        setError('Could not load prayer times for this location.');
      }
    } catch {
      setError('Network error while fetching Maghrib schedule. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Ask for browser GPS location
  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let placeName = `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;
        try {
       const geoRes = await fetch(
  `https://` + `nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
);

          const geoData = await geoRes.json();
          const city =
            geoData.address?.city ||
            geoData.address?.town ||
            geoData.address?.village ||
            geoData.address?.state;
          const country = geoData.address?.country;
          if (city && country) placeName = `${city}, ${country}`;
        } catch {
          // Keep coordinate fallback if reverse geocoding fails
        }
        setLocation({ lat: latitude, lon: longitude, label: placeName });
      },
      () => {
        setLoading(false);
        setError('Location permission denied. You can search your city manually below.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Manual global city search
  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    try {
     const res = await fetch(
  `https://` + `nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
);
      const results = await res.json();
      if (results && results.length > 0) {
        const place = results[0];
        const shortName = place.display_name.split(',').slice(0, 2).join(',');
        setLocation({
          lat: parseFloat(place.lat),
          lon: parseFloat(place.lon),
          label: shortName,
        });
        setSearchQuery('');
      } else {
        setLoading(false);
        setError('City not found. Try entering "City, Country".');
      }
    } catch {
      setLoading(false);
      setError('Unable to search location right now.');
    }
  };

  // Fetch timings whenever location updates
  useEffect(() => {
    fetchTimings(location.lat, location.lon);
  }, [location, fetchTimings]);

  // Live second-by-second countdown to Maghrib
  useEffect(() => {
    if (!timings?.Maghrib) return;

    const updateTimer = () => {
      const now = new Date();
      const [hours, minutes] = cleanTime(timings.Maghrib).split(':').map(Number);

      const target = new Date(now);
      target.setHours(hours, minutes, 0, 0);

      if (now.getTime() >= target.getTime()) {
        target.setDate(target.getDate() + 1);
        setIsNextDay(true);
      } else {
        setIsNextDay(false);
      }

      const diff = target.getTime() - now.getTime();
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      const pad = (n: number) => String(n).padStart(2, '0');
      setCountdown(`${pad(hrs)}:${pad(mins)}:${pad(secs)}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [timings]);

  return (
    <main className="app-container">
      <header className="header">
        <div className="brand">
          <Moon size={26} color="#eab308" />
          <h1>IftarFinder</h1>
        </div>
        <span className="alpha-badge">Alpha • This Ramadan</span>
      </header>

      <div className="alpha-banner">
        <Sparkles size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
        <strong>Ramadan Alpha Preview:</strong> Precision local Maghrib &amp; Iftar tracking via
        GPS. Full global community features unlock next Ramadan!
      </div>

      {error && <div className="error-msg">{error}</div>}

      <section className="location-bar">
        <div className="location-status">
          <div className="location-text">
            <MapPin size={17} color="#eab308" />
            <span>{location.label}</span>
          </div>
          <button type="button" className="btn-gps" onClick={handleUseGPS} disabled={loading}>
            <Navigation size={14} />
            {loading ? 'Locating...' : 'Use My Location'}
          </button>
        </div>

        <form className="search-form" onSubmit={handleCitySearch}>
          <input
            type="text"
            className="search-input"
            placeholder="Or enter any city worldwide (e.g. Prince Albert, Toronto, London)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="btn-search" aria-label="Search city">
            <Search size={17} />
          </button>
        </form>
      </section>

      <section className="countdown-card">
                {timings && (
          <>
            <FastingProgressBar
              fajrRaw={timings.Fajr}
              maghribRaw={timings.Maghrib}
            />
        
          </>
        )}

        <div className="countdown-label">
          {isNextDay ? 'Time Until Tomorrow’s Iftar (Maghrib)' : 'Time Remaining Until Iftar (Maghrib)'}
        </div>
        <div className="timer-display">{countdown}</div>
        {timings && (
                  <div className="maghrib-exact">
            Maghrib Adhan at <strong>{format12Hour(timings.Maghrib)}</strong> • {hijriDate}
          </div>
        
    )}
      </section>

       {timings && (
        <section className="grid-times">
          <div className="time-box">
            <span>Suhoor Ends (Fajr)</span>
            <strong>{format12Hour(timings.Fajr)}</strong>
          </div>
          <div className="time-box highlight">
            <span>Iftar (Maghrib)</span>
            <strong>{format12Hour(timings.Maghrib)}</strong>
          </div>
          <div className="time-box">
            <span>Taraweeh / Isha</span>
            <strong>{format12Hour(timings.Isha)}</strong>
          </div>
        </section>
      )}


      <section className="dua-box">
        <p className="arabic-text">
          ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ
        </p>
        <p className="dua-translation">
          “The thirst is gone, the veins are moistened, and the reward is confirmed, if Allah wills.”
        </p>
           <DailyHadithCard />

      </section>

      <footer className="footer">
        IftarFinder Alpha • SahihFinder • Global Release Next Ramadan
      </footer>
    </main>
  );
}
