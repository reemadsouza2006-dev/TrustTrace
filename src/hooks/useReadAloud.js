import { useCallback, useEffect, useRef, useState } from 'react';
import { chunkText, LANG_TAG, loadVoices, pickVoice } from '../utils/speech.js';

export function useReadAloud(segments = [], lang = 'en') {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [status, setStatus] = useState('idle'); // idle | playing | paused
  const [activeId, setActiveId] = useState(null);
  const [loadingVoices, setLoadingVoices] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [error, setError] = useState(false);
  const runIdRef = useRef(0);
  const cachedVoiceRef = useRef({});

  const stop = useCallback(() => {
    runIdRef.current += 1;
    if (supported) window.speechSynthesis.cancel();
    setStatus('idle');
    setActiveId(null);
    setLoadingVoices(false);
  }, [supported]);

  useEffect(() => {
    stop();
    setNoVoice(false);
    setError(false);
  }, [segments, lang, stop]);

  useEffect(() => {
    if (!supported) return;
    const onVoicesChanged = () => {
      const voices = window.speechSynthesis.getVoices();
      const match = pickVoice(voices, lang);
      if (match) {
        cachedVoiceRef.current[lang] = match;
        setNoVoice(false);
      }
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
  }, [supported, lang]);

  useEffect(() => () => stop(), [stop]);

  const startWithVoice = useCallback(
    (voice) => {
      const queue = [];
      for (const seg of segments) {
        for (const chunk of chunkText(seg.text, 180)) {
          queue.push({ id: seg.id, text: chunk });
        }
      }
      if (!queue.length) return;

      window.speechSynthesis.cancel();
      const myRunId = ++runIdRef.current;
      setStatus('playing');

      let idx = 0;
      const speakNext = () => {
        if (runIdRef.current !== myRunId) return;
        if (idx >= queue.length) {
          setStatus('idle');
          setActiveId(null);
          return;
        }
        const item = queue[idx++];
        setActiveId(item.id);
        const utter = new SpeechSynthesisUtterance(item.text);
        utter.lang = voice.lang || LANG_TAG[lang] || 'en-IN';
        utter.voice = voice;
        utter.onend = () => {
          if (runIdRef.current !== myRunId) return;
          speakNext();
        };
        utter.onerror = () => {
          if (runIdRef.current !== myRunId) return;
          setStatus('idle');
          setActiveId(null);
          setError(true);
        };
        window.speechSynthesis.speak(utter);
      };

      speakNext();
    },
    [lang, segments]
  );

  const play = useCallback(async () => {
    if (!supported || !segments.length) return;
    setError(false);
    setNoVoice(false);
    const myRunId = ++runIdRef.current;

    const immediate = pickVoice(window.speechSynthesis.getVoices(), lang) || cachedVoiceRef.current[lang];
    if (immediate) {
      cachedVoiceRef.current[lang] = immediate;
      startWithVoice(immediate);
      return;
    }

    setLoadingVoices(true);
    const voices = await loadVoices(window.speechSynthesis);
    if (runIdRef.current !== myRunId) return;
    setLoadingVoices(false);

    const voice = pickVoice(voices, lang);
    if (!voice) {
      setNoVoice(true);
      setStatus('idle');
      setActiveId(null);
      return;
    }
    cachedVoiceRef.current[lang] = voice;
    startWithVoice(voice);
  }, [supported, segments, lang, startWithVoice]);

  const pause = useCallback(() => {
    if (!supported || status !== 'playing') return;
    window.speechSynthesis.pause();
    setStatus('paused');
  }, [supported, status]);

  const resume = useCallback(() => {
    if (!supported || status !== 'paused') return;
    window.speechSynthesis.resume();
    setStatus('playing');
  }, [supported, status]);

  return { play, pause, resume, stop, status, activeId, supported, loadingVoices, noVoice, error };
}
