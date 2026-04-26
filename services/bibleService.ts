// 1. On l'importe directement comme un module
// Metro va gérer les 6.6 Mo très bien tout seul
import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const loadBibleData = async () => {
  try {
    return bibleDataRaw;
  } catch (error) {
    console.error("Erreur lors de l'accès aux données Bible:", error);
    throw error;
  }
};

export const FavoriteService = {
  // Sauvegarder un verset
  async toggleFavorite(verseObj: any) {
    const favorites = await this.getFavorites();
    const index = favorites.findIndex((f: any) => f.id === verseObj.id);
    
    if (index > -1) {
      favorites.splice(index, 1); // Retirer si existe déjà
    } else {
      favorites.unshift({ ...verseObj, addedAt: new Date().toISOString() });
    }
    await AsyncStorage.setItem('@bible:bookmarks', JSON.stringify(favorites));
    return favorites;
  },

  async getFavorites() {
    const data = await AsyncStorage.getItem('@bible:bookmarks');
    return data ? JSON.parse(data) : [];
  },

  async saveLastPosition(book: string, chapter: number) {
    await AsyncStorage.setItem('@bible:last_position', JSON.stringify({ book, chapter }));
  }
};