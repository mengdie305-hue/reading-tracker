export type BookStatus = 'WANT_TO_READ' | 'READING' | 'READ';

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string; // Optional cover image URL or base64
  totalPages: number;
  readPages: number;
  status: BookStatus;
  dateAdded: string; // ISO string
  dateCompleted?: string; // ISO string
}

export interface ReadingSession {
  id: string;
  bookId: string;
  date: string; // ISO string
  pagesRead: number;
  durationMinutes: number;
}

export interface YearlyStats {
  year: number;
  totalBooksRead: number;
  totalPagesRead: number;
  totalDurationMinutes: number;
}
