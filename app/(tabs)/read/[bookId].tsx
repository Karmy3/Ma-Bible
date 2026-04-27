import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import { BibleChapter } from '@/type/read';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

const bibleData = bibleDataRaw as BibleChapter;

export default function ReadingScreen({}: any) {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const bookId = params.bookId ? parseInt(params.bookId as string) : 1;
  const chapterId = params.chapterId ? parseInt(params.chapterId as string) : 1;
  

  const [verses, setVerses] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const bibleData = bibleDataRaw as BibleChapter;
  

  //Charger les versets du chapitre uniquement
  useEffect(() => {
    const loadChapter = () => {
      setLoading(true);
      // Filtrage immédiat pour ne pas saturer la RAM
      const chapterContent = bibleData.verses.filter(
        (v: any) => v.book === bookId && v.chapter === chapterId
      );
      setVerses(chapterContent);
      setLoading(false);
    };
    loadChapter();
  }, [bookId, chapterId]);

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
    try {
      const saved = await AsyncStorage.getItem('@bible_favorites');
      let currentFavs = saved ? JSON.parse(saved) : [];
      
      const favId = `${verse.book}-${verse.chapter}-${verse.verse}`;
      const index = currentFavs.findIndex((f: any) => f.id === favId);

      if (index > -1) {
        currentFavs.splice(index, 1);
      } else {
        currentFavs.push({
          ...verse,
          id: favId,
          addedDate: Date.now(),
        });
      }

      await AsyncStorage.setItem('@bible_favorites', JSON.stringify(currentFavs));
      setFavorites([...currentFavs]);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <View style={styles.container}><Text>Chargement...</Text></View>;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header*/}
      <View style={styles.header}>
        {/* BOUTON RETOUR */}
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.bookTitle}>{verses[0]?.book_name} {chapterId}</Text>
          <Text style={styles.subTitle}>Version Louis Segond</Text>
        </View>
        <Ionicons name="bookmark-outline" size={24} color="white" />
      </View>

      {/* Sélecteur de chapitre */}
      <View style={styles.chapterBar}>
        <Text style={styles.chapterNav}>‹ Ch. {chapterId - 1}</Text>
        <Text style={styles.currentChapLabel}>Chapitre {chapterId} / 28</Text>
        <Text style={styles.chapterNav}>Ch. {chapterId + 1} ›</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* TITRE */}
        {verses[0]?.title ? (
          <Text style={styles.mainChapterTitle}>{verses[0].title}</Text>
        ) : (
          // Optionnel : Afficher le nom du livre si pas de titre spécifique
          <Text style={styles.mainChapterTitle}>{verses[0]?.book_name}</Text>
        )}
        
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

      {/* Bouton flottant Aa */}
      <TouchableOpacity style={styles.fab}>
        <Text style={styles.fabText}>Aa</Text>
      </TouchableOpacity>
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
    backgroundColor: '#FDF6E3', // Jaune pâle maquette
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