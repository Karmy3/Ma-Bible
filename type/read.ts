export interface BibleBook {
  book: number;
  name: string;
  isOld: boolean;
}

export interface BibleChapter {
  verses: Array<{
    book: number;
    book_name: string;
    chapter: number;
    verse: number;
    text: string;
  }>;
}
