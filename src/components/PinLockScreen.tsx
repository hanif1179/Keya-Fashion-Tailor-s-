import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { Language } from '../types';

interface Props {
  pin: string;
  shopName: string;
  shopLogo: string;
  lang: Language;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<Props> = ({ pin, shopName, shopLogo, lang, onUnlock }) => {
  const [entry, setEntry] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (entry === pin) {
      setError(false);
      onUnlock();
    } else {
      setError(true);
      setEntry('');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071426] p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xs rounded-2xl bg-[#0B1F3A] border border-[#D4A017]/30 p-7 text-center shadow-2xl"
      >
        <img
          src={shopLogo}
          alt={shopName}
          referrerPolicy="no-referrer"
          className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-[#D4A017] object-cover"
        />
        <h1 className="text-lg font-bold text-white">{shopName}</h1>
        <p className="text-xs text-slate-300 mt-1 flex items-center justify-center gap-1">
          <Lock className="w-3.5 h-3.5 text-[#E5B732]" />
          {lang === 'bn' ? 'অ্যাডমিন পিন দিন' : 'Enter Admin PIN'}
        </p>

        <input
          type="password"
          inputMode="numeric"
          maxLength={8}
          autoFocus
          value={entry}
          onChange={(e) => {
            setEntry(e.target.value);
            setError(false);
          }}
          placeholder="••••"
          className="mt-5 w-full text-center tracking-[0.5em] text-xl font-mono px-4 py-3 rounded-xl bg-[#071426] border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
        />
        {error && (
          <p className="text-xs text-rose-400 mt-2">
            {lang === 'bn' ? 'ভুল পিন! আবার চেষ্টা করুন।' : 'Incorrect PIN. Please try again.'}
          </p>
        )}

        <button
          type="submit"
          className="mt-4 w-full py-2.5 rounded-xl bg-[#D4A017] text-[#0B1F3A] font-bold text-sm hover:bg-[#E5B732] cursor-pointer transition-colors"
        >
          {lang === 'bn' ? 'আনলক করুন' : 'Unlock'}
        </button>
      </form>
    </div>
  );
};
