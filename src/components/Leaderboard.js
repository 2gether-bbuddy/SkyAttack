import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getScores } from '../services/api';

export default function Leaderboard({ onBack }) {
  const [scores, setScores] = useState([]);
  const [mode, setMode] = useState('solo'); // 'solo' o 'multi'
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadScores('solo');
  }, []);
  // Esta función se ejecutará cuando toques las pestañas
  const loadScores = async (selectedMode) => {
    setMode(selectedMode);
    setLoading(true);
    
    const data = await getScores(selectedMode);

    setScores(data);
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏆 MEJORES PUNTAJES</Text>

      {/* Pestañas SOLO / MULTI */}
      <View style={styles.tabs}>
        <TouchableOpacity
          onPress={() => loadScores('solo')}
          style={[styles.tab, mode === 'solo' && styles.tabActive]}
        >
          <Text style={[styles.tabText, mode === 'solo' && styles.tabTextActive]}>SOLO</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => loadScores('multiplayer')}
          style={[styles.tab, mode === 'multiplayer' && styles.tabActive]}
        >
          <Text style={[styles.tabText, mode === 'multiplayer' && styles.tabTextActive]}>MULTIPLAYER</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de puntajes */}
      <ScrollView style={styles.list}>
        {loading ? (
          <Text style={styles.empty}>Cargando...</Text>
        ) : scores.length === 0 ? (
          <Text style={styles.empty}>Sin puntajes aún</Text>
        ) : (
          scores.map((item, index) => (
            <View key={index} style={styles.row}>
              <Text style={styles.rank}>{index + 1}°</Text>
              <View style={styles.info}>
                <Text style={styles.name}>
                  {item.player_name}
                </Text>
                <Text style={styles.score}>
                  {item.score}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backText}>← VOLVER</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1B2A',
    paddingTop: 50,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    color: '#FFD700',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -1,
    textShadowColor: '#FF8C00',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
    marginBottom: 15,
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  tab: {
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#FFA500',
    borderRadius: 10,
    marginHorizontal: 5,
  },
  tabActive: {
    backgroundColor: '#FFD700',
  },
  tabText: {
    color: '#FFA500',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tabTextActive: {
    color: '#1D3557',
  },
  list: {
    flex: 1,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  rank: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: '900',
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  score: {
    color: '#FFD700',
    fontSize: 14,
    marginTop: 2,
  },
  empty: {
    color: '#AAA',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 30,
  },
  backButton: {
    marginVertical: 20,
    backgroundColor: '#FFD700',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#FFA500',
  },
  backText: {
    color: '#1D3557',
    fontSize: 18,
    fontWeight: '900',
  },
});