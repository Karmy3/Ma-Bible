import bibleDataRaw from '@/assets/data/FR-Français/segond_1910.json';
import { BibleJson, BibleVerse } from '@/type/search';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; // Pour la navigation
import React, { useEffect, useState } from 'react'; // Vérifie bien l'import de useEffect ici
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const bibleData = bibleDataRaw as BibleJson;

export default function SearchScreen() {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('Tout');
    const [results, setResults] = useState<BibleVerse[]>([]);
    const [totalFound, setTotalFound] = useState(0);

    // Le filtrage automatique
    useEffect(() => {
        if (query.length < 3) {
            setResults([]);
            return;
        }

        const filtered = bibleData.verses.filter((v) => {
            const matchText = v.text.toLowerCase().includes(query.toLowerCase());
            
            if (activeFilter === 'A. Testament') return matchText && v.book <= 39;
            if (activeFilter === 'N. Testament') return matchText && v.book > 39;
            return matchText;
        });
        
        // 1. On filtre la totalité
        const allMatches = bibleData.verses.filter((v) => {
            const matchText = v.text.toLowerCase().includes(query.toLowerCase());
            if (activeFilter === 'A. Testament') return matchText && v.book <= 39;
            if (activeFilter === 'N. Testament') return matchText && v.book > 39;
            return matchText;
        });

        // 2. On enregistre le VRAI nombre total (ex: 2450)
        setTotalFound(allMatches.length);

        // 3. On n'affiche que les 100 premiers pour la performance
        setResults(filtered.slice(0, 100));
    }, [query, activeFilter]);
    

    const renderItem = ({ item }: { item: BibleVerse }) => (
        <TouchableOpacity 
            style={styles.card}
            onPress={() => router.push({
                pathname: "/(tabs)/read/[bookId]",
                params: { bookId: item.book, chapterId: item.chapter }
            })}
        >
            <Text style={styles.ref}>{item.book_name} {item.chapter}:{item.verse}</Text>
            <Text style={styles.preview}>{item.text}</Text>
            <Text style={styles.testamentTag}>{item.book <= 39 ? 'A.T.' : 'N.T.'}</Text>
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

                <Text style={styles.count}>{totalFound} résultats trouvés (Affichage des 100 premiers)</Text>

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
                data={results}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={{ paddingBottom: 20 }}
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
  testamentTag: { alignSelf: 'flex-end', fontSize: 10, color: '#BBB', marginTop: 5 }
});
