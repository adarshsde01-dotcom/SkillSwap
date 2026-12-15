import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  note?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  note,
  confirmLabel = 'Confirm',
  cancelLabel = 'Keep It',
  variant = 'danger',
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              variant === 'danger'
                ? 'bg-[#E5484D]/10 text-[#E5484D]'
                : 'bg-[#5146E5]/10 text-[#5146E5] dark:bg-[#635BFF]/15 dark:text-[#A5B4FC]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-[#171923] dark:text-[#F1F5F9] leading-relaxed">{description}</p>
            {note && (
              <p className="text-xs font-medium text-[#737B8C] dark:text-[#94A3B8] bg-[#F7F8FC] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#23283B] rounded-lg px-3 py-2">
                {note}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-[#E8EAF0] dark:border-[#23283B] text-[#171923] dark:text-[#F1F5F9] hover:bg-[#F7F8FC] dark:hover:bg-[#191D2D] transition-colors whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
              variant === 'danger'
                ? 'bg-[#E5484D] hover:bg-[#D1383D]'
                : 'bg-[#5146E5] hover:bg-[#4338CA]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
