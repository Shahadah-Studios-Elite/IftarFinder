import React from 'react';
import { BookOpen } from 'lucide-react';

const RAMADAN_HADITHS = [
  {
    text: '“Whoever fasts Ramadan out of faith and in the hope of reward, his previous sins will be forgiven.”',
    source: 'Sahih al-Bukhari & Sahih Muslim',
  },
  {
    text: '“When Ramadan begins, the gates of Paradise are opened, the gates of Hellfire are closed, and the devils are chained.”',
    source: 'Sahih al-Bukhari & Sahih Muslim',
  },
  {
    text: '“Take Suhoor, for indeed in Suhoor there is blessing (Barakah).”',
    source: 'Sahih al-Bukhari & Sahih Muslim',
  },
  {
    text: '“The fasting person has two moments of joy: one when he breaks his fast, and one when he meets his Lord.”',
    source: 'Sahih al-Bukhari & Sahih Muslim',
  },
  {
    text: '“Whoever gives food to a fasting person to break his fast will have a reward like theirs, without detracting from their reward.”',
    source: 'Jami` at-Tirmidhi',
  },
  {
    text: '“The people will remain upon goodness as long as they hasten to break the fast (at Maghrib).”',
    source: 'Sahih al-Bukhari & Sahih Muslim',
  },
  {
    text: '“There is a gate in Paradise called Ar-Rayyan, through which only those who fasted will enter on the Day of Resurrection.”',
    source: 'Sahih al-Bukhari & Sahih Muslim',
  },
];

export default function DailyHadithCard() {
  const dayOfMonth = new Date().getDate();
  const hadith = RAMADAN_HADITHS[dayOfMonth % RAMADAN_HADITHS.length];

  return (
    <section className="hadith-card">
      <div className="hadith-header">
        <BookOpen size={14} color="#eab308" />
        <span>Daily Ramadan Reflection</span>
      </div>
      <p className="hadith-text">{hadith.text}</p>
      <span className="hadith-source">— {hadith.source}</span>
    </section>
  );
}
