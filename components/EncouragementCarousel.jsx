'use client';

import { useEffect, useState } from 'react';

const messages = [
  'Hari ini mungkin terasa berat, tetapi setiap langkah kecil menuju pulih tetap berarti. Beri tubuhmu waktu untuk beristirahat dan hati kesempatan untuk kembali tenang. Lekas sembuh, ya.',
  'Tak apa jika hari ini kamu hanya mampu berjalan perlahan. Istirahat juga bagian dari perjuangan, dan kamu tidak harus melewati semuanya dengan terburu-buru. Semoga lekas membaik.',
  'Di balik hari yang mendung, selalu ada kesempatan untuk melihat terang kembali. Jaga dirimu dengan lembut, cukupkan istirahat, dan percaya bahwa keadaan akan berangsur membaik.',
  'Kamu sudah berusaha sebaik mungkin sampai sejauh ini. Sekarang, izinkan dirimu berhenti sejenak, menarik napas, dan memulihkan tenaga. Semoga lekas sembuh dan kembali ceria.',
  'Pemulihan tidak selalu berjalan lurus, dan itu tidak apa-apa. Rayakan setiap kemajuan kecil hari ini; tubuhmu sedang bekerja keras untuk membawamu kembali sehat.',
  'Semoga hari ini menghadirkan sedikit lebih banyak rasa nyaman dan ketenangan. Minum air, istirahat yang cukup, dan ingat bahwa orang-orang tersayang selalu mendoakanmu.',
  'Tidak perlu membandingkan perjalanan pulihmu dengan siapa pun. Dengarkan tubuhmu, jalani satu hari demi satu hari, dan tetaplah berharap pada kabar baik.',
  'Saat tenaga terasa berkurang, ingat bahwa kamu tidak sendirian. Banyak doa dan perhatian menyertaimu; semoga setiap jam membawa tubuhmu semakin dekat pada kesembuhan.',
  'Beristirahatlah tanpa merasa bersalah. Kamu berhak mengambil jeda, memulihkan diri, lalu kembali melakukan hal-hal yang kamu cintai saat sudah siap.',
  'Semoga sakit yang kamu rasakan segera berlalu dan digantikan hari-hari yang lebih ringan. Pelan-pelan saja, rawat dirimu dengan sabar, dan lekas sembuh.',
];

export default function EncouragementCarousel() {
  const [activeMessage, setActiveMessage] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveMessage((current) => (current + 1) % messages.length);
    }, 8000);

    return () => window.clearInterval(timer);
  }, [activeMessage]);

  return (
    <section
      aria-label="Kata-kata penyemangat"
      className="relative isolate overflow-hidden rounded-[1.75rem] border border-teal-100/80 bg-gradient-to-br from-white via-teal-50/80 to-emerald-100/70 px-6 py-7 shadow-lg shadow-teal-950/[0.04] sm:px-9 sm:py-8"
    >
      <div className="pointer-events-none absolute -right-10 -top-14 -z-10 size-48 rounded-full border-[24px] border-teal-700/[0.04]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-16 right-20 -z-10 size-36 rounded-full bg-emerald-300/20 blur-2xl" aria-hidden />

      <div className="flex items-start gap-4 sm:gap-5">
        <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-teal-100 sm:flex" aria-hidden>
          🌿
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700">
            <span className="sm:hidden" aria-hidden>🌿</span>
            Ruang untuk pulih
          </div>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            Sebuah pesan kecil untukmu
          </h2>
          <p
            key={activeMessage}
            aria-live="polite"
            className="encouragement-message mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8"
          >
            “{messages[activeMessage]}”
          </p>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5" aria-label={`Pesan ${activeMessage + 1} dari ${messages.length}`}>
              {messages.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Tampilkan pesan ${index + 1}`}
                  aria-current={index === activeMessage ? 'true' : undefined}
                  onClick={() => setActiveMessage(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
                    index === activeMessage ? 'w-6 bg-teal-700' : 'w-1.5 bg-teal-700/20 hover:bg-teal-700/40'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-teal-800/70">
              {String(activeMessage + 1).padStart(2, '0')} / {messages.length}
            </span>
          </div>
          <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-teal-900/[0.06]" aria-hidden>
            <div key={activeMessage} className="encouragement-progress h-full rounded-full bg-teal-600/60" />
          </div>
        </div>
      </div>
    </section>
  );
}
