import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import { BibleChapter } from '@/type/read';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

export default function BookListScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState('AT');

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
        booksMap.set(v.book, {
          id: v.book,
          name: v.book_name,
          short: v.book_name.length > 2 ? v.book_name.substring(0, 2) : v.book_name,
          chapters: 0,
          testament: v.book <= 39 ? 'AT' : 'NT',
        });
      }
      const currentBook = booksMap.get(v.book);
      if (v.chapter > currentBook.chapters) {
        currentBook.chapters = v.chapter;
      }
    });

    return Array.from(booksMap.values());
  }, []);

  const filteredBooks = useMemo(() => {
      return BOOKS.filter(book => book.testament === filter);
    }, [BOOKS, filter]);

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

      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderBook}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>
            {filter === 'AT' ? 'LIVRES DE L\'ANCIEN TESTAMENT' : 'LIVRES DU NOUVEAU TESTAMENT'}
          </Text>
        }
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
    paddingTop: 20,
    paddingVertical: 20, 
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
}
});