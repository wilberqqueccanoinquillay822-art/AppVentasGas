import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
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
 * API DE CAJA
 * =========================================================
 *
 * PON AQUÍ LA URL / EXEC DE TU APPS SCRIPT DE CAJA
 */
const API_URL =
  'https://script.google.com/macros/s/AKfycbxDvGp4QqMyCxKuGYSfnWl0hU88_H_rt75tunino0J6kGKUOT9KRa0RNDbGS8ciRoPYCw/exec';


/**
 * =========================================================
 * TIPOS
 * =========================================================
 */

type Vendedor = {
  idVendedor?: string;
  nombre?: string;

  ventas?: number;
  yape?: number;
  efectivo?: number;

  prestamosBalones?: number;
  plataPorPagar?: number;
};

type CajaData = {
  result: string;

  fecha?: string;

  ventasTotal?: number;
  yapeTotal?: number;
  efectivoTotal?: number;

  gastosTotal?: number;
  efectivoDespuesGastos?: number;

  vendedores?: Vendedor[];

  totalBalones?: number;
  totalBalonesVacios?: number;
  totalBalonesLlenos?: number;
  totalBalonesPrestados?: number;
};


/**
 * =========================================================
 * FUNCIONES AUXILIARES
 * =========================================================
 */

const dinero = (valor: any) => {
  const numero = Number(valor);

  if (isNaN(numero)) {
    return 'S/ 0.00';
  }

  return `S/ ${numero.toFixed(2)}`;
};

const numero = (valor: any) => {
  const n = Number(valor);

  if (isNaN(n)) {
    return 0;
  }

  return n;
};


/**
 * =========================================================
 * PANTALLA CAJA
 * =========================================================
 */

export default function CajaScreen() {

  const [loading, setLoading] = useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [fechaFiltro, setFechaFiltro] =
    useState('');

  const [busquedaNombre, setBusquedaNombre] =
    useState('');

  const [cajaData, setCajaData] =
    useState<CajaData | null>(null);


  /**
   * =======================================================
   * CARGAR CAJA
   * =======================================================
   */

  const cargarCaja = async (
    fecha: string = ''
  ) => {

    try {

      setLoading(true);

      let url =
        `${API_URL}?action=getCaja`;

      if (fecha.trim()) {

        url +=
          `&fecha=${encodeURIComponent(
            fecha.trim()
          )}`;

      }

      console.log(
        'Cargando caja:',
        url
      );

      const response =
        await axios.get(url, {
          timeout: 15000,
        });

      console.log(
        'RESPUESTA CAJA:',
        response.data
      );

      if (
        response.data?.result ===
        'success'
      ) {

        setCajaData(
          response.data
        );

      } else {

        throw new Error(
          response.data?.error ||
          'No se pudo cargar la caja.'
        );
      }

    } catch (error: any) {

      console.log(
        'ERROR CAJA:',
        error?.response?.data ||
        error?.message ||
        error
      );

      Alert.alert(
        'Error',
        'No se pudo obtener el reporte de caja.'
      );

    } finally {

      setLoading(false);
    }
  };


  /**
   * =======================================================
   * RECARGAR
   * =======================================================
   */

  const recargar = async () => {

    try {

      setRefreshing(true);

      await cargarCaja(
        fechaFiltro
      );

    } finally {

      setRefreshing(false);
    }
  };


  /**
   * =======================================================
   * CARGA INICIAL
   * =======================================================
   */

  useEffect(() => {

    cargarCaja();

  }, []);


  /**
   * =======================================================
   * VENDEDORES FILTRADOS
   * =======================================================
   */

  const vendedoresFiltrados =
    useMemo(() => {

      const vendedores =
        cajaData?.vendedores || [];

      const busqueda =
        busquedaNombre
          .trim()
          .toLowerCase();

      if (!busqueda) {
        return vendedores;
      }

      return vendedores.filter(
        (vendedor) => {

          const nombre =
            String(
              vendedor.nombre || ''
            ).toLowerCase();

          const id =
            String(
              vendedor.idVendedor || ''
            ).toLowerCase();

          return (
            nombre.includes(busqueda) ||
            id.includes(busqueda)
          );
        }
      );

    }, [
      cajaData,
      busquedaNombre,
    ]);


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
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={recargar}
        />
      }
    >

      {/* ===================================================
          ENCABEZADO
      =================================================== */}

      <View style={styles.header}>

        <Text style={styles.headerIcon}>
          📊
        </Text>

        <View style={styles.headerTextContainer}>

          <Text style={styles.title}>
            Caja
          </Text>

          <Text style={styles.subtitle}>
            Control de ventas y cuentas
          </Text>

        </View>

      </View>


      {/* ===================================================
          FILTRO DE FECHA
      =================================================== */}

      <View style={styles.filterCard}>

        <Text style={styles.filterTitle}>
          📅 Consultar caja
        </Text>

        <View
          style={
            styles.filterRow
          }
        >

          <TextInput
            style={styles.dateInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
            value={fechaFiltro}
            onChangeText={
              setFechaFiltro
            }
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={styles.filterButton}
            onPress={() =>
              cargarCaja(
                fechaFiltro
              )
            }
          >

            <Text
              style={
                styles.buttonText
              }
            >
              Filtrar
            </Text>

          </TouchableOpacity>

          <TouchableOpacity
            style={styles.allButton}
            onPress={() => {

              setFechaFiltro('');

              cargarCaja('');

            }}
          >

            <Text
              style={
                styles.buttonText
              }
            >
              Todo
            </Text>

          </TouchableOpacity>

        </View>

      </View>


      {/* ===================================================
          CARGANDO
      =================================================== */}

      {loading && (

        <View
          style={
            styles.loadingContainer
          }
        >

          <ActivityIndicator
            size="large"
            color="#1769aa"
          />

          <Text
            style={
              styles.loadingText
            }
          >
            Cargando caja...
          </Text>

        </View>

      )}


      {/* ===================================================
          INFORMACIÓN
      =================================================== */}

      {cajaData && (

        <>

          {/* =================================================
              CUENTA TOTAL DEL DÍA
          ================================================= */}

          <View
            style={
              styles.totalCard
            }
          >

            <View
              style={
                styles.cardHeader
              }
            >

              <View
                style={
                  styles.cardHeaderIcon
                }
              >

                <Text>
                  💰
                </Text>

              </View>

              <View>

                <Text
                  style={
                    styles.totalTitle
                  }
                >
                  Cuenta Total del Día
                </Text>

                <Text
                  style={
                    styles.cardSubtitle
                  }
                >
                  Resumen general de caja
                </Text>

              </View>

            </View>


            <View
              style={
                styles.divider
              }
            />


            {/* TOTAL VENTA */}

            <View
              style={
                styles.totalRow
              }
            >

              <View
                style={
                  styles.labelContainer
                }
              >

                <Text
                  style={
                    styles.rowIcon
                  }
                >
                  🛒
                </Text>

                <Text
                  style={
                    styles.totalLabel
                  }
                >
                  Total de venta
                </Text>

              </View>

              <Text
                style={
                  styles.totalValue
                }
              >
                {dinero(
                  cajaData.ventasTotal
                )}
              </Text>

            </View>


            {/* TOTAL YAPE */}

            <View
              style={
                styles.totalRow
              }
            >

              <View
                style={
                  styles.labelContainer
                }
              >

                <Text
                  style={
                    styles.rowIcon
                  }
                >
                  📱
                </Text>

                <Text
                  style={
                    styles.totalLabel
                  }
                >
                  Total de Yape
                </Text>

              </View>

              <Text
                style={
                  styles.yapeValue
                }
              >
                {dinero(
                  cajaData.yapeTotal
                )}
              </Text>

            </View>


            {/* TOTAL EFECTIVO */}

            <View
              style={
                styles.totalRow
              }
            >

              <View
                style={
                  styles.labelContainer
                }
              >

                <Text
                  style={
                    styles.rowIcon
                  }
                >
                  💵
                </Text>

                <Text
                  style={
                    styles.totalLabel
                  }
                >
                  Total efectivo
                </Text>

              </View>

              <Text
                style={
                  styles.cashValue
                }
              >
                {dinero(
                  cajaData.efectivoTotal
                )}
              </Text>

            </View>


            {/* GASTOS */}

            <View
              style={
                styles.totalRow
              }
            >

              <View
                style={
                  styles.labelContainer
                }
              >

                <Text
                  style={
                    styles.rowIcon
                  }
                >
                  💸
                </Text>

                <Text
                  style={
                    styles.totalLabel
                  }
                >
                  Total de gastos
                </Text>

              </View>

              <Text
                style={
                  styles.expenseValue
                }
              >
                - {dinero(
                  cajaData.gastosTotal
                )}
              </Text>

            </View>


            {/* EFECTIVO NETO */}

            <View
              style={
                styles.netCard
              }
            >

              <Text
                style={
                  styles.netLabel
                }
              >
                💼 Efectivo neto en caja
              </Text>

              <Text
                style={
                  styles.netValue
                }
              >
                {dinero(
                  cajaData
                    .efectivoDespuesGastos
                )}
              </Text>

            </View>

          </View>


          {/* =================================================
              CUENTA INDIVIDUAL
          ================================================= */}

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
                👥 Cuenta de vendedores
              </Text>

              <Text
                style={
                  styles.sectionSubtitle
                }
              >
                Cuenta individual por vendedor
              </Text>

            </View>

          </View>


          {/* =================================================
              BUSCADOR
          ================================================= */}

          <View
            style={
              styles.searchCard
            }
          >

            <Text
              style={
                styles.searchTitle
              }
            >
              🔍 Buscar vendedor
            </Text>

            <TextInput
              style={
                styles.searchInput
              }
              placeholder="José, Ricardo, Clever..."
              placeholderTextColor="#999"
              value={
                busquedaNombre
              }
              onChangeText={
                setBusquedaNombre
              }
              autoCapitalize="none"
            />

          </View>


          {/* =================================================
              VENDEDORES
          ================================================= */}

          {vendedoresFiltrados.length >
          0 ? (

            vendedoresFiltrados.map(
              (
                vendedor,
                index
              ) => (

                <View
                  key={
                    vendedor.idVendedor ||
                    `${vendedor.nombre}-${index}`
                  }
                  style={
                    styles.vendorCard
                  }
                >

                  {/* NOMBRE */}

                  <View
                    style={
                      styles.vendorHeader
                    }
                  >

                    <View
                      style={
                        styles.avatar
                      }
                    >

                      <Text
                        style={
                          styles.avatarText
                        }
                      >
                        {String(
                          vendedor.nombre ||
                          'V'
                        )
                          .charAt(0)
                          .toUpperCase()}
                      </Text>

                    </View>

                    <View>

                      <Text
                        style={
                          styles.vendorName
                        }
                      >
                        {vendedor.nombre ||
                          'Vendedor'}
                      </Text>

                      {vendedor.idVendedor && (

                        <Text
                          style={
                            styles.vendorId
                          }
                        >
                          ID: {
                            vendedor.idVendedor
                          }
                        </Text>

                      )}

                    </View>

                  </View>


                  <View
                    style={
                      styles.vendorDivider
                    }
                  />


                  {/* TOTAL VENTA */}

                  <View
                    style={
                      styles.vendorRow
                    }
                  >

                    <Text
                      style={
                        styles.vendorLabel
                      }
                    >
                      🛒 Total de venta
                    </Text>

                    <Text
                      style={
                        styles.vendorValue
                      }
                    >
                      {dinero(
                        vendedor.ventas
                      )}
                    </Text>

                  </View>


                  {/* YAPE */}

                  <View
                    style={
                      styles.vendorRow
                    }
                  >

                    <Text
                      style={
                        styles.vendorLabel
                      }
                    >
                      📱 Total de Yape
                    </Text>

                    <Text
                      style={
                        styles.vendorValueYape
                      }
                    >
                      {dinero(
                        vendedor.yape
                      )}
                    </Text>

                  </View>


                  {/* EFECTIVO */}

                  <View
                    style={
                      styles.vendorRow
                    }
                  >

                    <Text
                      style={
                        styles.vendorLabel
                      }
                    >
                      💵 Total en efectivo
                    </Text>

                    <Text
                      style={
                        styles.vendorValueCash
                      }
                    >
                      {dinero(
                        vendedor.efectivo
                      )}
                    </Text>

                  </View>


                  {/* PRESTAMOS */}

                  <View
                    style={
                      styles.vendorRow
                    }
                  >

                    <Text
                      style={
                        styles.vendorLabel
                      }
                    >
                      🤝 Préstamo de balón
                    </Text>

                    <Text
                      style={
                        styles.vendorValueLoan
                      }
                    >
                      {
                        numero(
                          vendedor.prestamosBalones
                        )
                      } balones
                    </Text>

                  </View>


                  {/* FIADOS */}

                  <View
                    style={
                      styles.vendorRow
                    }
                  >

                    <Text
                      style={
                        styles.vendorLabel
                      }
                    >
                      💳 Plata por pagar
                    </Text>

                    <Text
                      style={
                        styles.vendorValueDebt
                      }
                    >
                      {dinero(
                        vendedor.plataPorPagar
                      )}
                    </Text>

                  </View>

                </View>

              )

            )

          ) : (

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
                👤
              </Text>

              <Text
                style={
                  styles.emptyTitle
                }
              >
                No hay vendedores
              </Text>

              <Text
                style={
                  styles.emptyText
                }
              >
                No se encontró ningún
                vendedor con ese nombre.
              </Text>

            </View>

          )}


          {/* =================================================
              BALANCE DE BALONES
          ================================================= */}

          <View
            style={
              styles.balonesCard
            }
          >

            <Text
              style={
                styles.balonesTitle
              }
            >
              📦 Balance de balones
            </Text>

            <Text
              style={
                styles.balonesSubtitle
              }
            >
              Estado general del inventario
            </Text>


            <View
              style={
                styles.balonesGrid
              }
            >

              {/* TOTAL */}

              <View
                style={
                  styles.balanceItem
                }
              >

                <Text
                  style={
                    styles.balanceIcon
                  }
                >
                  📦
                </Text>

                <Text
                  style={
                    styles.balanceNumber
                  }
                >
                  {
                    numero(
                      cajaData.totalBalones
                    )
                  }
                </Text>

                <Text
                  style={
                    styles.balanceLabel
                  }
                >
                  Total de balones
                </Text>

              </View>


              {/* VACIOS */}

              <View
                style={
                  styles.balanceItem
                }
              >

                <Text
                  style={
                    styles.balanceIcon
                  }
                >
                  ⚪
                </Text>

                <Text
                  style={
                    styles.balanceNumber
                  }
                >
                  {
                    numero(
                      cajaData
                        .totalBalonesVacios
                    )
                  }
                </Text>

                <Text
                  style={
                    styles.balanceLabel
                  }
                >
                  Balones vacíos
                </Text>

              </View>


              {/* LLENOS */}

              <View
                style={
                  styles.balanceItem
                }
              >

                <Text
                  style={
                    styles.balanceIcon
                  }
                >
                  🔵
                </Text>

                <Text
                  style={
                    styles.balanceNumber
                  }
                >
                  {
                    numero(
                      cajaData
                        .totalBalonesLlenos
                    )
                  }
                </Text>

                <Text
                  style={
                    styles.balanceLabel
                  }
                >
                  Balones llenos
                </Text>

              </View>


              {/* PRESTADOS */}

              <View
                style={
                  styles.balanceItem
                }
              >

                <Text
                  style={
                    styles.balanceIcon
                  }
                >
                  🤝
                </Text>

                <Text
                  style={
                    styles.balanceNumber
                  }
                >
                  {
                    numero(
                      cajaData
                        .totalBalonesPrestados
                    )
                  }
                </Text>

                <Text
                  style={
                    styles.balanceLabel
                  }
                >
                  Balones prestados
                </Text>

              </View>

            </View>

          </View>


          {/* =================================================
              PIE
          ================================================= */}

          <View
            style={
              styles.footer
            }
          >

            <Text
              style={
                styles.footerText
              }
            >
              🔄 Desliza hacia abajo
              para actualizar
            </Text>

          </View>

        </>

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
    backgroundColor: '#f4f6f8',
  },

  container: {
    padding: 18,
    paddingBottom: 40,
  },


  /* HEADER */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  headerIcon: {
    fontSize: 40,
    marginRight: 12,
  },

  headerTextContainer: {
    flex: 1,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1f2937',
  },

  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },


  /* FILTRO */

  filterCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 15,
    marginBottom: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  filterTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 10,
  },

  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  dateInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    color: '#111827',
  },

  filterButton: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },

  allButton: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#6b7280',
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },


  /* LOADING */

  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },

  loadingText: {
    marginTop: 8,
    color: '#6b7280',
  },


  /* TOTAL */

  totalCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 22,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  cardHeaderIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#ecfdf5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  totalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#111827',
  },

  cardSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },

  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 15,
  },

  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },

  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rowIcon: {
    fontSize: 18,
    marginRight: 8,
  },

  totalLabel: {
    fontSize: 14,
    color: '#374151',
  },

  totalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#16a34a',
  },

  yapeValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#7c3aed',
  },

  cashValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2563eb',
  },

  expenseValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#dc2626',
  },

  netCard: {
    marginTop: 5,
    backgroundColor: '#eff6ff',
    borderRadius: 13,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  netLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e3a8a',
  },

  netValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1d4ed8',
  },


  /* SECCIÓN VENDEDORES */

  sectionHeader: {
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1f2937',
  },

  sectionSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 3,
  },


  /* BUSCADOR */

  searchCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 15,
    elevation: 2,
  },

  searchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
  },

  searchInput: {
    height: 46,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 11,
    paddingHorizontal: 13,
    backgroundColor: '#f9fafb',
    color: '#111827',
    fontSize: 14,
  },


  /* VENDEDOR */

  vendorCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 13,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  vendorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  avatarText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1d4ed8',
  },

  vendorName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },

  vendorId: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },

  vendorDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 13,
  },

  vendorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },

  vendorLabel: {
    fontSize: 13,
    color: '#4b5563',
    flex: 1,
  },

  vendorValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#16a34a',
  },

  vendorValueYape: {
    fontSize: 14,
    fontWeight: '800',
    color: '#7c3aed',
  },

  vendorValueCash: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2563eb',
  },

  vendorValueLoan: {
    fontSize: 14,
    fontWeight: '800',
    color: '#d97706',
  },

  vendorValueDebt: {
    fontSize: 14,
    fontWeight: '800',
    color: '#dc2626',
  },


  /* SIN RESULTADOS */

  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
    marginBottom: 20,
  },

  emptyIcon: {
    fontSize: 35,
    marginBottom: 8,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
  },

  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    marginTop: 5,
    fontSize: 13,
  },


  /* BALONES */

  balonesCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginTop: 5,
    elevation: 2,
  },

  balonesTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1f2937',
  },

  balonesSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 3,
    marginBottom: 15,
  },

  balonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  balanceItem: {
    width: '48%',
    backgroundColor: '#f9fafb',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
  },

  balanceIcon: {
    fontSize: 24,
    marginBottom: 5,
  },

  balanceNumber: {
    fontSize: 23,
    fontWeight: '900',
    color: '#111827',
  },

  balanceLabel: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 3,
  },


  /* FOOTER */

  footer: {
    alignItems: 'center',
    marginTop: 15,
  },

  footerText: {
    color: '#9ca3af',
    fontSize: 12,
  },

});