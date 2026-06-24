import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * Componente que exibe os dados atuais dos sensores.
 */
export default function SensorDisplay({ sensorData, fallState }) {
  const { accel, gyro } = sensorData;

  // Formata os números para 2 casas decimais
  const format = (num) => (num !== undefined ? num.toFixed(2) : '0.00');

  // Cor baseada no estado atual
  const getStateColor = () => {
    switch (fallState) {
      case 'FREEFALL': return '#ffaa00'; // Laranja
      case 'IMPACT': return '#ff5500';   // Laranja escuro
      case 'FALL_CONFIRMED': return '#ff0000'; // Vermelho
      default: return '#00aa00';         // Verde (MONITORING)
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.stateText, { color: getStateColor() }]}>
        ESTADO: {fallState}
      </Text>

      <View style={styles.sensorCard}>
        <Text style={styles.cardTitle}>Acelerômetro (g)</Text>
        <View style={styles.row}>
          <Text style={styles.axis}>X: {format(accel.x)}</Text>
          <Text style={styles.axis}>Y: {format(accel.y)}</Text>
          <Text style={styles.axis}>Z: {format(accel.z)}</Text>
        </View>
        <Text style={styles.magnitude}>
          Magnitude Total: {format(accel.magnitude)} g
        </Text>
      </View>

      <View style={styles.sensorCard}>
        <Text style={styles.cardTitle}>Giroscópio (rad/s)</Text>
        <View style={styles.row}>
          <Text style={styles.axis}>X: {format(gyro.x)}</Text>
          <Text style={styles.axis}>Y: {format(gyro.y)}</Text>
          <Text style={styles.axis}>Z: {format(gyro.z)}</Text>
        </View>
        <Text style={styles.magnitude}>
          Magnitude Total: {format(gyro.magnitude)} rad/s
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 10,
  },
  stateText: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  sensorCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  axis: {
    color: '#ddd',
    fontSize: 14,
    fontFamily: 'monospace',
  },
  magnitude: {
    color: '#00ffff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 5,
  },
});
