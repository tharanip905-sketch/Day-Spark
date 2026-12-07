import { LogOut, X } from 'lucide-react';

export default function LogoutModal({ isOpen, onCancel, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
    >
      <div className="glass-card w-full max-w-md rounded-2xl p-6 border border-[#8B1221]/60 shadow-crimson-md">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/50 text-rose-200">
              <LogOut className="h-5 w-5" />
            </div>
            <div>
              <h2 id="logout-modal-title" className="text-lg font-bold text-white">
                Confirm Logout
              </h2>
              <p className="text-xs text-neutral-400">End your active MediTask session</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-neutral-200 leading-relaxed">
          Are you sure you want to log out of MediTask? Your health records and scheduled care tasks
          remain safely encrypted, and you will be redirected to the login screen.
        </p>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="crimson-outline-btn rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="crimson-btn rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            Yes, Logout
          </button>
        </div>
      </div>
    </div>
  );
}
