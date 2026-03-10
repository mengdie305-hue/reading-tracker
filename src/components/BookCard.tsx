import type { Book } from '../types';
import { Book as BookIcon, CheckCircle, Clock, Trash2 } from 'lucide-react';

interface BookCardProps {
  book: Book;
  onCheckIn?: (book: Book) => void;
  onClick?: (book: Book) => void;
  onDelete?: (book: Book) => void;
  onUpdateStatus?: (book: Book, newStatus: Book['status']) => void;
}

export function BookCard({ book, onCheckIn, onClick, onDelete, onUpdateStatus }: BookCardProps) {
  const isReading = book.status === 'READING';
  const progressPercent = Math.round((book.readPages / book.totalPages) * 100);

  return (
    <div 
      className="group bg-[var(--color-card)] rounded-xl border border-[var(--color-border)] p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col h-full relative"
      onClick={() => onClick && onClick(book)}
    >
      <div className="flex gap-4 mb-4 flex-1">
        <div className="w-20 h-28 bg-[var(--color-secondary)] rounded-md flex-shrink-0 flex items-center justify-center overflow-hidden border border-[var(--color-border)] relative group-hover:opacity-90 transition-opacity">
          {book.coverUrl ? (
            <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
          ) : (
            <BookIcon className="w-8 h-8 text-[var(--color-muted-foreground)]" />
          )}
        </div>
        
        <div className="flex flex-col flex-1 relative">
          {onDelete && (
             <button
               onClick={(e) => {
                 e.stopPropagation();
                 onDelete(book);
               }}
               className="absolute top-0 right-0 p-1.5 text-[var(--color-muted-foreground)] hover:text-red-500 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover:opacity-100"
               aria-label="Delete book"
             >
               <Trash2 className="w-4 h-4" />
             </button>
          )}

          <h3 className="font-semibold text-[var(--color-foreground)] line-clamp-2 leading-tight mb-1 pr-6">
            {book.title}
          </h3>
          <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-1 mb-2">
            {book.author}
          </p>
          
          <div className="mt-auto">
            {book.status === 'READ' ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                <CheckCircle className="w-3 h-3" />
                Completed
              </span>
            ) : book.status === 'WANT_TO_READ' ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-muted-foreground)] bg-[var(--color-secondary)] px-2 py-1 rounded-full">
                <Clock className="w-3 h-3" />
                Want to read
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                <BookIcon className="w-3 h-3" />
                Reading
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-2 mt-auto">
        <div className="flex justify-between text-xs text-[var(--color-muted-foreground)]">
          <span>{book.readPages} / {book.totalPages} pages</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-2 bg-[var(--color-secondary)] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[var(--color-foreground)] transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {isReading && onCheckIn && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onCheckIn(book);
          }}
          className="mt-4 w-full py-2 bg-[var(--color-primary)] text-[var(--color-primary-foreground)] rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Check In
        </button>
      )}

      {book.status === 'WANT_TO_READ' && onUpdateStatus && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onUpdateStatus(book, 'READING');
          }}
          className="mt-4 w-full py-2 bg-[var(--color-secondary)] text-[var(--color-foreground)] border border-[var(--color-border)] rounded-lg text-sm font-medium hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-foreground)] hover:border-[var(--color-primary)] transition-colors"
        >
          Start Reading
        </button>
      )}
    </div>
  );
}
