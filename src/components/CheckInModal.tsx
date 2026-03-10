import { useState, useEffect } from 'react';
import { X, BookOpen, Play, Square, CheckCircle2 } from 'lucide-react';
import type { Book, ReadingSession } from '../types';

interface CheckInModalProps {
  book: Book;
  onClose: () => void;
  onCheckIn: (session: Omit<ReadingSession, 'id'>) => void;
}

type CheckInStep = 'INITIAL' | 'READING' | 'FINISHED';

export function CheckInModal({ book, onClose, onCheckIn }: CheckInModalProps) {
  const [step, setStep] = useState<CheckInStep>('INITIAL');
  
  // State for Step 1
  const [startPage, setStartPage] = useState(book.readPages.toString());
  
  // State for Step 2
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  // State for Step 3
  const [endPage, setEndPage] = useState('');

  // Timer logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (step === 'READING' && startTime) {
      interval = setInterval(() => {
        setElapsedSeconds(Math.floor((new Date().getTime() - startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, startTime]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleStartReading = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startPage || parseInt(startPage) < 0 || parseInt(startPage) > book.totalPages) return;
    setStartTime(new Date());
    setStep('READING');
  };

  const handleFinishReading = () => {
    setEndPage(startPage); // Default to start page to prevent negative reads initially
    setStep('FINISHED');
  };

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    const start = parseInt(startPage, 10);
    const end = parseInt(endPage, 10);
    
    if (isNaN(start) || isNaN(end) || end < start || end > book.totalPages) return;

    const pagesRead = end - start;
    // Calculate final duration minutes, ensuring at least 1 minute is logged if any time passed
    const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

    onCheckIn({
      bookId: book.id,
      date: (startTime || new Date()).toISOString(),
      pagesRead,
      durationMinutes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--color-background)] rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-[var(--color-border)]">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              {step === 'INITIAL' && 'Ready to Read?'}
              {step === 'READING' && 'Reading in Progress'}
              {step === 'FINISHED' && 'Log Session'}
            </h2>
            <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-1 mt-1">
              {book.title}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-[var(--color-secondary)] rounded-full transition-colors self-start"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'INITIAL' && (
          <form onSubmit={handleStartReading} className="p-6 space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-[var(--color-foreground)] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[var(--color-muted-foreground)]" />
                Current Page
              </label>
              <input 
                required
                type="number"
                min="0"
                max={book.totalPages}
                value={startPage}
                onChange={(e) => setStartPage(e.target.value)}
                className="w-full px-4 py-3 text-2xl text-center bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-xl outline-none transition-all font-semibold"
              />
              <p className="text-xs text-[var(--color-muted-foreground)] text-center">
                Out of {book.totalPages} pages
              </p>
            </div>

            <button 
              type="submit"
              className="w-full py-3 bg-[var(--color-primary)] text-[var(--color-primary-foreground)] rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" />
              Start Timer
            </button>
          </form>
        )}

        {step === 'READING' && (
          <div className="p-8 space-y-8 flex flex-col items-center">
            <div className="text-6xl font-bold tracking-tighter text-[var(--color-foreground)] font-mono">
              {formatTime(elapsedSeconds)}
            </div>
            
            <p className="text-sm text-[var(--color-muted-foreground)] flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Started on page {startPage}
            </p>

            <button 
              onClick={handleFinishReading}
              className="w-full py-4 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-colors border border-red-100 flex items-center justify-center gap-2 text-lg group"
            >
              <Square className="w-5 h-5 fill-current group-hover:scale-95 transition-transform" />
              Finish Reading
            </button>
          </div>
        )}

        {step === 'FINISHED' && (
          <form onSubmit={handleSaveSession} className="p-6 space-y-6">
            <div className="bg-[var(--color-secondary)] rounded-xl p-4 flex justify-between items-center sm:text-sm">
               <div className="flex flex-col items-center gap-1 flex-1 border-r border-[var(--color-border)]">
                 <span className="text-[var(--color-muted-foreground)] text-xs font-medium uppercase tracking-wider">Start</span>
                 <span className="font-bold text-lg">{startPage}</span>
               </div>
               <div className="flex flex-col items-center gap-1 flex-1">
                 <span className="text-[var(--color-muted-foreground)] text-xs font-medium uppercase tracking-wider">Time</span>
                 <span className="font-bold text-lg">{formatTime(elapsedSeconds)}</span>
               </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-[var(--color-foreground)] flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[var(--color-muted-foreground)]" />
                  Ending Page
                </span>
                <button
                  type="button"
                  onClick={() => setEndPage(book.totalPages.toString())}
                  className="text-xs text-[var(--color-primary)] font-medium hover:underline focus:outline-none"
                >
                  Auto-fill to finish
                </button>
              </label>
              <input 
                required
                type="number"
                min={startPage}
                max={book.totalPages}
                value={endPage}
                onChange={(e) => setEndPage(e.target.value)}
                placeholder={startPage}
                className="w-full px-4 py-3 text-2xl text-center bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-xl outline-none transition-all font-semibold"
              />
              
              {endPage && parseInt(endPage) >= parseInt(startPage) && (
                <p className="text-sm text-center font-medium text-green-600 bg-green-50 py-2 rounded-lg">
                  You read {parseInt(endPage) - parseInt(startPage)} pages today!
                </p>
              )}
            </div>

            <button 
              type="submit"
              className="w-full py-3 bg-[var(--color-primary)] text-[var(--color-primary-foreground)] rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              Save Session
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
