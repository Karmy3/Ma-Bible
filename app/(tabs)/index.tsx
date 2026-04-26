import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { loadBibleData } from "@/services/bibleService";
import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from "react-native";
import { Avatar as AvatarElement } from "react-native-elements";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BibleData } from "@/type/home";

export default function HomeScreen() {
  const [version, setVersion] = useState("...");
  const [stats, setStats] = useState({ favorites: 0, daysRead: 45, progress: "8%" });
  const [lastRead, setLastRead] = useState({ book: "Matthieu", chapter: 5, totalChapters: 28 });

  useEffect(() => {
    async function loadDashboardData() {
      try {
        // 1. Récupérer la version de la Bible
        const bibleData = await loadBibleData() as BibleData;
        setVersion(bibleData.metadata.name);

        // 2. Récupérer le nombre de favoris (depuis AsyncStorage)
        const favsRaw = await AsyncStorage.getItem('@bible:bookmarks');
        if (favsRaw) {
          const favsArray = JSON.parse(favsRaw);
          setStats(prev => ({ ...prev, favorites: favsArray.length }));
        }

        // 3. Récupérer la dernière lecture
        const lastPosRaw = await AsyncStorage.getItem('@bible:last_position');
        if (lastPosRaw) {
          const lastPos = JSON.parse(lastPosRaw);
          setLastRead({
            book: lastPos.bookName,
            chapter: lastPos.chapterNum,
            totalChapters: lastPos.totalChapters || 28
          });
        }
      } catch (e) {
        console.error("Erreur chargement stats", e);
      }
    }
    
    loadDashboardData();
  }, []);

  return (
    <SafeAreaView style={styles.main}>
      {/* Header avec la couleur Marron de ta maquette */}
      <ThemedView style={styles.header}>
        <ThemedText style={styles.titleHeader}>Ma Bible</ThemedText>
        <ThemedText style={styles.versionText}>Version {version}</ThemedText>
      </ThemedView>

      <ThemedView style={styles.body}>
        {/* Verset du jour */}
        <ThemedView style={styles.containerVerseOfTheDay}>
          <ThemedText style={styles.titleVerseOfTheDay}>Verset du jour</ThemedText>
          <ThemedText style={styles.textVerseOfTheDay}>
            "Car Dieu a tant aimé le monde qu'il a donné son Fils unique..."
          </ThemedText>
          <ThemedText style={styles.textVerseOfTheDayReference}>Jean 3:16</ThemedText>
        </ThemedView>

        {/* Continuer la lecture (Dynamique) */}
        <ThemedView style={styles.containerContinuation}>
          <ThemedText style={styles.titleReading}>Continuer la lecture</ThemedText>
          <ThemedView style={styles.containerReading}>
            <View style={styles.avatarContinuation}>
              <AvatarElement 
                rounded 
                title={lastRead.book.substring(0, 2)} 
                containerStyle={{ backgroundColor: '#8b4513' }} 
                size={40} 
              />
            </View>
            <ThemedView style={styles.textContinuation}>
              <ThemedText style={styles.titleVerse}>{lastRead.book} {lastRead.chapter}</ThemedText>
              <ThemedText style={styles.textTitle}>Dernière lecture</ThemedText>
              <ThemedText style={styles.textChapter}>Chapitre {lastRead.chapter}/{lastRead.totalChapters}</ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* Accès Rapide */}
        <ThemedView style={styles.containerTestament}>
          <ThemedText style={styles.titleTestament}>Accès rapide</ThemedText>
          <View style={styles.row}>
             <View style={styles.testamentCard}>
                <ThemedText style={styles.cardTitle}>Ancien</ThemedText>
                <ThemedText style={styles.cardSubtitle}>39 livres</ThemedText>
             </View>
             <View style={styles.testamentCard}>
                <ThemedText style={styles.cardTitle}>Nouveau</ThemedText>
                <ThemedText style={styles.cardSubtitle}>27 livres</ThemedText>
             </View>
          </View>
        </ThemedView>

        {/* Statistiques */}
        <ThemedView style={styles.conatinerStats}>
          <StatBox label="Favoris" value={stats.favorites} />
          <StatBox label="Jours lus" value={stats.daysRead} />
          <StatBox label="Progression" value={stats.progress} />
        </ThemedView>
      </ThemedView>
    </SafeAreaView>
  );
}

// Composant interne pour les stats
function StatBox({ label, value }: { label: string, value: any }) {
  return (
    <ThemedView style={styles.statBox}>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, backgroundColor: '#FDF8F2' },
  header: { backgroundColor: '#8b4513', paddingBottom: 10, paddingTop: 70, alignItems: 'center' },
  titleHeader: { fontSize: 24, fontWeight: 'bold', color: 'white', fontFamily: 'Georgia' },
  versionText: { color: '#FFDAB9', fontSize: 12 },
  body: { flex: 1, paddingHorizontal: 20 },
  containerVerseOfTheDay: {
    marginTop: 15,
    padding: 20,
    borderRadius: 15,
    backgroundColor: 'white',
    elevation: 3, // Ombre sur Android
    shadowColor: '#000', // Ombre sur iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  titleVerseOfTheDay: { fontSize: 16, fontWeight: 'bold', color: '#8b4513', marginBottom: 10 },
  textVerseOfTheDay: { fontSize: 14, fontStyle: 'italic', color: '#444', lineHeight: 20 },
  textVerseOfTheDayReference: { fontSize: 13, color: '#8b4513', marginTop: 10, fontWeight: '600' },
  containerContinuation: { marginTop: 15 },
  containerReading: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 15,
    backgroundColor: 'white',
    alignItems: 'center',
    elevation: 3, // Ombre sur Android
    shadowColor: '#000', // Ombre sur iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  titleReading: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  avatarContinuation: { marginRight: 15 },
  textContinuation: { flex: 1 },
  titleVerse: { fontSize: 16, fontWeight: 'bold' },
  textTitle: { color: '#666', fontSize: 13 },
  textChapter: { fontSize: 12, color: '#8b4513', fontWeight: 'bold' },
  containerTestament: { marginTop: 15 },
  titleTestament: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  row: { flexDirection: 'row', gap: 15 },
  testamentCard: {
    flex: 1,
    backgroundColor: '#8b4513',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  cardTitle: { color: 'white', fontSize: 15, fontWeight: 'bold', textAlign: 'center' },
  cardSubtitle: { color: '#FFDAB9', fontSize: 11 },
  conatinerStats: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 20,
    marginTop: 10,
    padding: 15,
    justifyContent: 'space-around',
    borderColor: '#8b4513',
    borderWidth: 1
  },
  statBox: { alignItems: 'center' },
  statValue: { color: '#8b4513', fontWeight: 'bold', fontSize: 20 },
  statLabel: { color: '#666', fontSize: 12 },
});