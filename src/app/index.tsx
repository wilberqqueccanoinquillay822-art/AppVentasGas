import { router } from 'expo-router';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function Index() {
  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        🔥 Gestión de Gas
      </Text>

      <Text style={styles.subtitle}>
        Selecciona una opción
      </Text>

      <View style={styles.grid}>

        {/* VENTAS */}
        <TouchableOpacity
          style={[styles.card, styles.ventas]}
          onPress={() => router.push('/ventas')}
        >
          <Text style={styles.icon}>🛒</Text>
          <Text style={styles.cardTitle}>
            Ventas
          </Text>
          <Text style={styles.cardText}>
            Registrar y consultar ventas
          </Text>
        </TouchableOpacity>

        {/* INVENTARIO */}
        <TouchableOpacity
          style={[styles.card, styles.inventario]}
          onPress={() => router.push('/inventario')}
        >
          <Text style={styles.icon}>📦</Text>
          <Text style={styles.cardTitle}>
            Inventario
          </Text>
          <Text style={styles.cardText}>
            Agregar y modificar stock
          </Text>
        </TouchableOpacity>

        {/* PRESTAMOS */}
        <TouchableOpacity
          style={[styles.card, styles.prestamos]}
          onPress={() => router.push('/prestamos')}
        >
          <Text style={styles.icon}>🤝</Text>
          <Text style={styles.cardTitle}>
            Préstamos
          </Text>
          <Text style={styles.cardText}>
            Ver y saldar préstamos
          </Text>
        </TouchableOpacity>

        {/* GASTOS */}
        <TouchableOpacity
          style={[styles.card, styles.gastos]}
          onPress={() => router.push('/gastos')}
        >
          <Text style={styles.icon}>💰</Text>
          <Text style={styles.cardTitle}>
            Gastos
          </Text>
          <Text style={styles.cardText}>
            Registrar y consultar gastos
          </Text>
        </TouchableOpacity>

        {/* BÚSQUEDA INTELIGENTE */}
        <TouchableOpacity
          style={[styles.card, styles.busqueda]}
          onPress={() => router.push('/busqueda')}
        >
          <Text style={styles.icon}>🔍</Text>
          <Text style={styles.cardTitle}>
            Búsqueda
          </Text>
          <Text style={styles.cardText}>
            Búsqueda inteligente global
          </Text>
        </TouchableOpacity>

        {/* CAJA Y CUENTAS */}
        <TouchableOpacity
          style={[styles.card, styles.caja]}
          onPress={() => router.push('/caja')}
        >
          <Text style={styles.icon}>📊</Text>
          <Text style={styles.cardTitle}>
            Caja y Cuentas
          </Text>
          <Text style={styles.cardText}>
            Totales, Yape, Efectivo y Vendedores
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    padding: 20,
    justifyContent: 'center',
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },

  subtitle: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginBottom: 30,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
  },

  card: {
    width: '47%',
    minHeight: 160,
    borderRadius: 18,
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },

  ventas: {
    backgroundColor: '#d5f5e3',
  },

  inventario: {
    backgroundColor: '#d6eaf8',
  },

  prestamos: {
    backgroundColor: '#fcf3cf',
  },

  gastos: {
    backgroundColor: '#fadbd8',
  },

  busqueda: {
    backgroundColor: '#e8daef',
  },

  caja: {
    backgroundColor: '#fdebd0',
  },

  icon: {
    fontSize: 40,
    marginBottom: 8,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  cardText: {
    textAlign: 'center',
    color: '#555',
    fontSize: 12,
    marginTop: 4,
  },
});