import { useState } from 'react';
import NotationText from './NotationText.jsx';
import { logEvent } from '../telemetry/index.js';

/**
 * Teks konten: **tebal** dan notasi {x | …} otomatis bisa diketuk (F4).
 * markable = true → angka di soal cerita bisa diketuk untuk ditandai (F7, temuan EL05).
 */
export default function RichText({ text, markable = false, itemId }) {
  const [marked, setMarked] = useState([]);
  const parts = String(text).split(/(\*\*[^*]+\*\*|\{x \|[^}]*\})/g).filter(Boolean);
  let n = 0;
  const toggle = (k, word) => {
    setMarked((m) => (m.includes(k) ? m.filter((x) => x !== k) : [...m, k]));
    logEvent('story_mark', { itemId, word });
  };
  const renderPlain = (p, i) => {
    if (!markable) return <span key={i}>{p}</span>;
    return (
      <span key={i}>
        {p.split(/(Rp\s?[\d.]+|−?-?\d[\d.,]*(?:\s?(?:kg|km|cm|GB|menit|jam|minggu|orang|lembar|kotak|kali))?)/g).filter(Boolean).map((w) => {
          if (!/\d/.test(w)) return w;
          const k = n++;
          const on = marked.includes(k);
          return (
            <button key={`m${k}`} type="button" className={`mark ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggle(k, w)}>{w}</button>
          );
        })}
      </span>
    );
  };
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) return <b key={i}>{p.slice(2, -2)}</b>;
        if (p.startsWith('{x |')) return <NotationText key={i}>{p}</NotationText>;
        return renderPlain(p, i);
      })}
    </>
  );
}
