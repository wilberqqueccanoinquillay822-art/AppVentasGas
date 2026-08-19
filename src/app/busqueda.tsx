import axios from 'axios';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

/**
 * =========================================================
 * APIs INDEPENDIENTES
 * =========================================================
 *
 * Cada módulo tiene su propio Google Apps Script / Excel.
 *
 * VENTAS     → Excel de ventas
 * PRÉSTAMOS  → Excel de préstamos
 * GASTOS     → Excel de gastos
 */

// 🔵 API EXCLUSIVA DE VENTAS
const API_VENTAS =
  'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';

// 🟡 API EXCLUSIVA DE PRÉSTAMOS
const API_PRESTAMOS =
  'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';

// 🔴 API EXCLUSIVA DE GASTOS
const API_GASTOS =
  'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';


/**
 * =========================================================
 * TIPOS
 * =========================================================
 */

type Venta = {
  idVenta?: string;
  cliente?: string;
  direccion?: string;
  tipoGas?: string;
  categoriaGas?: string;
  cantidad?: number | string;
  metodoPago?: string;
  total?: number | string;
  nombreVendedor?: string;
  fecha?: string;
};

type Prestamo = {
  idRegistro?: string;
  cliente?: string;
  tipoDeuda?: string;
  montoCantidad?: number | string;
  marcaGas?: string;
  categoriaGas?: string;
  estado?: string;
  fecha?: string;
};

type Gasto = {
  idGasto?: string;
  categoria?: string;
  descripcion?: string;
  monto?: number | string;
  fecha?: string;
};


/**
 * =========================================================
 * FUNCIONES AUXILIARES
 * =========================================================
 */

const dinero = (valor: any) => {
  const n = Number(valor);

  if (!Number.isFinite(n)) {
    return 'S/ 0.00';
  }

  return `S/ ${n.toFixed(2)}`;
};

const texto = (valor: any) => {
  if (
    valor === undefined ||
    valor === null ||
    valor === ''
  ) {
    return '—';
  }

  return String(valor);
};


/**
 * =========================================================
 * PANTALLA
 * =========================================================
 */

export default function BusquedaScreen() {

  const [query, setQuery] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [buscado, setBuscado] =
    useState(false);

  const [ventas, setVentas] =
    useState<Venta[]>([]);

  const [prestamos, setPrestamos] =
    useState<Prestamo[]>([]);

  const [gastos, setGastos] =
    useState<Gasto[]>([]);


  /**
   * =======================================================
   * BUSCAR EN LAS 3 APIs
   * =======================================================
   */

  const realizarBusqueda = async () => {

    const termino =
      query.trim();

    if (!termino) {

      Alert.alert(
        'Búsqueda',
        'Escribe un nombre, cliente, ID, teléfono u otro dato para buscar.'
      );

      return;
    }

    try {

      setLoading(true);
      setBuscado(true);

      /**
       * Limpiamos resultados anteriores
       */
      setVentas([]);
      setPrestamos([]);
      setGastos([]);


      /**
       * =================================================
       * VENTAS
       * =================================================
       */

      const ventasPromise =
        axios.get(
          `${API_VENTAS}?action=buscar&query=${encodeURIComponent(
            termino
          )}`,
          {
            timeout: 15000,
          }
        );


      /**
       * =================================================
       * PRÉSTAMOS
       * =================================================
       */

      const prestamosPromise =
        axios.get(
          `${API_PRESTAMOS}?action=buscar&query=${encodeURIComponent(
            termino
          )}`,
          {
            timeout: 15000,
          }
        );


      /**
       * =================================================
       * GASTOS
       * =================================================
       */

      const gastosPromise =
        axios.get(
          `${API_GASTOS}?action=buscar&query=${encodeURIComponent(
            termino
          )}`,
          {
            timeout: 15000,
          }
        );


      /**
       * Ejecutamos las 3 búsquedas
       */
      const [
        ventasResponse,
        prestamosResponse,
        gastosResponse,
      ] = await Promise.allSettled([
        ventasPromise,
        prestamosPromise,
        gastosPromise,
      ]);


      /**
       * =================================================
       * RESULTADOS VENTAS
       * =================================================
       */

      if (
        ventasResponse.status ===
        'fulfilled'
      ) {

        const data =
          ventasResponse.value.data;

        if (
          data?.result ===
          'success'
        ) {

          setVentas(
            Array.isArray(
              data.ventas
            )
              ? data.ventas
              : []
          );

        } else {

          console.log(
            'ERROR API VENTAS:',
            data
          );
        }

      } else {

        console.log(
          'ERROR CONEXIÓN VENTAS:',
          ventasResponse.reason
        );
      }


      /**
       * =================================================
       * RESULTADOS PRÉSTAMOS
       * =================================================
       */

      if (
        prestamosResponse.status ===
        'fulfilled'
      ) {

        const data =
          prestamosResponse.value.data;

        if (
          data?.result ===
          'success'
        ) {

          setPrestamos(
            Array.isArray(
              data.prestamos
            )
              ? data.prestamos
              : []
          );

        } else {

          console.log(
            'ERROR API PRÉSTAMOS:',
            data
          );
        }

      } else {

        console.log(
          'ERROR CONEXIÓN PRÉSTAMOS:',
          prestamosResponse.reason
        );
      }


      /**
       * =================================================
       * RESULTADOS GASTOS
       * =================================================
       */

      if (
        gastosResponse.status ===
        'fulfilled'
      ) {

        const data =
          gastosResponse.value.data;

        if (
          data?.result ===
          'success'
        ) {

          setGastos(
            Array.isArray(
              data.gastos
            )
              ? data.gastos
              : []
          );

        } else {

          console.log(
            'ERROR API GASTOS:',
            data
          );
        }

      } else {

        console.log(
          'ERROR CONEXIÓN GASTOS:',
          gastosResponse.reason
        );
      }

    } catch (error: any) {

      console.log(
        'ERROR BUSQUEDA:',
        error?.response?.data ||
        error?.message ||
        error
      );

      Alert.alert(
        'Error',
        'No se pudo realizar la búsqueda.'
      );

    } finally {

      setLoading(false);
      setRefreshing(false);
    }
  };


  /**
   * =======================================================
   * LIMPIAR
   * =======================================================
   */

  const limpiarBusqueda = () => {

    setQuery('');
    setVentas([]);
    setPrestamos([]);
    setGastos([]);
    setBuscado(false);
  };


  /**
   * =======================================================
   * RECARGAR
   * =======================================================
   */

  const recargar = async () => {

    if (!query.trim()) {
      return;
    }

    setRefreshing(true);

    await realizarBusqueda();
  };


  const totalResultados =
    ventas.length +
    prestamos.length +
    gastos.length;


  /**
   * =======================================================
   * RENDER
   * =======================================================
   */

  return (

    <ScrollView
      style={styles.screen}
      contentContainerStyle={
        styles.container
      }
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={recargar}
        />
      }
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <Text style={styles.headerEmoji}>
            🔎
          </Text>

        </View>

        <View style={styles.headerContent}>

          <Text style={styles.title}>
            Búsqueda Inteligente
          </Text>

          <Text style={styles.subtitle}>
            Busca en ventas, préstamos y gastos
          </Text>

        </View>

      </View>


      {/* =================================================
          BUSCADOR
      ================================================= */}

      <View style={styles.searchCard}>

        <Text style={styles.searchTitle}>
          🔍 Buscar información
        </Text>

        <Text
          style={
            styles.searchDescription
          }
        >
          Puedes buscar por nombre, cliente,
          ID, vendedor, categoría o cualquier
          dato registrado.
        </Text>


        <View style={styles.searchRow}>

          <TextInput
            style={styles.searchInput}
            placeholder="Ej: José, Ricardo, V-00001..."
            placeholderTextColor="#9ca3af"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={
              realizarBusqueda
            }
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />

          <TouchableOpacity
            style={styles.searchButton}
            onPress={realizarBusqueda}
            disabled={loading}
          >

            {loading ? (

              <ActivityIndicator
                color="#fff"
                size="small"
              />

            ) : (

              <Text
                style={
                  styles.searchButtonText
                }
              >
                Buscar
              </Text>

            )}

          </TouchableOpacity>

        </View>


        {query.length > 0 && (

          <TouchableOpacity
            style={styles.clearButton}
            onPress={
              limpiarBusqueda
            }
          >

            <Text
              style={
                styles.clearButtonText
              }
            >
              ✕ Limpiar búsqueda
            </Text>

          </TouchableOpacity>

        )}

      </View>


      {/* =================================================
          RESUMEN DE RESULTADOS
      ================================================= */}

      {buscado && !loading && (

        <View style={styles.summaryCard}>

          <Text
            style={
              styles.summaryTitle
            }
          >
            📋 Resultados encontrados
          </Text>

          <View
            style={
              styles.summaryGrid
            }
          >

            <View
              style={[
                styles.summaryItem,
                styles.summaryVenta,
              ]}
            >

              <Text
                style={
                  styles.summaryNumber
                }
              >
                {ventas.length}
              </Text>

              <Text
                style={
                  styles.summaryLabel
                }
              >
                Ventas
              </Text>

            </View>


            <View
              style={[
                styles.summaryItem,
                styles.summaryPrestamo,
              ]}
            >

              <Text
                style={
                  styles.summaryNumber
                }
              >
                {prestamos.length}
              </Text>

              <Text
                style={
                  styles.summaryLabel
                }
              >
                Préstamos
              </Text>

            </View>


            <View
              style={[
                styles.summaryItem,
                styles.summaryGasto,
              ]}
            >

              <Text
                style={
                  styles.summaryNumber
                }
              >
                {gastos.length}
              </Text>

              <Text
                style={
                  styles.summaryLabel
                }
              >
                Gastos
              </Text>

            </View>

          </View>

          <Text
            style={
              styles.totalResults
            }
          >
            Total: {totalResultados} registros
          </Text>

        </View>

      )}


      {/* =================================================
          VENTAS
      ================================================= */}

      {ventas.length > 0 && (

        <View style={styles.section}>

          <View
            style={
              styles.sectionHeader
            }
          >

            <View>

              <Text
                style={
                  styles.sectionTitle
                }
              >
                🛒 Ventas
              </Text>

              <Text
                style={
                  styles.sectionSubtitle
                }
              >
                {ventas.length} resultado
                {ventas.length !== 1
                  ? 's'
                  : ''}
              </Text>

            </View>

            <View
              style={
                styles.countBadgeVenta
              }
            >

              <Text
                style={
                  styles.countBadgeText
                }
              >
                {ventas.length}
              </Text>

            </View>

          </View>


          {ventas.map(
            (v, index) => (

              <View
                key={
                  v.idVenta ||
                  `venta-${index}`
                }
                style={[
                  styles.resultCard,
                  styles.ventaCard,
                ]}
              >

                <View
                  style={
                    styles.resultHeader
                  }
                >

                  <View
                    style={
                      styles.resultIconVenta
                    }
                  >

                    <Text>
                      🛒
                    </Text>

                  </View>

                  <View
                    style={
                      styles.resultHeaderText
                    }
                  >

                    <Text
                      style={
                        styles.resultId
                      }
                    >
                      {texto(
                        v.idVenta
                      )}
                    </Text>

                    <Text
                      style={
                        styles.resultName
                      }
                    >
                      {texto(
                        v.cliente
                      )}
                    </Text>

                  </View>

                </View>


                <View
                  style={
                    styles.divider
                  }
                />


                <Text
                  style={
                    styles.infoText
                  }
                >
                  📍 Dirección: {
                    texto(
                      v.direccion
                    )
                  }
                </Text>

                <Text
                  style={
                    styles.infoText
                  }
                >
                  🔥 Gas: {
                    texto(
                      v.tipoGas
                    )
                  }{' '}
                  (
                  {texto(
                    v.categoriaGas
                  )}
                  )
                </Text>

                <Text
                  style={
                    styles.infoText
                  }
                >
                  📦 Cantidad: {
                    texto(
                      v.cantidad
                    )
                  }
                </Text>

                <Text
                  style={
                    styles.infoText
                  }
                >
                  💳 Método de pago: {
                    texto(
                      v.metodoPago
                    )
                  }
                </Text>


                <View
                  style={
                    styles.amountRow
                  }
                >

                  <Text
                    style={
                      styles.amountLabel
                    }
                  >
                    Total
                  </Text>

                  <Text
                    style={
                      styles.amountVenta
                    }
                  >
                    {dinero(
                      v.total
                    )}
                  </Text>

                </View>


                <View
                  style={
                    styles.sellerBadge
                  }
                >

                  <Text
                    style={
                      styles.sellerText
                    }
                  >
                    👤 Vendedor: {
                      texto(
                        v.nombreVendedor
                      )
                    }
                  </Text>

                </View>

              </View>

            )
          )}

        </View>

      )}


      {/* =================================================
          PRÉSTAMOS
      ================================================= */}

      {prestamos.length > 0 && (

        <View style={styles.section}>

          <View
            style={
              styles.sectionHeader
            }
          >

            <View>

              <Text
                style={
                  styles.sectionTitle
                }
              >
                🤝 Préstamos
              </Text>

              <Text
                style={
                  styles.sectionSubtitle
                }
              >
                {prestamos.length} resultado
                {prestamos.length !== 1
                  ? 's'
                  : ''}
              </Text>

            </View>

            <View
              style={
                styles.countBadgePrestamo
              }
            >

              <Text
                style={
                  styles.countBadgeText
                }
              >
                {prestamos.length}
              </Text>

            </View>

          </View>


          {prestamos.map(
            (p, index) => {

              const pendiente =
                String(
                  p.estado || ''
                ).toLowerCase()
                === 'pendiente';

              return (

                <View
                  key={
                    p.idRegistro ||
                    `prestamo-${index}`
                  }
                  style={[
                    styles.resultCard,
                    styles.prestamoCard,
                  ]}
                >

                  <View
                    style={
                      styles.resultHeader
                    }
                  >

                    <View
                      style={
                        styles.resultIconPrestamo
                      }
                    >

                      <Text>
                        🤝
                      </Text>

                    </View>

                    <View
                      style={
                        styles.resultHeaderText
                      }
                    >

                      <Text
                        style={
                          styles.resultId
                        }
                      >
                        {texto(
                          p.idRegistro
                        )}
                      </Text>

                      <Text
                        style={
                          styles.resultName
                        }
                      >
                        {texto(
                          p.cliente
                        )}
                      </Text>

                    </View>

                  </View>


                  <View
                    style={
                      styles.divider
                    }
                  />


                  <Text
                    style={
                      styles.infoText
                    }
                  >
                    📋 Tipo de deuda: {
                      texto(
                        p.tipoDeuda
                      )
                    }
                  </Text>

                  <Text
                    style={
                      styles.infoText
                    }
                  >
                    🔥 Marca de gas: {
                      texto(
                        p.marcaGas
                      )
                    }
                  </Text>

                  <Text
                    style={
                      styles.infoText
                    }
                  >
                    📦 Categoría: {
                      texto(
                        p.categoriaGas
                      )
                    }
                  </Text>

                  <Text
                    style={
                      styles.infoText
                    }
                  >
                    🔢 Cantidad / monto: {
                      texto(
                        p.montoCantidad
                      )
                    }
                  </Text>


                  <View
                    style={[
                      styles.statusBadge,
                      pendiente
                        ? styles.statusPending
                        : styles.statusPaid,
                    ]}
                  >

                    <Text
                      style={
                        styles.statusText
                      }
                    >
                      {pendiente
                        ? '⏳ '
                        : '✅ '}
                      Estado: {
                        texto(
                          p.estado
                        )
                      }
                    </Text>

                  </View>

                </View>

              );
            }
          )}

        </View>

      )}


      {/* =================================================
          GASTOS
      ================================================= */}

      {gastos.length > 0 && (

        <View style={styles.section}>

          <View
            style={
              styles.sectionHeader
            }
          >

            <View>

              <Text
                style={
                  styles.sectionTitle
                }
              >
                💸 Gastos
              </Text>

              <Text
                style={
                  styles.sectionSubtitle
                }
              >
                {gastos.length} resultado
                {gastos.length !== 1
                  ? 's'
                  : ''}
              </Text>

            </View>

            <View
              style={
                styles.countBadgeGasto
              }
            >

              <Text
                style={
                  styles.countBadgeText
                }
              >
                {gastos.length}
              </Text>

            </View>

          </View>


          {gastos.map(
            (g, index) => (

              <View
                key={
                  g.idGasto ||
                  `gasto-${index}`
                }
                style={[
                  styles.resultCard,
                  styles.gastoCard,
                ]}
              >

                <View
                  style={
                    styles.resultHeader
                  }
                >

                  <View
                    style={
                      styles.resultIconGasto
                    }
                  >

                    <Text>
                      💸
                    </Text>

                  </View>

                  <View
                    style={
                      styles.resultHeaderText
                    }
                  >

                    <Text
                      style={
                        styles.resultId
                      }
                    >
                      {texto(
                        g.idGasto
                      )}
                    </Text>

                    <Text
                      style={
                        styles.resultName
                      }
                    >
                      {texto(
                        g.categoria
                      )}
                    </Text>

                  </View>

                </View>


                <View
                  style={
                    styles.divider
                  }
                />


                <Text
                  style={
                    styles.infoText
                  }
                >
                  📝 Descripción: {
                    texto(
                      g.descripcion
                    )
                  }
                </Text>


                <View
                  style={
                    styles.amountRow
                  }
                >

                  <Text
                    style={
                      styles.amountLabel
                    }
                  >
                    Monto
                  </Text>

                  <Text
                    style={
                      styles.amountGasto
                    }
                  >
                    {dinero(
                      g.monto
                    )}
                  </Text>

                </View>

              </View>

            )
          )}

        </View>

      )}


      {/* =================================================
          SIN RESULTADOS
      ================================================= */}

      {buscado &&
        !loading &&
        totalResultados === 0 && (

          <View
            style={
              styles.emptyCard
            }
          >

            <Text
              style={
                styles.emptyIcon
              }
            >
              🔎
            </Text>

            <Text
              style={
                styles.emptyTitle
              }
            >
              No encontramos resultados
            </Text>

            <Text
              style={
                styles.emptyText
              }
            >
              Prueba con otro nombre,
              cliente, ID o dato.
            </Text>

          </View>

        )}


      {/* =================================================
          ESTADO INICIAL
      ================================================= */}

      {!buscado && (

        <View
          style={
            styles.initialCard
          }
        >

          <Text
            style={
              styles.initialIcon
            }
          >
            🔍
          </Text>

          <Text
            style={
              styles.initialTitle
            }
          >
            ¿Qué quieres buscar?
          </Text>

          <Text
            style={
              styles.initialText
            }
          >
            Busca un cliente, vendedor,
            número de venta, préstamo,
            gasto o cualquier dato registrado.
          </Text>

        </View>

      )}

    </ScrollView>
  );
}


/**
 * =========================================================
 * ESTILOS
 * =========================================================
 */

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },

  container: {
    padding: 18,
    paddingBottom: 45,
  },


  /* HEADER */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  headerEmoji: {
    fontSize: 27,
  },

  headerContent: {
    flex: 1,
  },

  title: {
    fontSize: 25,
    fontWeight: '900',
    color: '#111827',
  },

  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },


  /* BUSCADOR */

  searchCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 7,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  searchTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1f2937',
  },

  searchDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: '#6b7280',
    marginTop: 4,
    marginBottom: 12,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  searchInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 13,
    backgroundColor: '#f9fafb',
    color: '#111827',
    fontSize: 14,
  },

  searchButton: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 85,
  },

  searchButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },

  clearButton: {
    marginTop: 10,
    alignSelf: 'flex-end',
    paddingVertical: 5,
  },

  clearButtonText: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
  },


  /* RESUMEN */

  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },

  summaryTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 12,
  },

  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },

  summaryItem: {
    flex: 1,
    borderRadius: 13,
    paddingVertical: 12,
    alignItems: 'center',
  },

  summaryVenta: {
    backgroundColor: '#ecfdf5',
  },

  summaryPrestamo: {
    backgroundColor: '#fffbeb',
  },

  summaryGasto: {
    backgroundColor: '#fef2f2',
  },

  summaryNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
  },

  summaryLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },

  totalResults: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 12,
    marginTop: 12,
  },


  /* SECCIONES */

  section: {
    marginBottom: 20,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#1f2937',
  },

  sectionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },

  countBadgeVenta: {
    backgroundColor: '#16a34a',
  },

  countBadgePrestamo: {
    backgroundColor: '#d97706',
  },

  countBadgeGasto: {
    backgroundColor: '#dc2626',
  },

  countBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },


  /* TARJETAS */

  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 17,
    padding: 16,
    marginBottom: 11,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  ventaCard: {
    borderLeftColor: '#16a34a',
  },

  prestamoCard: {
    borderLeftColor: '#d97706',
  },

  gastoCard: {
    borderLeftColor: '#dc2626',
  },

  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  resultHeaderText: {
    flex: 1,
  },

  resultIconVenta: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#dcfce7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  resultIconPrestamo: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  resultIconGasto: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  resultId: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '700',
  },

  resultName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginTop: 2,
  },

  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 12,
  },

  infoText: {
    fontSize: 13,
    color: '#4b5563',
    marginBottom: 6,
    lineHeight: 19,
  },


  /* MONTOS */

  amountRow: {
    marginTop: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 11,
    padding: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  amountLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },

  amountVenta: {
    fontSize: 17,
    fontWeight: '900',
    color: '#16a34a',
  },

  amountGasto: {
    fontSize: 17,
    fontWeight: '900',
    color: '#dc2626',
  },


  /* VENDEDOR */

  sellerBadge: {
    marginTop: 9,
    backgroundColor: '#eff6ff',
    borderRadius: 9,
    padding: 8,
  },

  sellerText: {
    fontSize: 12,
    color: '#1d4ed8',
    fontWeight: '700',
  },


  /* ESTADO PRÉSTAMO */

  statusBadge: {
    marginTop: 8,
    borderRadius: 9,
    padding: 9,
  },

  statusPending: {
    backgroundColor: '#fef2f2',
  },

  statusPaid: {
    backgroundColor: '#ecfdf5',
  },

  statusText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#374151',
  },


  /* VACÍO */

  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    marginTop: 5,
  },

  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#374151',
  },

  emptyText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 5,
    lineHeight: 19,
  },


  /* INICIAL */

  initialCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 30,
    alignItems: 'center',
    marginTop: 10,
  },

  initialIcon: {
    fontSize: 45,
    marginBottom: 10,
  },

  initialTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#374151',
  },

  initialText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },

});