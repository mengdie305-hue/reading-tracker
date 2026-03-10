import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Library } from './components/Library';
import { Stats } from './components/Stats';
import { AddBookModal } from './components/AddBookModal';
import { CheckInModal } from './components/CheckInModal';
import { DeleteBookModal } from './components/DeleteBookModal';
import { useReadingData } from './hooks/useReadingData';
import type { Book } from './types';

function App() {
  const [currentTab, setCurrentTab] = useState('reading');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [checkInBook, setCheckInBook] = useState<Book | null>(null);
  const [deleteConfirmBook, setDeleteConfirmBook] = useState<Book | null>(null);
  
  const { books, sessions, addBook, addSession, deleteBook, updateBook } = useReadingData();

  const handleUpdateStatus = (book: Book, status: Book['status']) => {
    updateBook({ ...book, status });
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex w-full">
      <Sidebar currentTab={currentTab} onTabChange={setCurrentTab} />
      
      <main className="flex-1 ml-64 p-8 md:p-12 overflow-y-auto w-full">
        {currentTab === 'reading' && (
          <Dashboard 
            books={books} 
            sessions={sessions} 
            onCheckIn={setCheckInBook} 
            onAddBookClick={() => setIsAddModalOpen(true)}
            onDelete={setDeleteConfirmBook}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
        
        {currentTab === 'library' && (
          <Library 
            books={books} 
            onCheckIn={setCheckInBook}
            onDelete={setDeleteConfirmBook}
            onUpdateStatus={handleUpdateStatus}
          />
        )}

        {currentTab === 'stats' && (
          <Stats 
            books={books}
            sessions={sessions}
          />
        )}
        
        {currentTab === 'settings' && (
          <div className="max-w-5xl mx-auto text-center py-20 animate-in fade-in duration-500">
            <h2 className="text-2xl font-bold text-[var(--color-foreground)] mb-2">Settings</h2>
            <p className="text-[var(--color-muted-foreground)]">Theme preferences coming soon.</p>
          </div>
        )}
      </main>

      {/* Floating Add Book Button */}
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-[var(--color-foreground)] text-[var(--color-background)] rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform font-bold text-2xl z-40"
        aria-label="Add new book"
      >
        +
      </button>

      {/* Modals */}
      {isAddModalOpen && (
        <AddBookModal 
          onClose={() => setIsAddModalOpen(false)} 
          onAdd={addBook}
        />
      )}

      {checkInBook && (
        <CheckInModal
          book={checkInBook}
          onClose={() => setCheckInBook(null)}
          onCheckIn={addSession}
        />
      )}

      {deleteConfirmBook && (
        <DeleteBookModal
          book={deleteConfirmBook}
          onClose={() => setDeleteConfirmBook(null)}
          onConfirm={() => {
            deleteBook(deleteConfirmBook.id);
            setDeleteConfirmBook(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
