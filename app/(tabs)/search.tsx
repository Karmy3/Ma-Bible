import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import { BibleJson, BibleVerse } from '@/type/search';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; // Pour la navigation
import React, { useEffect, useState } from 'react'; // Vérifie bien l'import de useEffect ici
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const bibleData = bibleDataRaw as BibleJson;

export default function SearchScreen() {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('Tout');
    
    // États pour la data
    const [allResults, setAllResults] = useState<BibleVerse[]>([]); // Le stock complet filtré
    const [visibleResults, setVisibleResults] = useState<BibleVerse[]>([]); // Ce qu'on voit
    const [page, setPage] = useState(1);
    const PAGE_SIZE = 25;

    // 1. LOGIQUE DE FILTRAGE (Dès que Query ou Filtre change)
    useEffect(() => {
        if (query.length < 3) {
            setAllResults([]);
            setVisibleResults([]);
            return;
        }

        // On filtre la base de données
        const filtered = bibleData.verses.filter((v) => {
            const matchText = v.text.toLowerCase().includes(query.toLowerCase());
            
            if (activeFilter === 'A. Testament') return matchText && v.book <= 39;
            if (activeFilter === 'N. Testament') return matchText && v.book > 39;
            return matchText;
        });

        setAllResults(filtered);
        setVisibleResults(filtered.slice(0, PAGE_SIZE)); // On reset à la page 1
        setPage(1);
    }, [query, activeFilter]);

    // 2. LOGIQUE DE SCROLL INFINI
    const loadMore = () => {
        if (visibleResults.length < allResults.length) {
            const nextPage = page + 1;
            const nextBatch = allResults.slice(0, nextPage * PAGE_SIZE);
            setVisibleResults(nextBatch);
            setPage(nextPage);
        }
    };

    // 3. RENDER ITEM (Utilise ton style de carte)
    const renderItem = ({ item }: { item: BibleVerse }) => (
        <TouchableOpacity 
            style={styles.searchResultItem} // On utilise le style de carte
            onPress={() => router.push({
                pathname: "/(tabs)/read/[bookId]",
                params: { bookId: item.book, chapterId: item.chapter }
            })}
        >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={styles.resultRef}>{item.book_name} {item.chapter}:{item.verse}</Text>
                <Text style={styles.testamentTag}>{item.book <= 39 ? 'A.T.' : 'N.T.'}</Text>
            </View>
            <Text style={styles.resultText} numberOfLines={4}>{item.text}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Rechercher</Text>
            </View>

            <View style={styles.searchSection}>
                <View style={styles.searchBox}>
                    <Ionicons name="search" size={20} color="#A4480A" style={{ marginRight: 10 }} />
                    <TextInput 
                        placeholder="Rechercher un mot..." 
                        value={query}
                        onChangeText={setQuery}
                        style={styles.input}
                        placeholderTextColor="#999"
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery('')}>
                            <Ionicons name="close-circle" size={20} color="#CCC" />
                        </TouchableOpacity>
                    )}
                </View>

                <Text style={styles.count}>{allResults.length} résultats trouvés</Text>

                <View style={styles.filterContainer}>
                    {['Tout', 'A. Testament', 'N. Testament'].map((filter) => (
                        <TouchableOpacity 
                            key={filter} 
                            style={[styles.filterBtn, activeFilter === filter && styles.filterBtnActive]}
                            onPress={() => setActiveFilter(filter)}
                        >
                            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                                {filter}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        
            <FlatList
                data={visibleResults}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={styles.searchResultItem}>
                        <Text style={styles.resultRef}>{item.book_name} {item.chapter}:{item.verse}</Text>
                        <Text style={styles.resultText}>{item.text}</Text>
                    </View>
                )}
                // PROPRIÉTÉS POUR L'INFINITE SCROLL
                onEndReached={loadMore} // Appelle la fonction quand on arrive en bas
                onEndReachedThreshold={0.5} // Se déclenche à 50% de la fin du scroll
                ListFooterComponent={
                    visibleResults.length < allResults.length ? (
                    <ActivityIndicator size="small" color="#8b4513" style={{ margin: 20 }} />
                    ) : null
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F1E6' },
  header: { backgroundColor: '#8b4513', paddingTop: 90, paddingBottom: 10, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold', fontFamily: 'serif' },
  searchSection: { padding: 15 },
  searchBox: { 
    flexDirection: 'row',
    backgroundColor: 'white', 
    borderRadius: 12, 
    paddingHorizontal: 15, 
    height: 55, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#E0C9A6' 
  },
  input: { flex: 1, fontSize: 16, color: '#333' },
  count: { marginVertical: 12, color: '#999', fontSize: 14 },
  filterContainer: { flexDirection: 'row', marginBottom: 15 },
  filterBtn: { 
    paddingVertical: 8, 
    paddingHorizontal: 15, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: '#E0C9A6', 
    marginRight: 8,
    backgroundColor: 'white'
  },
  filterBtnActive: { backgroundColor: '#8b4513', borderColor: '#5D3A1A' },
  filterText: { color: '#5D3A1A', fontSize: 13 },
  filterTextActive: { color: 'white' },
  card: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 12, 
    marginHorizontal: 15,
    marginBottom: 12, 
    elevation: 1,
    borderWidth: 1,
    borderColor: '#EEE'
  },
  ref: { fontWeight: 'bold', color: '#A4480A', marginBottom: 5, fontSize: 16, fontFamily: 'serif' },
  preview: { color: '#444', lineHeight: 22, fontSize: 15 },
  testamentTag: { alignSelf: 'flex-end', fontSize: 10, color: '#BBB', marginTop: 5 },
  searchResultItem: {
    backgroundColor: 'white',
    padding: 16,
    marginHorizontal: 15,
    marginVertical: 6,
    borderRadius: 12,
    // Ombre légère pour l'effet "carte"
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  resultRef: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#8b4513', // Ton marron signature
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resultText: {
    fontSize: 16,
    lineHeight: 22,
    color: '#333',
    fontFamily: 'serif',
  }
});
