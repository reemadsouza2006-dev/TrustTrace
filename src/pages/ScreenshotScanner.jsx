import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Image, Lock, ScanSearch, Trash2, Upload, XCircle } from 'lucide-react';
import Tesseract from 'tesseract.js';
import { analyzeMessage, detectSensitive } from '../engine/detector.js';
import { extractUrlsFromText } from '../engine/urlExtract.js';
import { analyzeUrl } from '../engine/urlAnalyzer.js';
import { LEVEL_STYLE } from '../utils/levels.js';
import ResultCard from '../components/ResultCard.jsx';
import ExposureAssessment from '../components/ExposureAssessment.jsx';
import { useT } from '../i18n/LanguageContext.jsx';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg']);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export default function ScreenshotScanner({ onRecordScan }) {
  const { t } = useT();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [ocrConfidence, setOcrConfidence] = useState(null);
  const [extractedUrls, setExtractedUrls] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);

  const liveSensitive = useMemo(() => detectSensitive(text), [text]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setOcrProgress(0);
    setOcrStatus('');
    setExtracting(false);
    setError('');
    setText('');
    setOcrConfidence(null);
    setExtractedUrls([]);
    setScanning(false);
    setResult(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleFile = async (selected) => {
    if (!selected) return;
    setError('');
    setResult(null);

    if (!ALLOWED_TYPES.has(selected.type) && !/\.(png|jpe?g)$/i.test(selected.name)) {
      setError(t('ocr.errType'));
      return;
    }
    if (selected.size === 0) {
      setError(t('ocr.errEmpty'));
      return;
    }
    if (selected.size > MAX_BYTES) {
      setError(t('ocr.errSize'));
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(selected);
    setFile(selected);
    setPreviewUrl(url);
    setText('');
    setExtracting(true);
    setOcrProgress(0);
    setOcrStatus('Initializing local OCR…');

    try {
      const { data } = await Tesseract.recognize(selected, 'eng', {
        logger: (m) => {
          if (m.status) setOcrStatus(m.status.replace(/_/g, ' '));
          if (typeof m.progress === 'number') setOcrProgress(Math.round(m.progress * 100));
        },
      });
      const extracted = (data?.text || '').trim();
      setOcrConfidence(typeof data?.confidence === 'number' ? data.confidence : null);
      if (!extracted) {
        setError(t('ocr.errNoText'));
      } else {
        setText(extracted);
      }
    } catch {
      setError(t('ocr.errFailed'));
    } finally {
      setExtracting(false);
    }
  };

  const runScan = () => {
    if (!text.trim() || scanning || extracting) return;
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      const res = analyzeMessage(text, { channel: 'Screenshot' });
      const urls = extractUrlsFromText(text, { ocrConfidence }).map((u) => ({
        ...u,
        analysis: analyzeUrl(u.normalized),
      }));
      setResult(res);
      setExtractedUrls(urls);
      onRecordScan?.({ type: 'screenshot', level: res.level, score: res.score, warnings: res.warnings });
      setScanning(false);
    }, 450);
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">{t('ocr.title')}</h1>
      <p className="mt-2 text-[#EAE8F5]">
        {t('ocr.subtitle')}
      </p>

      {/* Upload Panel */}
      <div className="glass-card mt-6 rounded-2xl p-5">
        <input
          ref={inputRef}
          id="screenshot-upload"
          type="file"
          accept="image/png,image/jpeg,.png,.jpg,.jpeg"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#267F76]/45 bg-[#0D1B1C] p-6 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#267F76]/20 text-[#38A89B] ring-1 ring-cyan-400/30">
            <Image size={24} aria-hidden />
          </span>
          <p className="mt-3 text-sm font-medium text-white">
            {file ? file.name : t('ocr.selectPrompt')}
          </p>
          <p className="mt-1 text-xs text-[#91A3A0]">{t('ocr.maxSize')}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={extracting}
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#38A89B] text-[#050909] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-110 disabled:opacity-40"
            >
              <Upload size={16} aria-hidden />
              {file ? t('ocr.chooseAnother') : t('ocr.upload')}
            </button>
            {file && (
              <button
                type="button"
                disabled={extracting}
                onClick={reset}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/40 px-3.5 py-2.5 text-sm text-[#91A3A0] hover:border-slate-500 hover:bg-[#0D1B1C] disabled:opacity-40"
              >
                <Trash2 size={16} aria-hidden /> {t('ocr.clear')}
              </button>
            )}
          </div>
        </div>

        {extracting && (
          <div className="mt-4 space-y-2" role="status" aria-live="polite">
            <div className="flex items-center justify-between text-xs text-[#38A89B]">
              <span className="capitalize">{ocrStatus || 'Extracting text…'}</span>
              <span className="tabular-nums">{ocrProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-navy-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-400 transition-all duration-200"
                style={{ width: `${ocrProgress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4 flex gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            <XCircle size={18} className="mt-0.5 shrink-0 text-red-300" aria-hidden />
            <p>{error}</p>
          </div>
        )}

        {previewUrl && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#91A3A0]">{t('ocr.preview')}</p>
            <img
              src={previewUrl}
              alt="Uploaded screenshot preview"
              className="max-h-64 rounded-xl border border-[#267F76]/40 object-contain"
            />
          </div>
        )}
      </div>

      {/* Extracted Text Review & Scan */}
      {(text || file) && !extracting && (
        <div className="glass-card relative mt-5 overflow-hidden rounded-2xl p-4 sm:p-5">
          {scanning && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-cyan-400/20 via-cyan-400/5 to-transparent scan-beam" aria-hidden="true">
              <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#38A89B]" />
            </div>
          )}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="ocr-text" className="text-sm font-medium text-white">
              {t('ocr.reviewLabel')}
            </label>
            <span className="flex items-center gap-1.5 text-xs text-[#91A3A0]">
              <Lock size={12} className="text-[#38A89B]" aria-hidden /> {t('ocr.localBadge')}
            </span>
          </div>
          <textarea
            id="ocr-text"
            value={text}
            onChange={(e) => { setText(e.target.value); setResult(null); }}
            maxLength={5000}
            rows={6}
            spellCheck={false}
            placeholder={t('ocr.placeholder')}
            className="w-full resize-y rounded-xl border border-[#267F76]/40 bg-[#FFFFFF] p-4 text-white placeholder:text-[#91A3A0] focus:border-cyan-400/70 focus:outline-none"
          />

          {liveSensitive.length > 0 && (
            <p className="mt-3 flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/150/10 px-3 py-2 text-sm text-amber-200">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
              This text looks like it contains {liveSensitive.map((s) => s.label.replace('Looks like ', '').replace(/^an? /, '')).join(', ')}. Consider removing it first.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={runScan}
              disabled={!text.trim() || scanning}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#38A89B] text-[#050909] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ScanSearch size={18} className={scanning ? 'animate-pulse' : ''} aria-hidden />
              {scanning ? t('ocr.scanning') : t('ocr.scan')}
            </button>
            <span className="ml-auto text-xs tabular-nums text-[#91A3A0]">{text.length}/5000</span>
          </div>
        </div>
      )}

      {result && (
        <>
          <ResultCard result={result} />

          {/* Extracted URLs Section */}
          <section aria-label={t('ocr.urls.title')} className="glass-card mt-5 rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-white">{t('ocr.urls.title')}</h2>
              <span className="text-xs text-[#91A3A0]">{t('ocr.urls.confidenceNote')}</span>
            </div>

            {extractedUrls.length === 0 ? (
              <p className="mt-3 text-sm text-[#91A3A0]">{t('ocr.urls.empty')}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {extractedUrls.map((u) => {
                  const err = u.analysis?.error;
                  const st = !err ? LEVEL_STYLE[u.analysis.level] : null;
                  return (
                    <li key={u.normalized} className="rounded-xl border border-[#267F76]/40 bg-[#091516] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <code className="break-all font-mono text-xs text-white">{u.raw}</code>
                        {err ? (
                          <span className="rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                            {t('ocr.urls.invalid')}
                          </span>
                        ) : (
                          <span className={`rounded-full border ${st.border} ${st.bg} px-2.5 py-0.5 text-xs font-semibold ${st.text}`}>
                            {t(`level.${u.analysis.level}`)} {u.analysis.score != null ? `(${u.analysis.score}/100)` : ''}
                          </span>
                        )}
                      </div>

                      {u.confidence === 'low' && (
                        <p className="mt-2 text-xs font-medium text-amber-300">{t('ocr.urls.mayBeMisread')}</p>
                      )}

                      {!err && u.analysis.warnings?.length > 0 && (
                        <ul className="mt-2 space-y-1 text-xs text-[#E2E9E8]">
                          {u.analysis.warnings.slice(0, 3).map((w) => (
                            <li key={w.id}>• {w.label}</li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#91A3A0]">{t('ocr.urls.notSafe')}</span>
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              window.sessionStorage?.setItem('trusttrace.prefillUrl', u.normalized);
                            } catch {
                              // Ignore storage errors
                            }
                            window.location.hash = '#url';
                          }}
                          className="inline-flex min-h-[44px] items-center rounded-xl border border-[#267F76]/40 bg-[#0D1B1C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#38A89B]"
                        >
                          {t('ocr.urls.viewDetails')}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="mt-4">
            <ExposureAssessment scanType="screenshot" result={result} />
          </div>
        </>
      )}
    </div>
  );
}
