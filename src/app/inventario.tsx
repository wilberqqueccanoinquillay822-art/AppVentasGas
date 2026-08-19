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

const API_URL = 'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';

type Inventario = {
  solGasNorm: string;
  solGasPrem: string;
  limaGasNorm: string;
  limaGasPrem: string;
  vjGasNorm: string;
  vjGasPrem: string;
  somosGasNorm: string;
  somosGasPrem: string;
  totalVacios: string;
};

export default function InventarioScreen() {

  const [inventario, setInventario] =
    useState<Inventario>({
      solGasNorm: '0',
      solGasPrem: '0',
      limaGasNorm: '0',
      limaGasPrem: '0',
      vjGasNorm: '0',
      vjGasPrem: '0',
      somosGasNorm: '0',
      somosGasPrem: '0',
      totalVacios: '0',
    });

  const [cargando, setCargando] =
    useState(true);

  const [guardando, setGuardando] =
    useState(false);

  useEffect(() => {
    cargarInventario();
  }, []);

  const cargarInventario = async () => {
    try {
      setCargando(true);

      const response = await axios.get(
        `${API_URL}?action=getInventario`
      );

      if (response.data?.result === 'error') {
        throw new Error(response.data.error);
      }

      const data = response.data;

      setInventario({
        solGasNorm: String(data.solGasNorm || 0),
        solGasPrem: String(data.solGasPrem || 0),
        limaGasNorm: String(data.limaGasNorm || 0),
        limaGasPrem: String(data.limaGasPrem || 0),
        vjGasNorm: String(data.vjGasNorm || 0),
        vjGasPrem: String(data.vjGasPrem || 0),
        somosGasNorm: String(data.somosGasNorm || 0),
        somosGasPrem: String(data.somosGasPrem || 0),
        totalVacios: String(data.totalVacios || 0),
      });

    } catch (error: any) {

      console.log(error);

      Alert.alert(
        'Error',
        'No se pudo cargar el inventario.'
      );

    } finally {
      setCargando(false);
    }
  };

  const cambiarValor = (
    campo: keyof Inventario,
    valor: string
  ) => {

    const numero = valor.replace(/[^0-9]/g, '');

    setInventario((actual) => ({
      ...actual,
      [campo]: numero,
    }));
  };

  const guardarInventario = async () => {

    if (guardando) return;

    try {

      setGuardando(true);

      const payload = {
        action: 'updateInventario',

        solGasNorm:
          Number(inventario.solGasNorm),

        solGasPrem:
          Number(inventario.solGasPrem),

        limaGasNorm:
          Number(inventario.limaGasNorm),

        limaGasPrem:
          Number(inventario.limaGasPrem),

        vjGasNorm:
          Number(inventario.vjGasNorm),

        vjGasPrem:
          Number(inventario.vjGasPrem),

        somosGasNorm:
          Number(inventario.somosGasNorm),

        somosGasPrem:
          Number(inventario.somosGasPrem),

        totalVacios:
          Number(inventario.totalVacios),
      };

      console.log(
        'GUARDANDO INVENTARIO:',
        payload
      );

      const response = await axios.post(
        API_URL,
        payload,
        {
          headers: {
            'Content-Type':
              'application/json',
          },
          timeout: 30000,
        }
      );

      console.log(
        'RESPUESTA:',
        response.data
      );

      if (
        response.data?.result !==
        'success'
      ) {
        throw new Error(
          response.data?.error ||
          'No se pudo actualizar.'
        );
      }

      Alert.alert(
        'Inventario actualizado',
        'Los cambios se guardaron correctamente.'
      );

      await cargarInventario();

    } catch (error: any) {

      console.log(
        'ERROR INVENTARIO:',
        error?.response?.data ||
        error?.message ||
        error
      );

      Alert.alert(
        'Error',
        error?.message ||
        'No se pudo guardar el inventario.'
      );

    } finally {
      setGuardando(false);
    }
  };

  const totalLlenos =
    Number(inventario.solGasNorm) +
    Number(inventario.solGasPrem) +
    Number(inventario.limaGasNorm) +
    Number(inventario.limaGasPrem) +
    Number(inventario.vjGasNorm) +
    Number(inventario.vjGasPrem) +
    Number(inventario.somosGasNorm) +
    Number(inventario.somosGasPrem);

  const totalVacios =
    Number(inventario.totalVacios);

  const totalBalones =
    totalLlenos + totalVacios;

  if (cargando) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
        <Text>
          Cargando inventario...
        </Text>
      </View>
    );
  }

  const campos = [
    ['Sol Gas - Normal', 'solGasNorm'],
    ['Sol Gas - Premium', 'solGasPrem'],
    ['Lima Gas - Normal', 'limaGasNorm'],
    ['Lima Gas - Premium', 'limaGasPrem'],
    ['VJ Gas - Normal', 'vjGasNorm'],
    ['VJ Gas - Premium', 'vjGasPrem'],
    ['Somos Gas - Normal', 'somosGasNorm'],
    ['Somos Gas - Premium', 'somosGasPrem'],
  ] as const;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >

      <Text style={styles.title}>
        📦 Inventario
      </Text>

      <Text style={styles.subtitle}>
        Modifica las cantidades y guarda los cambios
      </Text>

      {campos.map(
        ([nombre, campo]) => (
          <View
            key={campo}
            style={styles.item}
          >

            <Text style={styles.itemTitle}>
              {nombre}
            </Text>

            <TextInput
              style={styles.numberInput}
              keyboardType="numeric"
              value={inventario[campo]}
              onChangeText={(valor) =>
                cambiarValor(
                  campo,
                  valor
                )
              }
            />

          </View>
        )
      )}

      <View style={styles.item}>
        <Text style={styles.itemTitle}>
          ⚪ Balones vacíos
        </Text>

        <TextInput
          style={styles.numberInput}
          keyboardType="numeric"
          value={inventario.totalVacios}
          onChangeText={(valor) =>
            cambiarValor(
              'totalVacios',
              valor
            )
          }
        />
      </View>

      <View style={styles.summary}>

        <Text style={styles.summaryText}>
          🟢 Llenos: {totalLlenos}
        </Text>

        <Text style={styles.summaryText}>
          ⚪ Vacíos: {totalVacios}
        </Text>

        <Text style={styles.total}>
          📦 Total: {totalBalones}
        </Text>

      </View>

      <TouchableOpacity
        style={[
          styles.button,
          guardando &&
            styles.disabled,
        ]}
        onPress={guardarInventario}
        disabled={guardando}
      >

        {guardando ? (
          <ActivityIndicator
            color="#fff"
          />
        ) : (
          <Text style={styles.buttonText}>
            💾 Guardar Inventario
          </Text>
        )}

      </TouchableOpacity>

      <TouchableOpacity
        style={styles.reload}
        onPress={cargarInventario}
      >
        <Text>
          🔄 Recargar inventario
        </Text>
      </TouchableOpacity>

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

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  subtitle: {
    color: '#666',
    marginBottom: 20,
  },

  item: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },

  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },

  numberInput: {
    width: 90,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },

  summary: {
    backgroundColor: '#eaf2f8',
    padding: 18,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 15,
  },

  summaryText: {
    fontSize: 17,
    marginBottom: 5,
  },

  total: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8,
  },

  button: {
    backgroundColor: '#27ae60',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
  },

  disabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },

  reload: {
    alignItems: 'center',
    padding: 18,
  },
});