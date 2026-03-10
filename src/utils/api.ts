export interface GoogleBookVolumeInfo {
  title: string;
  authors?: string[];
  pageCount?: number;
  imageLinks?: {
    thumbnail?: string;
    smallThumbnail?: string;
  };
  industryIdentifiers?: {
    type: string;
    identifier: string;
  }[];
}

export interface GoogleBookItem {
  id: string;
  volumeInfo: GoogleBookVolumeInfo;
}

export interface GoogleBooksResponse {
  items?: GoogleBookItem[];
  totalItems: number;
}

export async function searchBooks(query: string): Promise<GoogleBookItem[]> {
  if (!query.trim()) return [];

  // Determine if query is an ISBN (numbers and possibly hyphens, typical 10 or 13 digits)
  const isIsbn = /^[\d-]{10,17}$/.test(query);
  const searchQuery = isIsbn ? `isbn:${query.replace(/-/g, '')}` : `intitle:${query}`;

  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchQuery)}&maxResults=5`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch from Google Books API');
    }

    const data: GoogleBooksResponse = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('Error searching books:', error);
    return [];
  }
}
