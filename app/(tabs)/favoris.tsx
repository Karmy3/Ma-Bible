import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native'; // Pour recharger quand on revient sur l'écran
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function FavorisScreen({}: any) {
  const router = useRouter();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('Tous');

  // 1. Fonction pour charger les données depuis le stockage du téléphone
  const loadFavorites = async () => {
    try {
      const savedFavorites = await AsyncStorage.getItem('@bible_favorites');
      if (savedFavorites !== null) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (e) {
      console.error("Erreur lors du chargement des favoris", e);
    }
  };

  // 2. IMPORTANT : Recharger les favoris à chaque fois que l'écran s'affiche
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  // 3. Logique de tri (Inchangée mais fonctionnelle sur les vraies données)
  const getFilteredData = () => {
    let data = [...favorites];
    if (activeTab === 'Récents') {
      return data.sort((a, b) => b.addedDate - a.addedDate);
    }
    if (activeTab === 'Catégories') {
      return data.sort((a, b) => a.book_name.localeCompare(b.book_name));
    }
    return data;
  };

  const handlePressVerse = (item: any) => {
    // 3. Remplace navigation.navigate par router.push
    router.push({
      pathname: "/(tabs)/read/[bookId]",
      params: { bookId: item.book, chapterId: item.chapter }
    });
  };

  const renderFavoriteItem = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => handlePressVerse(item)}
    >
      <View style={styles.sideBar} />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.reference}>{item.book_name} {item.chapter}:{item.verse}</Text>
          <Ionicons name="bookmark" size={18} color="#a4480a" />
        </View>
        <Text style={styles.verseText} numberOfLines={3}>"{item.text}"</Text>
        <Text style={styles.dateText}>Ajouté le {new Date(item.addedDate).toLocaleDateString()}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.main}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Favoris</Text>
        <Text style={styles.headerSubtitle}>{favorites.length} versets sauvegardés</Text>
      </View>

      <View style={styles.tabContainer}>
        {['Tous', 'Récents', 'Catégories'].map((tab) => (
          <TouchableOpacity 
            key={tab} 
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={getFilteredData()}
        renderItem={renderFavoriteItem}
        keyExtractor={(item) => `${item.book}-${item.chapter}-${item.verse}`}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: 50, color: '#999' }}>
            Aucun verset dans vos favoris.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  main: 
  { 
    flex: 1, 
    backgroundColor: '#FDF8F2' 
  },
  header: { 
    backgroundColor: '#8b4513', 
    paddingBottom: 10, 
    paddingTop: 70, 
    alignItems: 'center' 
  },
  headerTitle: 
  { 
    color: 'white', 
    fontSize: 24, 
    fontWeight: 'bold' 
  },
  headerSubtitle: 
  { 
    color: '#e0c9a6', 
    fontSize: 14, 
    marginTop: 5 
  },
  tabContainer: 
  { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    marginVertical: 15 
  },
  tab: 
  { 
    paddingVertical: 8, 
    paddingHorizontal: 20, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: '#a4480a', 
    marginHorizontal: 5 
  },
  activeTab: 
  { 
    backgroundColor: '#a4480a' 
  },
  tabText: 
  { 
    color: '#a4480a' 
  },
  activeTabText: 
  { 
    color: 'white' 
  },
  card: 
  { 
    backgroundColor: 'white', 
    borderRadius: 10, 
    marginBottom: 15, 
    flexDirection: 'row', 
    overflow: 'hidden', 
    elevation: 2 
  },
  sideBar: 
  { 
    width: 5, 
    backgroundColor: '#a4480a' 
  },
  cardContent: 
  { 
    flex: 1, 
    padding: 15 
  },
  cardHeader: 
  { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 5 
  },
  reference: 
  { 
    fontWeight: 'bold',
    color: '#5d3a1a', 
    fontSize: 16 
  },
  verseText: 
  { 
    color: '#444', 
    fontStyle: 'italic', 
    lineHeight: 20 
  },
  dateText: 
  { 
    fontSize: 11, 
    color: '#999', 
    marginTop: 10 
  }
});