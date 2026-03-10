import { X, AlertTriangle } from 'lucide-react';
import type { Book } from '../types';

interface DeleteBookModalProps {
  book: Book;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteBookModal({ book, onClose, onConfirm }: DeleteBookModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--color-background)] rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-[var(--color-border)]">
          <h2 className="text-xl font-bold flex items-center gap-2 text-red-500">
            <AlertTriangle className="w-5 h-5" />
            Delete Book
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-[var(--color-secondary)] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-[var(--color-foreground)] mb-1">
            Are you sure you want to delete <strong>{book.title}</strong>?
          </p>
          <p className="text-sm text-[var(--color-muted-foreground)] mb-6">
            This action cannot be undone and will remove all reading sessions associated with this book.
          </p>

          <div className="flex justify-end gap-3">
            <button 
              onClick={onClose}
              className="px-5 py-2 hover:bg-[var(--color-secondary)] rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={onConfirm}
              className="px-5 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
