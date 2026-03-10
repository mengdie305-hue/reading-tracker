import { useState } from 'react';
import { BookCard } from './BookCard';
import type { Book, BookStatus } from '../types';
import { Search } from 'lucide-react';

interface LibraryProps {
  books: Book[];
  onCheckIn: (book: Book) => void;
  onDelete: (book: Book) => void;
  onUpdateStatus: (book: Book, newStatus: Book['status']) => void;
}

export function Library({ books, onCheckIn, onDelete, onUpdateStatus }: LibraryProps) {
  const [activeTab, setActiveTab] = useState<'ALL' | BookStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBooks = books.filter(book => {
    const matchesTab = activeTab === 'ALL' || book.status === activeTab;
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const tabs: { id: 'ALL' | BookStatus, label: string }[] = [
    { id: 'ALL', label: 'All Books' },
    { id: 'READING', label: 'Currently Reading' },
    { id: 'WANT_TO_READ', label: 'Want to Read' },
    { id: 'READ', label: 'Completed' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-foreground)] mb-6">My Library</h1>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto no-scrollbar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'bg-[var(--color-secondary)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
            <input
              type="text"
              placeholder="Search books..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-full text-sm outline-none transition-all"
            />
          </div>
        </div>
      </header>

      {filteredBooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredBooks.map(book => (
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
        <div className="text-center py-20 bg-[var(--color-secondary)] rounded-2xl border border-[var(--color-border)] border-dashed">
          <p className="text-[var(--color-muted-foreground)]">
            {searchQuery ? "No books match your search." : "No books found in this category."}
          </p>
        </div>
      )}
    </div>
  );
}
