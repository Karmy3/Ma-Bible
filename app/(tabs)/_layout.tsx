import React from 'react';

import { IconSymbol } from '@/components/ui/icon-symbol';

import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        // 1. La couleur de l'onglet ACTIF (remplace le bleu)
        tabBarActiveTintColor: '#8b4513', 
        
        // 2. La couleur de l'onglet INACTIF (gris par défaut)
        tabBarInactiveTintColor: '#999',
        
        // 3. Style de la barre (optionnel : fond crème comme ton app)
        tabBarStyle: {
          backgroundColor: '#FDF8F2', 
          borderTopWidth: 1,
          borderTopColor: '#E0C9A6',
          height: 60,
          paddingBottom: 8,
        },
        
        // Cacher le header par défaut si tu utilises SafeAreaView dans tes pages
        headerShown: false,
      }}
    >
      {/* Configuration de chaque onglet */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
        }}
      />
      
      <Tabs.Screen
        name="read/index"
        options={{
          title: 'Read',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="book.fill" color={color} />,
        }}
      />
      {/* --- PAGES CACHÉES DE LA BARRE D'ONGLETS --- */}
      <Tabs.Screen
        name="read/[bookId]"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="photo.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="favoris"
        options={{
          title: 'Favoris',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="umbrella.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}