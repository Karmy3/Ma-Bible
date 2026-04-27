import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from 'expo-router';
import { Avatar } from "react-native-elements";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router'; // ou '@react-navigation/native'
import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import { BibleChapter } from '@/type/read';
import { LastRead } from '@/type/home';

export default function HomeScreen() {
  const router = useRouter();

  // --- ÉTAT (STATE) ---
  const [stats, setStats] = useState({ favorites: 0, daysRead: 0, progress: "0%" });
  useFocusEffect(
    useCallback(() => {
      const calculateStats = async () => {
        try {
          // 1. Calcul des Favoris (déjà fait, on récupère la longueur du tableau)
          const favsRaw = await AsyncStorage.getItem('@bible_favorites');
          const favoritesCount = favsRaw ? JSON.parse(favsRaw).length : 0;

          // 2. Calcul du Progrès (Basé sur le nombre de chapitres lus enregistrés)
          const readHistoryRaw = await AsyncStorage.getItem('@bible:read_history');
          const readHistory = readHistoryRaw ? JSON.parse(readHistoryRaw) : [];
          /*
            Si on lit Genèse 1, on a $1 / 1189 \approx 0.08\%$.
            Si on list toute la Genèse (50 chapitres), on a $50 / 1189 \approx 4.2\%$.
          */
          // La Bible Segond contient 1189 chapitres au total
          const totalChapters = 1189;
          const chaptersReadCount = readHistory.length;
          const progressPercentage = ((chaptersReadCount / totalChapters) * 100).toFixed(1);

          // 3. Calcul des Jours lus (Basé sur les dates de connexion uniques)
          //L'historique des jours augmente de 1 chaque fois qu'on change de jour calendaire.
          const daysHistoryRaw = await AsyncStorage.getItem('@bible:days_history');
          const daysHistory = daysHistoryRaw ? JSON.parse(daysHistoryRaw) : [];

          setStats({
            favorites: favoritesCount,
            daysRead: daysHistory.length,
            progress: `${progressPercentage}%`
          });
        } catch (e) {
          console.error("Erreur calcul stats", e);
        }
      };

      calculateStats();
    }, [])
  );

  const dailyVerse = useMemo(() => {
    const data = bibleDataRaw as BibleChapter;
    const verses = data.verses;
    
    // On génère l'index basé sur la date
    const daysSinceEpoch = Math.floor(Date.now() / 86400000);
    const index = daysSinceEpoch % verses.length;
    
    return verses[index];
  }, []); // Ne change qu'une fois par jour (au rechargement)

  // --- LOGIQUE DYNAMIQUE (MEMO) ---
  // On calcule le nombre de livres par testament une seule fois
  const bibleMeta = useMemo(() => {
    const data = bibleDataRaw as BibleChapter;
    const booksAT = new Set();
    const booksNT = new Set();

    data.verses.forEach((v) => {
      if (v.book <= 39) booksAT.add(v.book);
      else booksNT.add(v.book);
    });

    return { atCount: booksAT.size, ntCount: booksNT.size };
  }, []);

  const [lastRead, setLastRead] = useState<LastRead>({
    bookId: "1",
    bookName: "Genèse",
    chapterNum: "1",
    totalChapters: 50,
    chapterTitle: "La Création"
  });

  useFocusEffect(
    useCallback(() => {
      const loadLastPosition = async () => {
        try {
          const savedPosition = await AsyncStorage.getItem('@bible:last_position');
          if (savedPosition) {
            setLastRead(JSON.parse(savedPosition));
          }
        } catch (e) {
          console.error("Erreur de rafraîchissement", e);
        }
      };

     loadLastPosition();

      return () => {
        // console.log("L'écran d'accueil a perdu le focus");
      };
    }, [])
  );

  // --- CHARGEMENT DES DONNÉES (STORAGE) ---
  useEffect(() => {
    const loadData = async () => {
      try {
        const favsRaw = await AsyncStorage.getItem('@bible:bookmarks');
        if (favsRaw) {
          const favsArray = JSON.parse(favsRaw);
          setStats(prev => ({ ...prev, favorites: favsArray.length }));
        }
      } catch (e) {
        console.error("Erreur lors du chargement des données", e);
      }
    };
    loadData();
  }, []);

  return (
    <SafeAreaView style={styles.main}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.titleHeader}>Ma Bible</Text>
        <Text style={styles.versionText}>Version Louis Segond 1910</Text>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        
        {/* SECTION : VERSET DU JOUR */}
        <TouchableOpacity 
          style={styles.containerVerseOfTheDay}
          onPress={() => router.push({ 
            pathname: "/(tabs)/read/[bookId]", 
            params: { 
              bookId: dailyVerse.book.toString(), 
              chapterId: dailyVerse.chapter.toString(),
              verseId: dailyVerse.verse.toString()
            }
          })}
        >
          <Text style={styles.titleSectionCard}>Verset du jour</Text>
          
          {/* Affichage dynamique du texte */}
          <Text style={styles.textVerse}>
            "{dailyVerse.text.trim()}"
          </Text>
          
          {/* Affichage dynamique de la référence */}
          <Text style={styles.textReference}>
            {dailyVerse.book_name} {dailyVerse.chapter}:{dailyVerse.verse}
          </Text>
        </TouchableOpacity>

        {/* SECTION : CONTINUER LA LECTURE */}
        <Text style={styles.titleSection}>Continuer la lecture</Text>
        <TouchableOpacity 
          style={styles.containerReading}
          onPress={() => router.push({ 
            pathname: "/(tabs)/read/[bookId]", 
            params: { 
              bookId: lastRead?.bookId?.toString() || "1", 
              chapterId: lastRead?.chapterNum?.toString() || "1" 
            } 
          })}
        >
          <Avatar 
            rounded 
            title={lastRead.bookName.substring(0, 2)} 
            containerStyle={{ backgroundColor: '#8b4513' }} 
            size={45} 
          />
          <View style={styles.textContinuation}>
            <Text style={styles.bookTitle}>{lastRead.bookName} {lastRead.chapterNum}</Text>
            <Text style={styles.subTitle}>
              {lastRead?.chapterTitle ? lastRead.chapterTitle : lastRead?.bookName}
            </Text>
            <Text style={styles.chapterInfo}>Chapitre {lastRead.chapterNum} / {lastRead.totalChapters}</Text>
          </View>
        </TouchableOpacity>

        {/* SECTION : ACCÈS RAPIDE (DYNAMIQUE) */}
        <Text style={styles.titleSection}>Accès rapide</Text>
        <View style={styles.row}>
          <TouchableOpacity 
            style={styles.testamentCard}
            onPress={() => router.push({ pathname: "/(tabs)/read", params: { filter: 'AT' }})}
          >
            <Text style={styles.cardTitle}>Ancien Testament</Text>
            <Text style={styles.cardSubtitle}>{bibleMeta.atCount} livres</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.testamentCard, { backgroundColor: '#A45A2A' }]}
            onPress={() => router.push({ pathname: "/(tabs)/read", params: { filter: 'NT' }})}
          >
            <Text style={styles.cardTitle}>Nouveau Testament</Text>
            <Text style={styles.cardSubtitle}>{bibleMeta.ntCount} livres</Text>
          </TouchableOpacity>
        </View>

        {/* SECTION : STATISTIQUES */}
        <View style={styles.containerStats}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.favorites}</Text>
            <Text style={styles.statLabel}>Favoris</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.daysRead}</Text>
            <Text style={styles.statLabel}>Jours lus</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.progress}</Text>
            <Text style={styles.statLabel}>Progression</Text>
          </View>
        </View>

        {/* Petit espace en bas pour le scroll */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, backgroundColor: '#FDF8F2' },
  header: { 
    backgroundColor: '#8b4513', 
    paddingBottom: 30, 
    paddingTop: 20, 
    alignItems: 'center' 
  },
  titleHeader: { fontSize: 32, fontWeight: 'bold', color: 'white', fontFamily: 'serif' },
  versionText: { color: '#FFDAB9', fontSize: 14, marginTop: 5 },
  
  body: { flex: 1, paddingHorizontal: 20 },
  
  titleSection: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 25, marginBottom: 12 },
  
  // Cartes blanches
  containerVerseOfTheDay: {
    marginTop: 20,
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E0C9A6',
  },
  containerReading: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    borderWidth: 1,
    
    borderColor: '#E0C9A6',
  },
  
  // Textes internes
  titleSectionCard: { fontSize: 16, fontWeight: 'bold', color: '#8b4513', marginBottom: 10 },
  textVerse: { fontSize: 15, fontStyle: 'italic', color: '#555', lineHeight: 22 },
  textReference: { fontSize: 14, color: '#8b4513', marginTop: 10, fontWeight: 'bold' },
  
  textContinuation: { marginLeft: 15 },
  bookTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  subTitle: { fontSize: 13, color: '#999' },
  chapterInfo: { fontSize: 12, color: '#8b4513', fontWeight: 'bold', marginTop: 2 },

  // Testaments
  row: { flexDirection: 'row', gap: 15 },
  testamentCard: {
    flex: 1,
    backgroundColor: '#8b4513',
    paddingVertical: 25,
    borderRadius: 20,
    alignItems: 'center',
  },
  cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  cardSubtitle: { color: '#FFDAB9', fontSize: 13, marginTop: 4 },

  // Stats
  containerStats: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 20,
    marginTop: 20,
    paddingVertical: 20,
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: '#E0C9A6',
  },
  statBox: { alignItems: 'center' },
  statValue: { color: '#8b4513', fontWeight: 'bold', fontSize: 24 },
  statLabel: { color: '#999', fontSize: 13 },
});