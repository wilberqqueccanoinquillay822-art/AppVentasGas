import axios from 'axios';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const API_URL =
  'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';

type Gasto = {
  idGasto: string;
  fecha: string;
  descripcion: string;
  categoria: string;
  monto: number;
};

export default function Gastos() {
  const [descripcion, setDescripcion] =
    useState('');

  const [categoria, setCategoria] =
    useState('Operación');

  const [monto, setMonto] =
    useState('');

  const [gastos, setGastos] =
    useState<Gasto[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [guardando, setGuardando] =
    useState(false);

  const cargarGastos = async () => {
    setLoading(true);

    try {
      const response = await axios.get(
        `${API_URL}?action=getGastos`,
        { timeout: 30000 }
      );

      console.log(
        'GASTOS:',
        response.data
      );

      if (
        response.data?.result === 'error'
      ) {
        throw new Error(
          response.data.error
        );
      }

      setGastos(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message ||
          'No se pudieron cargar los gastos.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarGastos();
  }, []);

  const registrarGasto = async () => {
    if (guardando) return;

    if (!descripcion.trim()) {
      Alert.alert(
        'Falta información',
        'Ingresa una descripción.'
      );
      return;
    }

    const montoNumero =
      Number(monto);

    if (
      !montoNumero ||
      montoNumero <= 0
    ) {
      Alert.alert(
        'Monto incorrecto',
        'El monto debe ser mayor que 0.'
      );
      return;
    }

    setGuardando(true);

    try {
      const response =
        await axios.post(
          API_URL,
          {
            action: 'registrarGasto',

            descripcion:
              descripcion.trim(),

            categoria:
              categoria.trim(),

            monto:
              montoNumero,

            fecha:
              new Date()
                .toISOString()
                .slice(0, 19)
                .replace('T', ' '),
          },
          {
            headers: {
              'Content-Type':
                'application/json',
            },
            timeout: 30000,
          }
        );

      console.log(
        'RESPUESTA GASTO:',
        response.data
      );

      if (
        response.data?.result !==
        'success'
      ) {
        throw new Error(
          response.data?.error ||
            'No se pudo registrar el gasto.'
        );
      }

      Alert.alert(
        'Gasto registrado',
        `ID: ${response.data.idGasto}`
      );

      setDescripcion('');
      setMonto('');

      await cargarGastos();

    } catch (error: any) {
      console.log(
        'ERROR GASTO:',
        error
      );

      Alert.alert(
        'No se registró',
        error?.response?.data?.error ||
          error?.message ||
          'Error de conexión.'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >
      <Text style={styles.title}>
        💰 Gastos
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Registrar gasto
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Descripción"
          value={descripcion}
          onChangeText={setDescripcion}
        />

        <TextInput
          style={styles.input}
          placeholder="Categoría"
          value={categoria}
          onChangeText={setCategoria}
        />

        <TextInput
          style={styles.input}
          placeholder="Monto"
          keyboardType="numeric"
          value={monto}
          onChangeText={setMonto}
        />

        <TouchableOpacity
          style={[
            styles.button,
            guardando && styles.disabled,
          ]}
          onPress={registrarGasto}
          disabled={guardando}
        >
          {guardando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              💾 Guardar gasto
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>
            Gastos registrados
          </Text>

          <TouchableOpacity
            onPress={cargarGastos}
          >
            <Text style={styles.refresh}>
              🔄
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator />
        ) : gastos.length === 0 ? (
          <Text style={styles.empty}>
            No hay gastos registrados.
          </Text>
        ) : (
          gastos.map((gasto) => (
            <View
              key={gasto.idGasto}
              style={styles.gasto}
            >
              <Text style={styles.gastoId}>
                {gasto.idGasto}
              </Text>

              <Text style={styles.gastoDesc}>
                {gasto.descripcion}
              </Text>

              <Text>
                Categoría: {gasto.categoria}
              </Text>

              <Text>
                Fecha: {String(gasto.fecha)}
              </Text>

              <Text style={styles.montoTexto}>
                S/ {Number(gasto.monto).toFixed(2)}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },

  container: {
    padding: 20,
    paddingBottom: 50,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },

  button: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 5,
  },

  disabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  refresh: {
    fontSize: 22,
  },

  gasto: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingVertical: 14,
  },

  gastoId: {
    color: '#2980b9',
    fontWeight: 'bold',
  },

  gastoDesc: {
    fontSize: 17,
    fontWeight: 'bold',
    marginVertical: 4,
  },

  montoTexto: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },

  empty: {
    color: '#777',
  },
});