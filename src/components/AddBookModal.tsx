import { useState, useRef } from 'react';
import { X, Book, Image as ImageIcon, Search, Loader2 } from 'lucide-react';
import type { Book as BookType, BookStatus } from '../types';
import { searchBooks, type GoogleBookItem } from '../utils/api';

interface AddBookModalProps {
  onClose: () => void;
  onAdd: (book: Omit<BookType, 'id' | 'dateAdded'>) => void;
}

export function AddBookModal({ onClose, onAdd }: AddBookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [status, setStatus] = useState<BookStatus>('WANT_TO_READ');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GoogleBookItem[]>([]);
  const [showResults, setShowResults] = useState(false);

  // Debounced search
  const debounceTimeout = useRef<number | null>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    
    if (val.trim().length > 2) {
      setIsSearching(true);
      debounceTimeout.current = window.setTimeout(async () => {
        const results = await searchBooks(val);
        setSearchResults(results);
        setShowResults(true);
        setIsSearching(false);
      }, 500);
    } else {
      setSearchResults([]);
      setShowResults(false);
      setIsSearching(false);
    }
  };

  const handleSelectBook = (book: GoogleBookItem) => {
    const { volumeInfo } = book;
    
    setTitle(volumeInfo.title || '');
    setAuthor(volumeInfo.authors ? volumeInfo.authors.join(', ') : '');
    if (volumeInfo.pageCount) {
      setTotalPages(volumeInfo.pageCount.toString());
    }
    
    // Prefer higher quality thumbnail if available, else thumbnail
    const cover = volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:') || 
                  volumeInfo.imageLinks?.smallThumbnail?.replace('http:', 'https:') || '';
    setCoverUrl(cover);
    
    setShowResults(false);
    setSearchQuery(''); // clear search after selection
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || !totalPages) return;

    onAdd({
      title,
      author,
      totalPages: parseInt(totalPages, 10),
      readPages: 0,
      status,
      coverUrl: coverUrl || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--color-background)] rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-[var(--color-border)] shrink-0">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Book className="w-5 h-5 text-[var(--color-muted-foreground)]" />
            Add New Book
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-[var(--color-secondary)] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto w-full p-6 pb-0 flex-1 relative">
          {/* Smart Search Bar */}
          <div className="mb-6 relative z-20">
            <label className="text-sm font-medium text-[var(--color-foreground)] block mb-2">
              Auto-fill from Web (ISBN or Title)
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
              <input 
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="e.g. 9780143127550 or The Martian"
                className="w-full pl-9 pr-10 py-2 bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-lg outline-none transition-all"
              />
              {isSearching && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-[var(--color-muted-foreground)]" />
              )}
            </div>
            
            {/* Search Results Dropdown */}
            {showResults && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] shadow-lg max-h-48 overflow-y-auto z-50">
                {searchResults.map(book => (
                  <button 
                    key={book.id}
                    type="button"
                    onClick={() => handleSelectBook(book)}
                    className="w-full text-left px-4 py-3 border-b border-[var(--color-border)] hover:bg-[var(--color-secondary)] transition-colors flex gap-3 last:border-0"
                  >
                    {book.volumeInfo.imageLinks?.smallThumbnail ? (
                      <img src={book.volumeInfo.imageLinks.smallThumbnail.replace('http:', 'https:')} alt="cover" className="w-8 h-12 object-cover rounded shadow-sm shrink-0" />
                    ) : (
                      <div className="w-8 h-12 bg-[var(--color-secondary)] flex items-center justify-center rounded pt-1 shrink-0">
                        <Book className="w-4 h-4 text-[var(--color-muted-foreground)]" />
                      </div>
                    )}
                    <div className="flex-1 overflow-hidden">
                      <p className="font-medium text-sm text-[var(--color-foreground)] line-clamp-1">{book.volumeInfo.title}</p>
                      <p className="text-xs text-[var(--color-muted-foreground)] line-clamp-1">
                        {book.volumeInfo.authors?.join(', ') || 'Unknown Author'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {showResults && !isSearching && searchResults.length === 0 && searchQuery.length > 2 && (
              <div className="absolute left-0 right-0 mt-1 bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] shadow-lg p-3 text-sm text-center text-[var(--color-muted-foreground)] z-50">
                No books found.
              </div>
            )}
          </div>

          <div className="relative mb-6 z-10">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[var(--color-border)]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[var(--color-background)] px-2 text-[var(--color-muted-foreground)]">
                Or enter manually
              </span>
            </div>
          </div>

          <form id="add-book-form" onSubmit={handleSubmit} className="space-y-4 relative z-10 pb-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--color-foreground)] block">Book Title</label>
              <input 
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Midnight Library"
                className="w-full px-4 py-2 bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-lg outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--color-foreground)] block">Author</label>
              <input 
                required
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Matt Haig"
                className="w-full px-4 py-2 bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-lg outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--color-foreground)] block">Total Pages</label>
                <input 
                  required
                  type="number"
                  min="1"
                  value={totalPages}
                  onChange={(e) => setTotalPages(e.target.value)}
                  placeholder="0"
                  className="w-full px-4 py-2 bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-lg outline-none transition-all"
                />
              </div>
              
              <div className="space-y-2">
                 <label className="text-sm font-medium text-[var(--color-foreground)] block">Status</label>
                 <select 
                   value={status} 
                   onChange={(e) => setStatus(e.target.value as BookStatus)}
                   className="w-full px-4 py-2 bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-lg outline-none transition-all appearance-none"
                 >
                   <option value="WANT_TO_READ">Want to Read</option>
                   <option value="READING">Reading</option>
                   <option value="READ">Completed</option>
                 </select>
              </div>
            </div>

            <div className="space-y-2">
               <label className="text-sm font-medium text-[var(--color-foreground)] flex items-center gap-2">
                 <ImageIcon className="w-4 h-4 text-[var(--color-muted-foreground)]" />
                 Cover Image URL <span className="text-[var(--color-muted-foreground)] font-normal">(Optional)</span>
               </label>
               <input 
                 type="url"
                 value={coverUrl}
                 onChange={(e) => setCoverUrl(e.target.value)}
                 placeholder="https://example.com/cover.jpg"
                 className="w-full px-4 py-2 bg-[var(--color-secondary)] border border-transparent focus:border-[var(--color-ring)] focus:bg-[var(--color-background)] rounded-lg outline-none transition-all"
                 />
            </div>
          </form>
        </div>
        
        <div className="p-6 pt-4 border-t border-[var(--color-border)] shrink-0 flex justify-end gap-3 bg-[var(--color-background)] z-30 relative">
           <button 
             type="button" 
             onClick={onClose}
             className="px-5 py-2 hover:bg-[var(--color-secondary)] rounded-lg font-medium transition-colors"
           >
             Cancel
           </button>
           <button 
             type="submit"
             form="add-book-form"
             className="px-5 py-2 bg-[var(--color-primary)] text-[var(--color-primary-foreground)] rounded-lg font-medium hover:opacity-90 transition-opacity"
           >
             Add Book
           </button>
        </div>
      </div>
    </div>
  );
}
