import React, { useReducer, useRef } from 'react';
import { gsap, Power0 } from 'gsap';

const PHOTOS = [
  { src: 'https://images.unsplash.com/photo-1560481442-09099ef36b4c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800', alt: 'Panda sleeping on a log' },
  { src: 'https://images.unsplash.com/photo-1559019038-dbd8b96c7e13?ixlib=rb-1.2.1&q=80&fm=jpg&crop=entropy&cs=tinysrgb&w=1080&fit=max&ixid=eyJhcHBfaWQiOjF9', alt: 'Panda sitting on a woodern platform' },
  { src: 'https://images.unsplash.com/photo-1538099130811-745e64318258?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800', alt: 'Red Panda licking its lips' },
  { src: 'https://images.unsplash.com/photo-1457140072488-87e5ffde2d77?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800', alt: 'Bear looking distant' },
  { src: 'https://images.unsplash.com/photo-1540125895252-edefe1c0132e?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800', alt: 'Panda cubs playing' },
  { src: 'https://images.unsplash.com/photo-1525869916826-972885c91c1e?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=450&ixlib=rb-1.2.1&q=80&w=800', alt: 'Bear cub exploring' },
];

interface Cursor {
  x: number;
  y: number;
  opacity: number;
}

interface State {
  photoIndex: number;
  cursor: Cursor;
}

type Action =
  | { type: 'INCREMENT_PHOTO' }
  | { type: 'UPDATE_CURSOR'; x: number; y: number; opacity: number };

const INITIAL_STATE: State = {
  photoIndex: 0,
  cursor: { x: 0, y: 0, opacity: 0 },
};

const PhotoTransitionerReducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'INCREMENT_PHOTO':
      return { ...state, photoIndex: (state.photoIndex + 1) % PHOTOS.length };
    case 'UPDATE_CURSOR':
      return { ...state, cursor: { x: action.x, y: action.y, opacity: action.opacity } };
    default:
      return state;
  }
};

interface PhotoTransitionerProps {
  photos: typeof PHOTOS;
}

export const PhotoTransitioner: React.FC<PhotoTransitionerProps> = ({ photos }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const photosContainerRef = useRef<HTMLDivElement>(null);
  const opacityTimerRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const [state, dispatch] = useReducer(PhotoTransitionerReducer, INITIAL_STATE);

  const hideCursor = () => {
    if (containerRef.current) containerRef.current.style.setProperty('--opacity', '0');
  };

  const initiateCursorTimeout = () => {
    if (opacityTimerRef.current) clearTimeout(opacityTimerRef.current);
    opacityTimerRef.current = window.setTimeout(hideCursor, 500);
  };

  const updateCursor = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    let clientX = 0, clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const { top, left, width, height } = containerRef.current.getBoundingClientRect();
    const x = ((clientX - left) / width) * 100;
    const y = ((clientY - top) / height) * 100;

    if (containerRef.current) {
      containerRef.current.style.setProperty('--cursorX', x.toString());
      containerRef.current.style.setProperty('--cursorY', y.toString());
      containerRef.current.style.setProperty('--opacity', '1');
    }

    dispatch({ type: 'UPDATE_CURSOR', x, y, opacity: 1 });
    initiateCursorTimeout();
  };

  const showNext = () => {
    if (playingRef.current || !photosContainerRef.current) return;
    const children = photosContainerRef.current.children;
    const nextIndex = (state.photoIndex + 1) % photos.length;

    const tl = gsap.timeline({
      onStart: () => {
        playingRef.current = true;
        if (containerRef.current) containerRef.current.style.setProperty('--opacity', '1');
        initiateCursorTimeout();
      },
      onComplete: () => {
        playingRef.current = false;
        dispatch({ type: 'INCREMENT_PHOTO' });
      },
    });

    tl.set(children[nextIndex], { zIndex: state.photoIndex + 1 })
      .to(children[nextIndex], { '--radius': 150, duration: 0.75, ease: Power0.easeNone })
      .set(children[state.photoIndex], { '--radius': 0 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={updateCursor}
      onTouchMove={updateCursor}
      onMouseOut={hideCursor}
      className="photo-transitioner"
      style={{
        '--cursorX': state.cursor.x,
        '--cursorY': state.cursor.y,
        '--opacity': state.cursor.opacity,
      } as React.CSSProperties}
    >
      <div ref={photosContainerRef} className="photo-transitioner__photos">
        {photos.map((photo, index) => (
          <img
            key={index}
            src={photo.src}
            alt={photo.alt}
            className={`photo-transitioner__photo ${index === state.photoIndex ? 'photo-transitioner__photo--active' : ''}`}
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
