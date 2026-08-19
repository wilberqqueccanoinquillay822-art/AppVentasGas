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

/*
 * =====================================================
 * API DE VENTAS
 * =====================================================
 *
 * PON AQUÍ LA URL DE TU APPS SCRIPT DE VENTAS
 */
const API_URL =
  'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';

type Inventario = {
  solGasNorm: number;
  solGasPrem: number;
  limaGasNorm: number;
  limaGasPrem: number;
  vjGasNorm: number;
  vjGasPrem: number;
  somosGasNorm: number;
  somosGasPrem: number;
  totalLlenos: number;
  totalVacios: number;
  totalBalones: number;
};

export default function Ventas() {
  const [inventario, setInventario] =
    useState<Inventario>({
      solGasNorm: 0,
      solGasPrem: 0,
      limaGasNorm: 0,
      limaGasPrem: 0,
      vjGasNorm: 0,
      vjGasPrem: 0,
      somosGasNorm: 0,
      somosGasPrem: 0,
      totalLlenos: 0,
      totalVacios: 0,
      totalBalones: 0,
    });

  const [idVendedor, setIdVendedor] =
    useState('');

  const [nombreVendedor, setNombreVendedor] =
    useState('');

  const [cliente, setCliente] =
    useState('');

  const [direccion, setDireccion] =
    useState('');

  const [tipoGas, setTipoGas] =
    useState('Sol Gas');

  const [categoriaGas, setCategoriaGas] =
    useState('Normal');

  const [cantidad, setCantidad] =
    useState('');

  const [precio, setPrecio] =
    useState('');

  const [metodoPago, setMetodoPago] =
    useState('Efectivo');

  const [loading, setLoading] =
    useState(false);

  const [loadingInventario, setLoadingInventario] =
    useState(false);

  useEffect(() => {
    cargarInventario();
  }, []);

  /*
   * =====================================================
   * CARGAR INVENTARIO
   * =====================================================
   */

  const cargarInventario = async () => {
    try {
      setLoadingInventario(true);

      const response = await axios.get(
        `${API_URL}?action=getInventario`,
        {
          timeout: 30000,
        }
      );

      console.log(
        'INVENTARIO:',
        response.data
      );

      if (
        response.data?.result === 'error'
      ) {
        throw new Error(
          response.data.error
        );
      }

      setInventario({
        solGasNorm:
          Number(
            response.data.solGasNorm
          ) || 0,

        solGasPrem:
          Number(
            response.data.solGasPrem
          ) || 0,

        limaGasNorm:
          Number(
            response.data.limaGasNorm
          ) || 0,

        limaGasPrem:
          Number(
            response.data.limaGasPrem
          ) || 0,

        vjGasNorm:
          Number(
            response.data.vjGasNorm
          ) || 0,

        vjGasPrem:
          Number(
            response.data.vjGasPrem
          ) || 0,

        somosGasNorm:
          Number(
            response.data.somosGasNorm
          ) || 0,

        somosGasPrem:
          Number(
            response.data.somosGasPrem
          ) || 0,

        totalLlenos:
          Number(
            response.data.totalLlenos
          ) || 0,

        totalVacios:
          Number(
            response.data.totalVacios
          ) || 0,

        totalBalones:
          Number(
            response.data.totalBalones
          ) || 0,
      });

    } catch (error: any) {
      console.log(
        'ERROR INVENTARIO:',
        error?.response?.data ||
          error?.message ||
          error
      );

      Alert.alert(
        'Error',
        'No se pudo cargar el inventario.'
      );

    } finally {
      setLoadingInventario(false);
    }
  };

  /*
   * =====================================================
   * STOCK ACTUAL
   * =====================================================
   */

  const obtenerStock = () => {
    const clave =
      `${tipoGas}_${categoriaGas}`;

    const stock: Record<
      string,
      number
    > = {
      'Sol Gas_Normal':
        inventario.solGasNorm,

      'Sol Gas_Premium':
        inventario.solGasPrem,

      'Lima Gas_Normal':
        inventario.limaGasNorm,

      'Lima Gas_Premium':
        inventario.limaGasPrem,

      'VJ Gas_Normal':
        inventario.vjGasNorm,

      'VJ Gas_Premium':
        inventario.vjGasPrem,

      'Somos Gas_Normal':
        inventario.somosGasNorm,

      'Somos Gas_Premium':
        inventario.somosGasPrem,
    };

    return stock[clave] || 0;
  };

  /*
   * =====================================================
   * REGISTRAR VENTA
   * =====================================================
   */

  const registrarVenta = async () => {
    if (loading) {
      return;
    }

    if (!idVendedor.trim()) {
      Alert.alert(
        'Falta información',
        'Ingresa el ID del vendedor.'
      );
      return;
    }

    if (!cliente.trim()) {
      Alert.alert(
        'Falta información',
        'Ingresa el nombre del cliente.'
      );
      return;
    }

    const cantidadNumero =
      Number(cantidad);

    const precioNumero =
      Number(precio);

    if (
      !cantidadNumero ||
      cantidadNumero <= 0
    ) {
      Alert.alert(
        'Cantidad incorrecta',
        'Ingresa una cantidad válida.'
      );
      return;
    }

    if (
      !precioNumero ||
      precioNumero <= 0
    ) {
      Alert.alert(
        'Precio incorrecto',
        'Ingresa un precio válido.'
      );
      return;
    }

    const stock =
      obtenerStock();

    if (cantidadNumero > stock) {
      Alert.alert(
        'Stock insuficiente',
        `Disponible: ${stock} balón(es).`
      );
      return;
    }

    const total =
      cantidadNumero *
      precioNumero;

    /*
     * EL ID SE GENERA AUTOMÁTICAMENTE
     */

    const idVenta =
      `V-${Date.now()}`;

    const payload = {
      action: 'registrarVenta',

      idVenta,

      fecha:
        new Date()
          .toISOString()
          .slice(0, 19)
          .replace('T', ' '),

      idVendedor:
        idVendedor.trim(),

      nombreVendedor:
        nombreVendedor.trim(),

      cliente:
        cliente.trim(),

      direccion:
        direccion.trim(),

      tipoGas,

      categoriaGas,

      cantidad:
        cantidadNumero,

      precioUnitario:
        precioNumero,

      metodoPago,

      total,
    };

    console.log(
      'VENTA ENVIADA:',
      payload
    );

    try {
      setLoading(true);

      const response =
        await axios.post(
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
        'RESPUESTA VENTA:',
        response.data
      );

      if (
        response.data?.result !==
        'success'
      ) {
        throw new Error(
          response.data?.error ||
          'No se pudo registrar la venta.'
        );
      }

      Alert.alert(
        '✅ Venta registrada',
        `ID: ${response.data.idVenta || idVenta}\n\n` +
        `Cliente: ${cliente}\n` +
        `Total: S/ ${total.toFixed(2)}`
      );

      /*
       * LIMPIAR
       */

      setCliente('');
      setDireccion('');
      setCantidad('');
      setPrecio('');

      /*
       * ACTUALIZAR INVENTARIO
       */

      await cargarInventario();

    } catch (error: any) {
      console.log(
        'ERROR VENTA:',
        error?.response?.data ||
          error?.message ||
          error
      );

      Alert.alert(
        '❌ No se registró',
        error?.response?.data?.error ||
          error?.message ||
          'No se pudo conectar con Apps Script.'
      );

    } finally {
      setLoading(false);
    }
  };

  const total =
    Number(cantidad || 0) *
    Number(precio || 0);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={
        styles.container
      }
    >

      <Text style={styles.title}>
        🛒 Registrar Venta
      </Text>

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          👤 Datos del vendedor
        </Text>

        <TextInput
          style={styles.input}
          placeholder="ID vendedor"
          value={idVendedor}
          onChangeText={setIdVendedor}
        />

        <TextInput
          style={styles.input}
          placeholder="Nombre vendedor"
          value={nombreVendedor}
          onChangeText={
            setNombreVendedor
          }
        />

      </View>

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          👤 Cliente
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Nombre del cliente"
          value={cliente}
          onChangeText={setCliente}
        />

        <TextInput
          style={styles.input}
          placeholder="Dirección"
          value={direccion}
          onChangeText={setDireccion}
        />

      </View>

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          🔥 Producto
        </Text>

        <Text style={styles.label}>
          Marca
        </Text>

        <View style={styles.row}>
          {[
            'Sol Gas',
            'Lima Gas',
            'VJ Gas',
            'Somos Gas',
          ].map((marca) => (
            <TouchableOpacity
              key={marca}
              style={[
                styles.option,
                tipoGas === marca &&
                  styles.selected,
              ]}
              onPress={() =>
                setTipoGas(marca)
              }
            >
              <Text>{marca}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>
          Categoría
        </Text>

        <View style={styles.row}>
          {[
            'Normal',
            'Premium',
          ].map((categoria) => (
            <TouchableOpacity
              key={categoria}
              style={[
                styles.option,
                categoriaGas ===
                  categoria &&
                  styles.selected,
              ]}
              onPress={() =>
                setCategoriaGas(
                  categoria
                )
              }
            >
              <Text>
                {categoria}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.stock}>
          📦 Disponible:{' '}
          {obtenerStock()} balón(es)
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Cantidad"
          keyboardType="numeric"
          value={cantidad}
          onChangeText={setCantidad}
        />

        <TextInput
          style={styles.input}
          placeholder="Precio por balón"
          keyboardType="decimal-pad"
          value={precio}
          onChangeText={setPrecio}
        />

      </View>

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          💳 Método de pago
        </Text>

        <View style={styles.row}>
          {[
            'Efectivo',
            'Yape',
            'Plin',
            'Crédito',
          ].map((metodo) => (
            <TouchableOpacity
              key={metodo}
              style={[
                styles.option,
                metodoPago ===
                  metodo &&
                  styles.selected,
              ]}
              onPress={() =>
                setMetodoPago(metodo)
              }
            >
              <Text>
                {metodo}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

      </View>

      <View style={styles.totalBox}>

        <Text style={styles.totalLabel}>
          TOTAL
        </Text>

        <Text style={styles.total}>
          S/ {total.toFixed(2)}
        </Text>

      </View>

      <TouchableOpacity
        style={[
          styles.button,
          loading &&
            styles.disabled,
        ]}
        onPress={registrarVenta}
        disabled={loading}
      >

        {loading ? (
          <ActivityIndicator
            color="#fff"
          />
        ) : (
          <Text style={styles.buttonText}>
            💾 GUARDAR VENTA
          </Text>
        )}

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

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  label: {
    fontWeight: 'bold',
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 9,
    padding: 13,
    marginBottom: 10,
    backgroundColor: '#fff',
  },

  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },

  option: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 13,
  },

  selected: {
    backgroundColor: '#d5f5e3',
    borderColor: '#27ae60',
  },

  stock: {
    fontSize: 16,
    fontWeight: 'bold',
    marginVertical: 10,
  },

  totalBox: {
    backgroundColor: '#ecf0f1',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },

  totalLabel: {
    fontWeight: 'bold',
  },

  total: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 5,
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
    fontWeight: 'bold',
    fontSize: 17,
  },
});