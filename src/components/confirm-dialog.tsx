interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ isOpen, onClose, onConfirm }: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[250] flex items-center justify-center p-5"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl p-6 max-w-[360px] w-full text-center shadow-xl">
        <h3 className="text-base font-bold font-heading mb-2">Hapus Agenda?</h3>
        <p className="text-[13px] text-muted mb-5">
          Agenda ini akan dihapus secara permanen dan tidak dapat dikembalikan.
        </p>
        <div className="flex gap-2.5 justify-center">
          <button
            className="px-4 py-2.5 rounded-lg text-xs font-semibold border border-border bg-white text-text hover:border-blue hover:text-blue transition-all cursor-pointer"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-red text-white border-none hover:bg-[#A32318] transition-all cursor-pointer"
            onClick={onConfirm}
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
