export interface Favorite {
  id: string;
  book: number;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
  addedDate: number;
  category?: string;
}