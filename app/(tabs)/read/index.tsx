import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import { BibleChapter } from '@/type/read';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View, SectionList } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

export default function BookListScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState('AT');

  const CATEGORY_MAP = [
    { lastId: 5, label: "PENTATEUQUE" },
    { lastId: 17, label: "LES HISTORIQUES" },
    { lastId: 22, label: "POÉTIQUE" },
    { lastId: 39, label: "PROPHÉTIQUE" },
    { lastId: 43, label: "ÉVANGILE" },
    { lastId: 44, label: "HISTORIQUE" }, // Actes
    { lastId: 65, label: "ÉPÎTRE" },
    { lastId: 66, label: "PROPHÉTIQUE" }, // Apocalypse
  ];
  const getCategory = (bookId: number): string => {
    const category = CATEGORY_MAP.find(range => bookId <= range.lastId);
    return category ? category.label : "AUTRE";
  };

  //La simulation de la liste des livres
  /*
  const BOOKS = [
    // ANCIEN TESTAMENT
    { id: 1, name: 'Genèse', short: 'Gn', chapters: 50, category: 'PENTATEUQUE', testament: 'AT' },
    { id: 2, name: 'Exode', short: 'Ex', chapters: 40, category: 'PENTATEUQUE', testament: 'AT' },
    { id: 3, name: 'Lévitique', short: 'Lv', chapters: 27, category: 'PENTATEUQUE', testament: 'AT' },
    // ... Ajoute les 66 livres ici avec le bon testament
    
    // NOUVEAU TESTAMENT
    { id: 40, name: 'Matthieu', short: 'Mt', chapters: 28, category: 'ÉVANGILES', testament: 'NT' },
  ];
  */
  //On importe la vraie liste des livres depuis un fichier de données
  const BOOKS = useMemo(() => {
    const booksMap = new Map();
    const data = bibleDataRaw as BibleChapter; 


    data.verses.forEach((v) => {
      if (!booksMap.has(v.book)) {
        const originalName = v.book_name;
        let displayName = originalName;
        let shortName = "";

        const match = originalName.match(/^(\d+)\s+(.+)$/);

        if (match) {
          const num = match[1]; // "1"
          const name = match[2]; // "Jean"
          
          displayName = `${name} ${num}`; 
          
          // On prend la 1ère lettre en Maj, la 2ème en Min, puis le chiffre
          const firstLetter = name.substring(0, 1).toUpperCase();
          const secondLetter = name.substring(1, 2).toLowerCase();
          shortName = firstLetter + secondLetter + num; // Résultat : "Jn1"
        } else {
          // Pour les livres simples (ex: Genèse -> Ge)
          const first = originalName.substring(0, 1).toUpperCase();
          const second = originalName.substring(1, 2).toLowerCase();
          shortName = first + second;
        }

        booksMap.set(v.book, {
          id: v.book,
          name: displayName,
          short: shortName, // Pas de toUpperCase() global ici pour garder le "n" minuscule
          category: getCategory(v.book),
          testament: v.book <= 39 ? 'AT' : 'NT',
        });
      }
    });

    return Array.from(booksMap.values());
  }, []);

  const sections = useMemo(() => {
    // 1. On filtre d'abord par Testament (AT ou NT) selon l'onglet actif
    const filteredByTestament = BOOKS.filter(book => book.testament === filter);

    // 2. On groupe par catégorie
    const groups: { [key: string]: any[] } = {};
    filteredByTestament.forEach(book => {
      if (!groups[book.category]) {
        groups[book.category] = [];
      }
      groups[book.category].push(book);
    });

    // 3. On formate pour la SectionList
    return Object.keys(groups).map(category => ({
      title: category,
      data: groups[category],
    }));
  }, [filter, BOOKS]); // Se recalcule quand on change d'onglet

  const renderBook = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.bookCard}
      onPress={() => router.push({
        pathname: "/(tabs)/read/[bookId]",
        params: { bookId: item.id, chapterId: 1 }
      })}
    >
      <View style={styles.bookIcon}><Text style={styles.bookIconText}>{item.short}</Text></View>
      <View style={styles.bookInfo}>
        <Text style={styles.bookName}>{item.name}</Text>
        <Text style={styles.chapterCount}>{item.chapters} chapitres</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Livres de la Bible</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tab, filter === 'AT' && styles.tabActive]} onPress={() => setFilter('AT')}>
          <Text style={[styles.tabText, filter === 'AT' && styles.tabTextActive]}>Ancien Testament</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, filter === 'NT' && styles.tabActive]} onPress={() => setFilter('NT')}>
          <Text style={[styles.tabText, filter === 'NT' && styles.tabTextActive]}>Nouveau Testament</Text>
        </TouchableOpacity>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderBook}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.categoryHeader}>
            <Text style={styles.categoryTitle}>{title}</Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F5F1E6' 
},
  header: { 
    backgroundColor: '#8b4513', 
    paddingTop: 90, 
    paddingBottom: 10,
    alignItems: 'center'
  },
  headerTitle: 
  { 
    color: 'white', 
    fontSize: 24, 
    fontWeight: 'bold', 
    fontFamily: 'serif' 
},
  tabContainer: 
  { 
    flexDirection: 'row', 
    backgroundColor: 'white',
    margin: 15, 
    borderRadius: 25, 
    padding: 5, 
    borderWidth: 1, 
    borderColor: '#E0C9A6' 
  },
  tab: 
  { 
    flex: 1, 
    paddingVertical: 10, 
    alignItems: 'center', 
    borderRadius: 20 
  },
  tabActive: 
  {
     backgroundColor: '#8b4513' 
  },
  tabText: 
  {
     color: '#8b4513', 
     fontWeight: 'bold'
 },
  tabTextActive: 
  {
     color: 'white' 
  },
  listContent: { 
    paddingHorizontal: 15 
},
  sectionTitle: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#A4480A', 
    marginVertical: 15 
},
  bookCard: 
  { 
    flexDirection: 'row', 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 10, 
    alignItems: 'center', 
    elevation: 2 
},
  bookIcon:
{ 
    width: 45,
    height: 45, 
    backgroundColor: '#8b4513', 
    borderRadius: 22.5, 
    justifyContent: 'center', 
    alignItems: 'center' 
},
  bookIconText: 
  { color: 'white', 
    fontWeight: 'bold' 
},
  bookInfo: 
  { 
    flex: 1, 
    marginLeft: 15 
},
  bookName: 
  { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333' 
},
  chapterCount: 
  { color: '#999', 
    fontSize: 13 
},
  chevron: 
  { 
    fontSize: 24, 
    color: '#CCC' 
},
categoryHeader: {
  backgroundColor: '#F5F1E6',
  paddingVertical: 10,
  paddingHorizontal: 5,
  marginTop: 15,
},
categoryTitle: {
  fontSize: 14,
  fontWeight: 'bold',
  color: '#A4480A',
  letterSpacing: 1,
  textTransform: 'uppercase',
}
});