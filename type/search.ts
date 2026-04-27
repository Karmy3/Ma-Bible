export interface BibleVerse {
  book: number;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface BibleJson {
  verses: BibleVerse[];
}