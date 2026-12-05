import { useEffect, useRef, useState } from 'react';

const TARGET_SEL = 'a, button, [role="button"], [role="tab"], [role="radio"], [role="switch"], summary, label, select, [data-cursor="target"]';
const NATIVE_SEL = 'input, textarea, select, [contenteditable="true"], iframe, embed, [data-cursor="native"]';

let mountedOwner = null;

export default function LandingCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [nativeOver, setNativeOver] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [ripples, setRipples] = useState([]);

  const ownerRef = useRef(Symbol('tt-cursor'));
  const shieldRef = useRef(null);
  const ringRef = useRef(null);
  const posRef = useRef({ x: -100, y: -100 });
  const ringPosRef = useRef({ x: -100, y: -100 });
  const rafRef = useRef(0);
  const runningRef = useRef(false);
  const rippleIdRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(fine.matches && !reduced.matches);
    update();
    fine.addEventListener?.('change', update);
    reduced.addEventListener?.('change', update);
    return () => {
      fine.removeEventListener?.('change', update);
      reduced.removeEventListener?.('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('tt-cursor-on');
      setVisible(false);
      return;
    }

    if (mountedOwner && mountedOwner !== ownerRef.current) return;
    mountedOwner = ownerRef.current;
    document.documentElement.classList.add('tt-cursor-on');

    const step = () => {
      if (!runningRef.current) return;
      const { x, y } = posRef.current;
      const r = ringPosRef.current;
      r.x += (x - r.x) * 0.2;
      r.y += (y - r.y) * 0.2;

      if (shieldRef.current) {
        shieldRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) translate(-50%, -50%) scale(${hovering ? 1.4 : 1})`;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (runningRef.current) return;
      runningRef.current = true;
      rafRef.current = requestAnimationFrame(step);
    };

    const stopLoop = () => {
      runningRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };

    const onMove = (e) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      if (!visible) {
        ringPosRef.current = { x: e.clientX, y: e.clientY };
        setVisible(true);
      }
      const selecting = Boolean(window.getSelection?.()?.toString());
      setNativeOver(selecting || Boolean(e.target?.closest?.(NATIVE_SEL)));
      if (!document.hidden) startLoop();
    };

    const onLeave = () => {
      setVisible(false);
      stopLoop();
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
    };

    const onOver = (e) => {
      setNativeOver(Boolean(e.target?.closest?.(NATIVE_SEL)));
      if (e.target?.closest?.(TARGET_SEL)) setHovering(true);
    };

    const onOut = (e) => {
      if (!e.relatedTarget) {
        onLeave();
        return;
      }
      setNativeOver(Boolean(e.relatedTarget.closest?.(NATIVE_SEL)));
      if (!e.relatedTarget.closest?.(TARGET_SEL)) setHovering(false);
    };

    const onDown = (e) => {
      if (e.target?.closest?.(NATIVE_SEL)) return;
      const id = ++rippleIdRef.current;
      setRipples((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }]);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerout', onOut, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stopLoop();
      if (mountedOwner === ownerRef.current) mountedOwner = null;
      document.documentElement.classList.remove('tt-cursor-on');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerout', onOut);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, hovering, visible]);

  if (!enabled) return null;
  const show = visible && !nativeOver;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 h-[34px] w-[34px] rounded-full border-[1.5px] transition-opacity duration-150 ${
          show ? 'opacity-100' : 'opacity-0'
        } ${hovering ? 'border-[#38A89B]' : 'border-[#267F76]'}`}
      />

      <div
        ref={shieldRef}
        className={`fixed left-0 top-0 transition-opacity duration-150 ${show ? 'opacity-100' : 'opacity-0'}`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]">
          <path
            d="M12 3L19 6.5V12C19 16.5 16 19.8 12 21.5C8 19.8 5 16.5 5 12V6.5L12 3Z"
            stroke="#38A89B"
            strokeWidth="1.8"
            fill="rgba(34,211,238,0.15)"
          />
          {hovering && (
            <g stroke="#38A89B" strokeWidth="1.5">
              <line x1="12" y1="0" x2="12" y2="4" />
              <line x1="12" y1="20" x2="12" y2="24" />
              <line x1="0" y1="12" x2="4" y2="12" />
              <line x1="20" y1="12" x2="24" y2="12" />
            </g>
          )}
        </svg>
      </div>

      {ripples.map((r) => (
        <span
          key={r.id}
          onAnimationEnd={() => setRipples((prev) => prev.filter((item) => item.id !== r.id))}
          className="landing-cursor-ripple fixed h-8 w-8 rounded-full border border-[#38A89B]"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </div>
  );
}
