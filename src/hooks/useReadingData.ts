import type { Book, ReadingSession } from '../types';
import { useLocalStorage } from './useLocalStorage';

export function useReadingData() {
  const [books, setBooks] = useLocalStorage<Book[]>('reading-tracker-books', []);
  const [sessions, setSessions] = useLocalStorage<ReadingSession[]>('reading-tracker-sessions', []);

  const addBook = (book: Omit<Book, 'id' | 'dateAdded'>) => {
    const newBook: Book = {
      ...book,
      id: crypto.randomUUID(),
      dateAdded: new Date().toISOString(),
    };
    setBooks([...books, newBook]);
    return newBook;
  };

  const updateBook = (updatedBook: Book) => {
    setBooks(books.map(b => b.id === updatedBook.id ? updatedBook : b));
  };

  const deleteBook = (id: string) => {
    setBooks(books.filter(b => b.id !== id));
    // Also delete associated sessions
    setSessions(sessions.filter(s => s.bookId !== id));
  };

  const addSession = (session: Omit<ReadingSession, 'id'>) => {
    const newSession: ReadingSession = {
      ...session,
      id: crypto.randomUUID(),
    };
    
    // Update book progress
    const book = books.find(b => b.id === session.bookId);
    if (book) {
      const newReadPages = Math.min(book.readPages + session.pagesRead, book.totalPages);
      const isCompleted = newReadPages === book.totalPages;
      
      updateBook({
        ...book,
        readPages: newReadPages,
        status: isCompleted ? 'READ' : 'READING',
        dateCompleted: isCompleted && !book.dateCompleted ? new Date().toISOString() : book.dateCompleted
      });
    }

    setSessions([...sessions, newSession]);
    return newSession;
  };

  return {
    books,
    sessions,
    addBook,
    updateBook,
    deleteBook,
    addSession,
  };
}
