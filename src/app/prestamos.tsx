import React, {
    useEffect,
    useState,
} from 'react';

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

import axios from 'axios';

/*
 * =====================================================
 * API DE PRÉSTAMOS
 * =====================================================
 */

const API_URL =
  'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';

type Prestamo = {
  fila: number;
  idRegistro: string;
  cliente: string;
  direccion: string;
  idVendedor: string;
  marcaGas: string;
  categoriaGas: string;
  tipoDeuda: string;
  montoCantidad: any;
  fecha: any;
  estado: string;
};

export default function Prestamos() {
  const [prestamos, setPrestamos] =
    useState<Prestamo[]>([]);

  const [cliente, setCliente] =
    useState('');

  const [direccion, setDireccion] =
    useState('');

  const [idVendedor, setIdVendedor] =
    useState('');

  const [marcaGas, setMarcaGas] =
    useState('Sol Gas');

  const [categoriaGas, setCategoriaGas] =
    useState('Normal');

  const [tipoDeuda, setTipoDeuda] =
    useState('Envase');

  const [cantidad, setCantidad] =
    useState('');

  const [monto, setMonto] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [loadingLista, setLoadingLista] =
    useState(false);

  useEffect(() => {
    cargarPrestamos();
  }, []);

  /*
   * =====================================================
   * CARGAR PRÉSTAMOS
   * =====================================================
   */

  const cargarPrestamos = async () => {
    try {
      setLoadingLista(true);

      const response =
        await axios.get(
          `${API_URL}?action=getPrestamosPendientes`,
          {
            timeout: 30000,
          }
        );

      console.log(
        'PRESTAMOS:',
        response.data
      );

      if (
        Array.isArray(response.data)
      ) {
        setPrestamos(
          response.data
        );
        return;
      }

      if (
        response.data?.result ===
        'success'
      ) {
        setPrestamos(
          response.data.prestamos ||
          []
        );
      } else {
        throw new Error(
          response.data?.error ||
          'No se pudieron cargar los préstamos.'
        );
      }

    } catch (error: any) {
      console.log(
        'ERROR PRESTAMOS:',
        error?.response?.data ||
          error?.message ||
          error
      );

      Alert.alert(
        'Error',
        'No se pudieron cargar los préstamos.'
      );

    } finally {
      setLoadingLista(false);
    }
  };

  /*
   * =====================================================
   * REGISTRAR PRÉSTAMO
   * =====================================================
   */

  const registrarPrestamo = async () => {
    if (loading) {
      return;
    }

    if (!cliente.trim()) {
      Alert.alert(
        'Falta información',
        'Ingresa el cliente.'
      );
      return;
    }

    if (!idVendedor.trim()) {
      Alert.alert(
        'Falta información',
        'Ingresa el ID del vendedor.'
      );
      return;
    }

    if (
      tipoDeuda === 'Envase' ||
      tipoDeuda === 'Envase + Dinero'
    ) {
      if (
        Number(cantidad) <= 0
      ) {
        Alert.alert(
          'Cantidad incorrecta',
          'Ingresa la cantidad de envases.'
        );
        return;
      }
    }

    if (
      tipoDeuda === 'Dinero' ||
      tipoDeuda === 'Envase + Dinero'
    ) {
      if (
        Number(monto) <= 0
      ) {
        Alert.alert(
          'Monto incorrecto',
          'Ingresa el monto prestado.'
        );
        return;
      }
    }

    /*
     * ID AUTOMÁTICO
     */

    const idPrestamo =
      `P-${Date.now()}`;

    let montoCantidad = '';

    if (
      tipoDeuda === 'Envase'
    ) {
      montoCantidad =
        `${Number(cantidad)} balón(es)`;
    }

    if (
      tipoDeuda === 'Dinero'
    ) {
      montoCantidad =
        `S/ ${Number(monto).toFixed(2)}`;
    }

    if (
      tipoDeuda ===
      'Envase + Dinero'
    ) {
      montoCantidad =
        `${Number(cantidad)} balón(es) + S/ ${Number(
          monto
        ).toFixed(2)}`;
    }

    const payload = {
      action: 'registrarPrestamo',

      idRegistro:
        idPrestamo,

      cliente:
        cliente.trim(),

      direccion:
        direccion.trim(),

      idVendedor:
        idVendedor.trim(),

      marcaGas,

      categoriaGas,

      tipoDeuda,

      montoCantidad,

      fecha:
        new Date()
          .toISOString()
          .slice(0, 19)
          .replace('T', ' '),

      estado:
        'Pendiente',
    };

    console.log(
      'PRESTAMO ENVIADO:',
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
        'RESPUESTA PRESTAMO:',
        response.data
      );

      if (
        response.data?.result !==
        'success'
      ) {
        throw new Error(
          response.data?.error ||
          'No se pudo registrar el préstamo.'
        );
      }

      Alert.alert(
        '✅ Préstamo registrado',
        `ID: ${
          response.data.idRegistro ||
          idPrestamo
        }`
      );

      setCliente('');
      setDireccion('');
      setCantidad('');
      setMonto('');

      await cargarPrestamos();

    } catch (error: any) {
      console.log(
        'ERROR REGISTRANDO PRESTAMO:',
        error?.response?.data ||
          error?.message ||
          error
      );

      Alert.alert(
        '❌ Error',
        error?.response?.data?.error ||
          error?.message ||
          'No se pudo registrar el préstamo.'
      );

    } finally {
      setLoading(false);
    }
  };

  /*
   * =====================================================
   * SALDAR
   * =====================================================
   */

  const saldarPrestamo = (
    prestamo: Prestamo
  ) => {
    Alert.alert(
      'Saldar préstamo',
      `¿Deseas marcar ${prestamo.idRegistro} como pagado/devuelto?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sí, saldar',
          onPress: async () => {
            try {
              const response =
                await axios.post(
                  API_URL,
                  {
                    action:
                      'saldarDeuda',

                    fila:
                      prestamo.fila,

                    devuelveEnvase:
                      prestamo.tipoDeuda
                        .toLowerCase()
                        .includes(
                          'envase'
                        ),

                    cantidadEnvases:
                      prestamo.tipoDeuda
                        .toLowerCase()
                        .includes(
                          'envase'
                        )
                        ? extraerCantidad(
                            prestamo.montoCantidad
                          )
                        : 0,
                  },
                  {
                    headers: {
                      'Content-Type':
                        'application/json',
                    },
                    timeout: 30000,
                  }
                );

              if (
                response.data
                  ?.result !==
                'success'
              ) {
                throw new Error(
                  response.data?.error ||
                  'No se pudo saldar.'
                );
              }

              Alert.alert(
                '✅ Listo',
                'Préstamo saldado correctamente.'
              );

              await cargarPrestamos();

            } catch (error: any) {
              Alert.alert(
                'Error',
                error?.response
                  ?.data?.error ||
                  error?.message ||
                  'No se pudo saldar.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={
        styles.container
      }
    >

      <Text style={styles.title}>
        🤝 Préstamos
      </Text>

      {/* REGISTRAR */}

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          ➕ Nuevo préstamo
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Cliente"
          value={cliente}
          onChangeText={setCliente}
        />

        <TextInput
          style={styles.input}
          placeholder="Dirección"
          value={direccion}
          onChangeText={setDireccion}
        />

        <TextInput
          style={styles.input}
          placeholder="ID vendedor"
          value={idVendedor}
          onChangeText={setIdVendedor}
        />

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
                marcaGas === marca &&
                  styles.selected,
              ]}
              onPress={() =>
                setMarcaGas(marca)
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
          ].map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.option,
                categoriaGas === cat &&
                  styles.selected,
              ]}
              onPress={() =>
                setCategoriaGas(cat)
              }
            >
              <Text>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>
          Tipo de préstamo
        </Text>

        <View style={styles.row}>
          {[
            'Envase',
            'Dinero',
            'Envase + Dinero',
          ].map((tipo) => (
            <TouchableOpacity
              key={tipo}
              style={[
                styles.option,
                tipoDeuda === tipo &&
                  styles.selected,
              ]}
              onPress={() =>
                setTipoDeuda(tipo)
              }
            >
              <Text>{tipo}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {(tipoDeuda ===
          'Envase' ||
          tipoDeuda ===
            'Envase + Dinero') && (
          <TextInput
            style={styles.input}
            placeholder="Cantidad de envases"
            keyboardType="numeric"
            value={cantidad}
            onChangeText={setCantidad}
          />
        )}

        {(tipoDeuda ===
          'Dinero' ||
          tipoDeuda ===
            'Envase + Dinero') && (
          <TextInput
            style={styles.input}
            placeholder="Monto de dinero"
            keyboardType="decimal-pad"
            value={monto}
            onChangeText={setMonto}
          />
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={registrarPrestamo}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              💾 GUARDAR PRÉSTAMO
            </Text>
          )}
        </TouchableOpacity>

      </View>

      {/* LISTA */}

      <View style={styles.card}>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>
            📋 Pendientes
          </Text>

          <TouchableOpacity
            onPress={cargarPrestamos}
          >
            <Text style={styles.refresh}>
              🔄
            </Text>
          </TouchableOpacity>
        </View>

        {loadingLista ? (
          <ActivityIndicator size="large" />
        ) : prestamos.length === 0 ? (
          <Text style={styles.empty}>
            No hay préstamos pendientes.
          </Text>
        ) : (
          prestamos.map((p) => (
            <View
              key={`${p.idRegistro}-${p.fila}`}
              style={styles.prestamo}
            >
              <Text style={styles.id}>
                {p.idRegistro}
              </Text>

              <Text>
                👤 {p.cliente}
              </Text>

              <Text>
                🔥 {p.marcaGas} -{' '}
                {p.categoriaGas}
              </Text>

              <Text>
                📌 {p.tipoDeuda}
              </Text>

              <Text>
                💵 {p.montoCantidad}
              </Text>

              <TouchableOpacity
                style={styles.saldar}
                onPress={() =>
                  saldarPrestamo(p)
                }
              >
                <Text
                  style={
                    styles.buttonText
                  }
                >
                  ✅ Saldar
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}

      </View>

    </ScrollView>
  );
}

/*
 * Extrae la cantidad de:
 *
 * "2 balón(es)"
 * "2 balón(es) + S/ 30"
 */

function extraerCantidad(
  texto: any
) {
  const encontrado =
    String(texto || '').match(
      /(\d+(?:\.\d+)?)/
    );

  return encontrado
    ? Number(encontrado[1])
    : 0;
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

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 9,
    padding: 13,
    marginBottom: 10,
  },

  label: {
    fontWeight: 'bold',
    marginBottom: 8,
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
    padding: 10,
  },

  selected: {
    backgroundColor: '#fcf3cf',
    borderColor: '#f1c40f',
  },

  button: {
    backgroundColor: '#d68910',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  refresh: {
    fontSize: 24,
  },

  empty: {
    textAlign: 'center',
    color: '#777',
    padding: 20,
  },

  prestamo: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },

  id: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
  },

  saldar: {
    backgroundColor: '#27ae60',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
});