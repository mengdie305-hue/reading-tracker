import { BookCard } from './BookCard';
import type { Book, ReadingSession } from '../types';
import { BookOpen, TrendingUp, Clock } from 'lucide-react';
import { startOfMonth, isSameMonth, parseISO } from 'date-fns';

interface DashboardProps {
  books: Book[];
  sessions: ReadingSession[];
  onCheckIn: (book: Book) => void;
  onAddBookClick: () => void;
  onDelete: (book: Book) => void;
  onUpdateStatus: (book: Book, newStatus: Book['status']) => void;
}

export function Dashboard({ books, sessions, onCheckIn, onAddBookClick, onDelete, onUpdateStatus }: DashboardProps) {
  const readingBooks = books.filter(b => b.status === 'READING');
  
  // Basic stats calc
  const thisMonth = startOfMonth(new Date());
  const monthSessions = sessions.filter(s => isSameMonth(parseISO(s.date), thisMonth));
  
  const pagesThisMonth = monthSessions.reduce((sum, s) => sum + s.pagesRead, 0);
  const minutesThisMonth = monthSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const hoursThisMonth = Math.round((minutesThisMonth / 60) * 10) / 10;

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-foreground)]">Dashboard</h1>
          <p className="text-[var(--color-muted-foreground)] mt-1">Welcome back, let's track some reading.</p>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] shadow-sm flex items-center gap-4 group hover:border-[var(--color-foreground)] transition-colors">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
             <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-muted-foreground)]">Currently Reading</p>
            <p className="text-2xl font-bold text-[var(--color-foreground)]">{readingBooks.length}</p>
          </div>
        </div>

        <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] shadow-sm flex items-center gap-4 group hover:border-[var(--color-foreground)] transition-colors">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
             <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-muted-foreground)]">Pages This Month</p>
            <p className="text-2xl font-bold text-[var(--color-foreground)]">{pagesThisMonth}</p>
          </div>
        </div>

        <div className="bg-[var(--color-card)] p-6 rounded-2xl border border-[var(--color-border)] shadow-sm flex items-center gap-4 group hover:border-[var(--color-foreground)] transition-colors">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
             <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-muted-foreground)]">Hours This Month</p>
            <p className="text-2xl font-bold text-[var(--color-foreground)]">{hoursThisMonth}h</p>
          </div>
        </div>
      </div>

      {/* Currently Reading */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-[var(--color-foreground)]">Currently Reading</h2>
          {books.length === 0 && (
            <button 
              onClick={onAddBookClick}
              className="text-sm font-medium bg-[var(--color-primary)] text-[var(--color-primary-foreground)] px-4 py-2 rounded-lg hover:opacity-90"
            >
              Add your first book
            </button>
          )}
        </div>
        
        {readingBooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {readingBooks.map(book => (
              <BookCard 
                key={book.id} 
                book={book} 
                onCheckIn={onCheckIn}
                onDelete={onDelete}
                onUpdateStatus={onUpdateStatus}
              />
            ))}
          </div>
        ) : (
          books.length > 0 && (
             <div className="text-center py-12 bg-[var(--color-secondary)] rounded-2xl border border-[var(--color-border)] border-dashed">
               <BookOpen className="w-12 h-12 text-[var(--color-muted-foreground)] mx-auto mb-3 opacity-50" />
               <p className="text-[var(--color-muted-foreground)] mb-4">You aren't reading any books right now.</p>
               <button 
                onClick={onAddBookClick}
                className="text-sm font-medium bg-[var(--color-primary)] text-[var(--color-primary-foreground)] px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
               >
                 Start a new book
               </button>
             </div>
          )
        )}
      </section>
    </div>
  );
}
