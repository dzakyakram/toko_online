'use client';

import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button type="button" aria-label="Tutup dialog" className="absolute inset-0 bg-ink/60" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-lenis-prevent
        className={`relative max-h-[90vh] w-full overflow-y-auto rounded-lg bg-cream-50 p-6 shadow-xl animate-fade-up ${
          wide ? 'max-w-4xl' : 'max-w-lg'
        }`}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-serif text-xl">{title}</h2>
          <button type="button" aria-label="Tutup" onClick={onClose} className="rounded-full p-1 hover:bg-cream-200">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
