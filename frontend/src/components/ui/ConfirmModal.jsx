import { AlertTriangleIcon, XIcon } from "lucide-react";
import { Button } from "./Button";

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  isPending = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={onCancel}
      />
      <div className="relative w-full max-w-md bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#D66B6B]/12 border border-[#D66B6B]/25 flex items-center justify-center text-[#D66B6B] shrink-0">
              <AlertTriangleIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#EAE9E3]">{title}</h3>
              <p className="text-sm text-[#A09E95] mt-1 leading-relaxed">{message}</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-[#77766F] hover:text-[#EAE9E3] p-1 rounded cursor-pointer"
            aria-label="Close modal"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 mt-6">
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={isPending}>
            {cancelLabel}
          </Button>
          <Button variant={variant} size="sm" onClick={onConfirm} disabled={isPending}>
            {isPending ? "Working..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
