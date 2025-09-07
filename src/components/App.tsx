// src/main.tsx
import React, { useState, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { gsap, Power0 } from 'gsap';

interface Photo {
  src: string;
  alt: string;
}

const PHOTOS: Photo[] = [
  {
    src: 'https://images.unsplash.com/photo-1560481442-09099ef36b4c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800',
    alt: 'Panda sleeping on a log',
  },
  {
    src: 'https://images.unsplash.com/photo-1559019038-dbd8b96c7e13?ixlib=rb-1.2.1&q=80&fm=jpg&crop=entropy&cs=tinysrgb&w=1080&fit=max&ixid=eyJhcHBfaWQiOjF9',
    alt: 'Panda sitting on a woodern platform',
  },
  {
    src: 'https://images.unsplash.com/photo-1538099130811-745e64318258?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800',
    alt: 'Red Panda licking its lips',
  },
  {
    src: 'https://images.unsplash.com/photo-1457140072488-87e5ffde2d77?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800',
    alt: 'Bear looking distant',
  },
  {
    src: 'https://images.unsplash.com/photo-1540125895252-edefe1c0132e?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800',
    alt: 'Panda cubs playing',
  },
  {
    src: 'https://images.unsplash.com/photo-1525869916826-972885c91c1e?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800',
    alt: 'Bear cub exploring',
  },
];

const PhotoTransitioner: React.FC<{ photos: Photo[] }> = ({ photos }) => {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [cursor, setCursor] = useState({ x: 50, y: 50, opacity: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const photosRef = useRef<(HTMLImageElement | null)[]>([]);
  const playingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const hideCursor = () => setCursor(prev => ({ ...prev, opacity: 0 }));

  const updateCursor = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const { top, left, width, height } = containerRef.current.getBoundingClientRect();

    let clientX = 0, clientY = 0;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - left) / width) * 100;
    const y = ((clientY - top) / height) * 100;
    setCursor({ x, y, opacity: 1 });

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(hideCursor, 500);
  };

  const showNext = () => {
    if (playingRef.current) return;
    const nextIndex = (photoIndex + 1) % photos.length;
    playingRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        setPhotoIndex(nextIndex);
        playingRef.current = false;
      },
    });

    tl.set(photosRef.current[nextIndex], { zIndex: photoIndex + 1 })
      .to(photosRef.current[nextIndex], { '--radius': 150, duration: 0.75, ease: Power0.easeNone })
      .set(photosRef.current[photoIndex], { '--radius': 0 });
  };

  return (
    <div
      ref={containerRef}
      className="photo-transitioner"
      onMouseMove={updateCursor}
      onTouchMove={updateCursor}
      onMouseOut={hideCursor}
      style={{
        '--cursorX': cursor.x,
        '--cursorY': cursor.y,
        '--opacity': cursor.opacity,
      } as React.CSSProperties}
    >
      <div className="photo-transitioner__photos">
        {photos.map((photo, index) => (
          <img
            key={index}
            ref={el => (photosRef.current[index] = el)}
            src={photo.src}
            alt={photo.alt}
            className={`photo-transitioner__photo ${index === photoIndex ? 'photo-transitioner__photo--active' : ''}`}
          />
        ))}
      </div>
      <button className="photo-transitioner__cursor" onClick={showNext} />
    </div>
  );
};

export const App: React.FC = () => (
  <div className="app-container">
    <PhotoTransitioner photos={PHOTOS} />
    <h1>Click a Photo</h1>
  </div>
);

const root = ReactDOM.createRoot(document.getElementById('app')!);
root.render(<App />);
