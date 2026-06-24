import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

/**
 * Componente que exibe o histórico de quedas detectadas.
 */
export default function FallHistory({ history }) {
  if (!history || history.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Nenhuma queda registrada.</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const date = new Date(item.timestamp);
    const dateString = date.toLocaleDateString('pt-BR');
    const timeString = date.toLocaleTimeString('pt-BR');

    return (
      <View style={styles.historyCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.dateText}>{dateString} {timeString}</Text>
          <Text style={styles.confidenceText}>
            Confiança: {item.confidence}%
          </Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.infoText}>
            Impacto: {item.peakImpact?.toFixed(2)}g
          </Text>
          {item.gyroConfirmed && (
            <Text style={styles.gyroText}>🔄 Rotação brusca detectada</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Histórico de Quedas</Text>
      <FlatList
        data={history}
        keyExtractor={(item, index) => `${item.timestamp}-${index}`}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    marginTop: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    marginLeft: 10,
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 10,
    marginTop: 20,
  },
  emptyText: {
    color: '#888',
    fontStyle: 'italic',
  },
  historyCard: {
    backgroundColor: 'rgba(255,0,0,0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#ff0000',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dateText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  confidenceText: {
    color: '#ffaaaa',
    fontWeight: 'bold',
  },
  cardBody: {
    flexDirection: 'column',
  },
  infoText: {
    color: '#ddd',
    fontSize: 14,
  },
  gyroText: {
    color: '#ffaa00',
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
});
