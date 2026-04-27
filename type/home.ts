export interface BibleData {
  metadata: {
    name: string;
    description?: string;
  };
  verses: any[];
}
export interface LastRead {
  bookId: string;
  bookName: string;
  chapterNum: string;
  totalChapters: number;
  chapterTitle?: string | null; 
}