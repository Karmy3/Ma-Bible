import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import { BibleChapter } from '@/type/read';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter, useFocusEffect,useNavigation } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

const bibleData = bibleDataRaw as BibleChapter;

export default function ReadingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const navigation = useNavigation();
  
  const bookId = params.bookId ? parseInt(params.bookId as string) : 1;
  const chapterId = params.chapterId ? parseInt(params.chapterId as string) : 1;

  const [verses, setVerses] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. CALCUL DYNAMIQUE DES INFOS DU LIVRE
  const currentBook = useMemo(() => {
    const bId = Number(bookId);
    const bookVerses = bibleData.verses.filter(v => v.book === bId);
    if (bookVerses.length === 0) return null;

    return {
      name: bookVerses[0].book_name,
      maxChapter: Math.max(...bookVerses.map(v => v.chapter))
    };
  }, [bookId]);

  // 2. SAUVEGARDE AUTOMATIQUE (DYNAMIQUE)
  useEffect(() => {
    const syncProgress = async () => {
      if (currentBook && bookId && chapterId) {
        const position = {
          bookId: bookId.toString(),
          bookName: currentBook.name,
          chapterNum: chapterId.toString(),
          totalChapters: currentBook.maxChapter
        };
        try {
          await AsyncStorage.setItem('@bible:last_position', JSON.stringify(position));
          console.log(`Sauvegardé : ${currentBook.name} ${chapterId}`);
        } catch (error) {
          console.error("Erreur AsyncStorage:", error);
        }
      }
    };
    syncProgress();
  }, [bookId, chapterId, currentBook]);

  // 3. CHARGEMENT DES VERSETS
  useEffect(() => {
    setLoading(true);
    const chapterContent = bibleData.verses.filter(
      (v: any) => v.book === bookId && v.chapter === chapterId
    );
    setVerses(chapterContent);
    setLoading(false);
  }, [bookId, chapterId]);

  // 4. FAVORIS
  const loadFavorites = async () => {
    const saved = await AsyncStorage.getItem('@bible_favorites');
    setFavorites(saved ? JSON.parse(saved) : []);
  };

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const handleToggleFavorite = async (verse: any) => {
    const favId = `${verse.book}-${verse.chapter}-${verse.verse}`;
    let currentFavs = [...favorites];
    const index = currentFavs.findIndex((f: any) => f.id === favId);

    if (index > -1) {
      currentFavs.splice(index, 1);
    } else {
      currentFavs.push({ ...verse, id: favId, addedDate: Date.now() });
    }

    await AsyncStorage.setItem('@bible_favorites', JSON.stringify(currentFavs));
    setFavorites(currentFavs);
  };

  if (loading || !currentBook) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#8b4513" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            router.replace('/(tabs)'); 
          }
        }}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.bookTitle}>{currentBook.name} {chapterId}</Text>
          <Text style={styles.subTitle}>Version Louis Segond</Text>
        </View>
        <Ionicons name="bookmark-outline" size={24} color="white" />
      </View>

      <View style={styles.chapterBar}>
        <Text style={styles.chapterNav}>‹ Ch. {chapterId - 1}</Text>
        <Text style={styles.currentChapLabel}>Chapitre {chapterId} / {currentBook.maxChapter}</Text>
        <Text style={styles.chapterNav}>Ch. {chapterId + 1} ›</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainChapterTitle}>{verses[0]?.title || currentBook.name}</Text>
        
        {verses.map((v, index) => {
          const isFav = favorites.some(f => f.id === `${v.book}-${v.chapter}-${v.verse}`);
          return (
            <TouchableOpacity 
              key={index} 
              onPress={() => handleToggleFavorite(v)}
              style={[styles.verseContainer, isFav && styles.favoriteHighlight]}
            >
              <Text style={styles.verseText}>
                <Text style={styles.verseNumber}>{v.verse} </Text>
                {v.text.replace('¶ ', '')}
              </Text>
              {isFav && <Ionicons name="bookmark" size={14} color="#a4480a" style={styles.favIcon} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F1E6' },
  header: { 
    backgroundColor: '#8b4513', 
    paddingHorizontal: 20, 
    paddingBottom: 10, 
    paddingTop: 70,
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between' 
  },
  headerTitleContainer: { alignItems: 'center' },
  bookTitle: { color: 'white', fontSize: 22, fontWeight: 'bold', fontFamily: 'serif' },
  subTitle: { color: '#E0C9A6', fontSize: 12 },
  chapterBar: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    padding: 12, 
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderColor: '#EEE'
  },
  chapterNav: { color: '#8b4513', fontWeight: '600' },
  currentChapLabel: { fontWeight: 'bold', color: '#333' },
  scrollContent: { padding: 20 },
  mainChapterTitle: { 
    fontSize: 28, 
    fontFamily: 'serif', 
    color: '#8b4513', 
    fontWeight: 'bold', 
    marginBottom: 20 
  },
  verseContainer: { 
    flexDirection: 'row',
    marginBottom: 15, 
    padding: 10,
    borderRadius: 8
  },
  favoriteHighlight: { 
    backgroundColor: '#FDF6E3',
    
    borderWidth: 1,
    borderColor: '#F0E3BC'
  },
  verseNumber: { fontWeight: 'bold', color: '#A4480A', marginRight: 10 },
  verseText: { fontSize: 18, lineHeight: 28, color: '#333', fontFamily: 'serif', flex: 1 },
  favIcon: { marginLeft: 5, alignSelf: 'center' },
  fab: { 
    position: 'absolute', 
    right: 20, 
    bottom: 30, 
    backgroundColor: '#8b4513', 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 5 
  },
  fabText: { color: 'white', fontSize: 20, fontWeight: 'bold' }
});