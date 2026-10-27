
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

// =====================================
// FUNCIONES AUXILIARES
// =====================================

const soles = (n) =>
  `S/ ${Number(n || 0).toFixed(2)}`;

const fechaLocal = (valor) => {
  const d = new Date(valor);

  if (Number.isNaN(d.getTime())) return "";

  return (
    `${d.getFullYear()}-` +
    `${String(d.getMonth() + 1).padStart(2, "0")}-` +
    `${String(d.getDate()).padStart(2, "0")}`
  );
};

const fechaBonita = (f) =>
  f ? f.split("-").reverse().join("/") : "";

const tipo = (categoria) => {
  if (
    !categoria ||
    categoria === "Sin clasificar"
  ) {
    return "Sin clasificar";
  }

  return [
    "Bebidas",
    "Bebidas alcohólicas",
  ].includes(categoria)
    ? "Bebidas"
    : "Comidas";
};

const nombreProducto = (producto) =>
  producto.varianteNombre
    ? `${producto.nombre} - ${producto.varianteNombre}`
    : producto.nombre;

const nombreMes = (anio, mes) =>
  new Date(anio, mes, 1).toLocaleDateString(
    "es-PE",
    {
      month: "long",
      year: "numeric",
    }
  );

const claveFecha = (anio, mes, dia) =>
  `${anio}-${String(mes + 1).padStart(2, "0")}-` +
  `${String(dia).padStart(2, "0")}`;

const cambiarMes = (anio, mes, diferencia) => {
  const d = new Date(
    anio,
    mes + diferencia,
    1
  );

  return [d.getFullYear(), d.getMonth()];
};

// =====================================
// ESTADÍSTICAS POR CATEGORÍA
// =====================================

function calcularResumen(ventas, categoria) {
  let unidades = 0;
  let ingresos = 0;

  for (const venta of ventas) {
    for (const producto of venta.productos || []) {
      if (
        tipo(producto.categoria) !== categoria
      ) {
        continue;
      }

      unidades += Number(
        producto.cantidad || 0
      );

      ingresos += Number(
        producto.subtotal || 0
      );
    }
  }

  return { unidades, ingresos };
}

// =====================================
// RANKING: SOLO PRODUCTOS VENDIDOS
// =====================================

function calcularRanking(ventas, categoria) {
  const mapa = new Map();

  for (const venta of ventas) {
    for (const producto of venta.productos || []) {
      if (
        tipo(producto.categoria) !== categoria
      ) {
        continue;
      }

      const nombre = nombreProducto(producto);

      const clave = JSON.stringify([
        producto.menuId ?? null,
        producto.varianteId ?? null,
        nombre,
      ]);

      if (!mapa.has(clave)) {
        mapa.set(clave, {
          clave,
          nombre,
          unidades: 0,
          ingresos: 0,
        });
      }

      const item = mapa.get(clave);

      item.unidades += Number(
        producto.cantidad || 0
      );

      item.ingresos += Number(
        producto.subtotal || 0
      );
    }
  }

  return [...mapa.values()]
    .filter((producto) => producto.unidades > 0)
    .sort(
      (a, b) =>
        b.unidades - a.unidades ||
        b.ingresos - a.ingresos ||
        a.nombre.localeCompare(b.nombre)
    );
}

// =====================================
// COMPONENTES AUXILIARES
// =====================================

function Boton({ titulo, activo, onPress }) {
  return (
    <TouchableOpacity
      style={[
        s.botonFiltro,
        activo && s.botonActivo,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          s.textoFiltro,
          activo && s.textoActivo,
        ]}
      >
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

function Tarjeta({
  titulo,
  valor,
  detalle,
  ancho,
}) {
  return (
    <View
      style={[
        s.tarjeta,
        { width: ancho },
      ]}
    >
      <Text style={s.etiqueta}>
        {titulo}
      </Text>

      <Text style={s.valor}>
        {valor}
      </Text>

      {!!detalle && (
        <Text style={s.secundario}>
          {detalle}
        </Text>
      )}
    </View>
  );
}

function FilaRanking({
  producto,
  posicion,
  maximo,
}) {
  const porcentaje = maximo
    ? (producto.unidades / maximo) * 100
    : 0;

  return (
    <View style={s.rankingFila}>
      <View style={s.fila}>
        <Text style={s.nombreItem}>
          {posicion}. {producto.nombre}
        </Text>

        <Text style={s.cantidad}>
          {producto.unidades} uds.
        </Text>
      </View>

      <View style={s.fondoBarra}>
        <View
          style={[
            s.barra,
            { width: `${porcentaje}%` },
          ]}
        />
      </View>

      <Text style={s.secundario}>
        Ingresos: {soles(producto.ingresos)}
      </Text>
    </View>
  );
}

// =====================================
// PANTALLA PRINCIPAL
// =====================================

export default function ReporteVentasScreen({
  ventas = [],
  menus = [],
  onVolver,
}) {
  const { width } = useWindowDimensions();

  const ahora = new Date();
  const hoy = fechaLocal(ahora);

  // FILTROS
  const [filtro, setFiltro] = useState("todas");

  const [diaElegido, setDiaElegido] =
    useState(hoy);

  const [mesElegido, setMesElegido] = useState([
    ahora.getFullYear(),
    ahora.getMonth(),
  ]);

  const [rangoInicio, setRangoInicio] =
    useState(hoy);

  const [rangoFin, setRangoFin] =
    useState(hoy);

  const [campoRango, setCampoRango] =
    useState("inicio");

  // CALENDARIO
  const [
    mostrarCalendario,
    setMostrarCalendario,
  ] = useState(false);

  const [vistaAnio, setVistaAnio] = useState(
    ahora.getFullYear()
  );

  const [vistaMes, setVistaMes] = useState(
    ahora.getMonth()
  );

  // RANKING
  const [seccion, setSeccion] =
    useState("Comidas");

  const [modalRanking, setModalRanking] =
    useState(false);

  // HISTORIAL
  const [modalPedidos, setModalPedidos] =
    useState(false);

  const [
    categoriaHistorial,
    setCategoriaHistorial,
  ] = useState("Todos");

  const [pedidoActivo, setPedidoActivo] =
    useState(null);

  // =====================================
  // CAMBIAR MES
  // =====================================

  const navegarMes = (cantidad) => {
    const [anio, mes] = cambiarMes(
      vistaAnio,
      vistaMes,
      cantidad
    );

    setVistaAnio(anio);
    setVistaMes(mes);
  };

  const navegarMesElegido = (cantidad) => {
    setMesElegido(([anio, mes]) =>
      cambiarMes(anio, mes, cantidad)
    );
  };

  // =====================================
  // SELECCIONAR DÍA / RANGO
  // =====================================

  const seleccionarDia = (fecha) => {
    if (filtro === "rango") {
      if (campoRango === "inicio") {
        setRangoInicio(fecha);

        if (fecha > rangoFin) {
          setRangoFin(fecha);
        }

        setCampoRango("fin");
      } else {
        if (fecha < rangoInicio) {
          setRangoInicio(fecha);
          setRangoFin(fecha);
        } else {
          setRangoFin(fecha);
        }

        setMostrarCalendario(false);
      }
    } else {
      setDiaElegido(fecha);
      setMostrarCalendario(false);
    }
  };

  const activarFiltro = (nuevo) => {
    setFiltro(nuevo);

    setMostrarCalendario(
      nuevo === "dia" ||
      nuevo === "rango"
    );

    if (nuevo === "rango") {
      setCampoRango("inicio");
    }
  };

  // =====================================
  // PREPARAR CALENDARIO
  // =====================================

  const fechasConVentas = new Set(
    ventas.map((venta) =>
      fechaLocal(venta.fecha)
    )
  );

  const primerDia =
    (
      new Date(
        vistaAnio,
        vistaMes,
        1
      ).getDay() + 6
    ) % 7;

  const diasMes = new Date(
    vistaAnio,
    vistaMes + 1,
    0
  ).getDate();

  const celdas = [
    ...Array(primerDia).fill(null),

    ...Array.from(
      { length: diasMes },
      (_, indice) => indice + 1
    ),
  ];

  // =====================================
  // FILTRAR VENTAS POR FECHA
  // =====================================

  const ventasFiltradas = ventas.filter(
    (venta) => {
      const fecha = fechaLocal(
        venta.fecha
      );

      if (filtro === "todas") {
        return true;
      }

      if (filtro === "hoy") {
        return fecha === hoy;
      }

      if (filtro === "dia") {
        return fecha === diaElegido;
      }

      if (filtro === "mes") {
        const mesSeleccionado = claveFecha(
          mesElegido[0],
          mesElegido[1],
          1
        ).slice(0, 7);

        return (
          fecha.slice(0, 7) ===
          mesSeleccionado
        );
      }

      // Rango inclusivo
      return (
        fecha >= rangoInicio &&
        fecha <= rangoFin
      );
    }
  );

  const ventasOrdenadas = [
    ...ventasFiltradas,
  ].sort(
    (a, b) =>
      new Date(b.fecha).getTime() -
        new Date(a.fecha).getTime() ||
      Number(b.id) - Number(a.id)
  );

  // =====================================
  // RESUMEN GENERAL
  // =====================================

  const totalVentas =
    ventasFiltradas.reduce(
      (suma, venta) =>
        suma + Number(venta.total || 0),
      0
    );

  const totalPedidos =
    ventasFiltradas.length;

  const totalUnidades =
    ventasFiltradas.reduce(
      (suma, venta) =>
        suma +
        (venta.productos || []).reduce(
          (acumulado, producto) =>
            acumulado +
            Number(producto.cantidad || 0),
          0
        ),
      0
    );

  const ticketPromedio = totalPedidos
    ? totalVentas / totalPedidos
    : 0;

  // =====================================
  // VENTAS POR CATEGORÍA
  // =====================================

  const comidas = calcularResumen(
    ventasFiltradas,
    "Comidas"
  );

  const bebidas = calcularResumen(
    ventasFiltradas,
    "Bebidas"
  );

  const sinClasificar = calcularResumen(
    ventasFiltradas,
    "Sin clasificar"
  );

  // =====================================
  // RANKING Y TOP 3
  // =====================================

  const ranking = calcularRanking(
    ventasFiltradas,
    seccion
  );

  const topTres = ranking.slice(0, 3);

  const maximo =
    ranking[0]?.unidades || 1;

  // =====================================
  // PEDIDOS POR CATEGORÍA
  // =====================================

  const pedidosFiltrados =
    ventasOrdenadas.filter((venta) => {
      if (categoriaHistorial === "Todos") {
        return true;
      }

      return (
        venta.productos || []
      ).some(
        (producto) =>
          tipo(producto.categoria) ===
          categoriaHistorial
      );
    });

  // =====================================
  // TEXTO DEL PERÍODO
  // =====================================

  let periodo = "Todas las fechas";

  if (filtro === "hoy") {
    periodo =
      `Hoy · ${fechaBonita(hoy)}`;
  } else if (filtro === "dia") {
    periodo = fechaBonita(diaElegido);
  } else if (filtro === "mes") {
    periodo = nombreMes(
      mesElegido[0],
      mesElegido[1]
    );
  } else if (filtro === "rango") {
    periodo =
      `${fechaBonita(rangoInicio)} al ` +
      fechaBonita(rangoFin);
  }

  const anchoTarjeta =
    width >= 1000 ? "23.5%" : "48%";

  // =====================================
  // INTERFAZ
  // =====================================

  return (
    <View style={s.contenedor}>
      {/* ENCABEZADO */}
      <View style={s.encabezado}>
        <View
          style={{ flexShrink: 1 }}
        >
          <Text style={s.titulo}>
            Reporte de ventas
          </Text>

          <Text style={s.subtitulo}>
            Estadísticas y pedidos del stand
          </Text>
        </View>

        <TouchableOpacity
          style={s.volver}
          onPress={onVolver}
        >
          <Text style={s.textoVolver}>
            ← Administración
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={s.contenido}
      >
        {/* =================================
            FILTROS
        ================================= */}

        <View style={s.panel}>
          <Text style={s.subseccion}>
            Consultar ventas
          </Text>

          <View style={s.filaBotones}>
            {[
              ["todas", "Todas"],
              ["hoy", "Hoy"],
              ["dia", "Día"],
              ["mes", "Mes"],
              ["rango", "Rango"],
            ].map(([id, texto]) => (
              <Boton
                key={id}
                titulo={texto}
                activo={filtro === id}
                onPress={() =>
                  activarFiltro(id)
                }
              />
            ))}
          </View>

          {/* SELECCIONAR MES */}
          {filtro === "mes" && (
            <View style={s.selectorMes}>
              <TouchableOpacity
                style={s.botonMes}
                onPress={() =>
                  navegarMesElegido(-1)
                }
              >
                <Text style={s.flecha}>
                  ‹
                </Text>
              </TouchableOpacity>

              <Text style={s.mesTitulo}>
                {nombreMes(
                  mesElegido[0],
                  mesElegido[1]
                )}
              </Text>

              <TouchableOpacity
                style={s.botonMes}
                onPress={() =>
                  navegarMesElegido(1)
                }
              >
                <Text style={s.flecha}>
                  ›
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* SELECCIONAR RANGO */}
          {filtro === "rango" && (
            <View>
              <Text style={s.secundario}>
                Elige primero la fecha inicial
                y después la final en el
                calendario. Se incluyen ambos días.
              </Text>

              <View
                style={[
                  s.filaBotones,
                  { marginTop: 12 },
                ]}
              >
                <Boton
                  titulo={
                    `Desde: ${fechaBonita(rangoInicio)}`
                  }
                  activo={
                    campoRango === "inicio"
                  }
                  onPress={() => {
                    setCampoRango("inicio");
                    setMostrarCalendario(true);
                  }}
                />

                <Boton
                  titulo={
                    `Hasta: ${fechaBonita(rangoFin)}`
                  }
                  activo={
                    campoRango === "fin"
                  }
                  onPress={() => {
                    setCampoRango("fin");
                    setMostrarCalendario(true);
                  }}
                />
              </View>
            </View>
          )}

          {/* SELECCIONAR DÍA */}
          {filtro === "dia" && (
            <TouchableOpacity
              onPress={() =>
                setMostrarCalendario(
                  (anterior) => !anterior
                )
              }
            >
              <Text style={s.enlace}>
                 Elegir día:{" "}
                {fechaBonita(diaElegido)}
              </Text>
            </TouchableOpacity>
          )}

          {/* CALENDARIO */}
          {mostrarCalendario &&
            (
              filtro === "dia" ||
              filtro === "rango"
            ) && (
              <View style={s.calendario}>
                <View style={s.selectorMes}>
                  <TouchableOpacity
                    style={s.botonMes}
                    onPress={() =>
                      navegarMes(-1)
                    }
                  >
                    <Text style={s.flecha}>
                      ‹
                    </Text>
                  </TouchableOpacity>

                  <Text style={s.mesTitulo}>
                    {nombreMes(
                      vistaAnio,
                      vistaMes
                    )}
                  </Text>

                  <TouchableOpacity
                    style={s.botonMes}
                    onPress={() =>
                      navegarMes(1)
                    }
                  >
                    <Text style={s.flecha}>
                      ›
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={s.gridCalendario}>
                  {[
                    "L",
                    "M",
                    "M",
                    "J",
                    "V",
                    "S",
                    "D",
                  ].map((dia, indice) => (
                    <View
                      key={`sem-${indice}`}
                      style={s.celda}
                    >
                      <Text style={s.diaSemana}>
                        {dia}
                      </Text>
                    </View>
                  ))}

                  {celdas.map((dia, indice) => {
                    if (!dia) {
                      return (
                        <View
                          key={`v-${indice}`}
                          style={s.celda}
                        />
                      );
                    }

                    const fecha = claveFecha(
                      vistaAnio,
                      vistaMes,
                      dia
                    );

                    const seleccionado =
                      filtro === "dia"
                        ? fecha === diaElegido
                        : fecha >= rangoInicio &&
                          fecha <= rangoFin;

                    const tieneVentas =
                      fechasConVentas.has(fecha);

                    return (
                      <View
                        key={fecha}
                        style={s.celda}
                      >
                        <TouchableOpacity
                          style={[
                            s.botonDia,
                            fecha === hoy &&
                              s.diaHoy,
                            seleccionado &&
                              s.diaElegido,
                          ]}
                          onPress={() =>
                            seleccionarDia(fecha)
                          }
                        >
                          <Text
                            style={[
                              s.numeroDia,
                              seleccionado &&
                                s.numeroBlanco,
                            ]}
                          >
                            {dia}
                          </Text>

                          {tieneVentas && (
                            <View
                              style={[
                                s.punto,
                                seleccionado &&
                                  s.puntoBlanco,
                              ]}
                            />
                          )}
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>

                <Text style={s.nota}>
                  Los puntos indican días con ventas.
                </Text>
              </View>
            )}

          <Text style={s.periodo}>
            Mostrando: {periodo}
          </Text>
        </View>

        {/* =================================
            RESUMEN GENERAL
        ================================= */}

        <Text style={s.seccion}>
          Resumen general
        </Text>

        <View style={s.gridTarjetas}>
          <Tarjeta
            titulo="Ventas totales"
            valor={soles(totalVentas)}
            ancho={anchoTarjeta}
          />

          <Tarjeta
            titulo="Pedidos registrados"
            valor={totalPedidos}
            ancho={anchoTarjeta}
          />

          <Tarjeta
            titulo="Productos vendidos"
            valor={totalUnidades}
            ancho={anchoTarjeta}
          />

          <Tarjeta
            titulo="Ticket promedio"
            valor={soles(ticketPromedio)}
            ancho={anchoTarjeta}
          />
        </View>

        {/* =================================
            COMIDAS Y BEBIDAS
        ================================= */}

        <Text style={s.seccion}>
          Ventas por categoría
        </Text>

        <View style={s.gridTarjetas}>
          <Tarjeta
            titulo=" Comidas"
            valor={soles(comidas.ingresos)}
            detalle={
              `${comidas.unidades} unidades vendidas`
            }
            ancho="48%"
          />

          <Tarjeta
            titulo=" Bebidas"
            valor={soles(bebidas.ingresos)}
            detalle={
              `${bebidas.unidades} unidades vendidas`
            }
            ancho="48%"
          />
        </View>

        {sinClasificar.unidades > 0 && (
          <View style={s.panel}>
            <Text style={s.nombreItem}>
              Ventas anteriores sin clasificar
            </Text>

            <Text style={s.secundario}>
              {sinClasificar.unidades} uds. ·{" "}
              {soles(sinClasificar.ingresos)}
            </Text>

            <Text style={s.nota}>
              Están incluidas en el total general.
            </Text>
          </View>
        )}

        {/* =================================
            TOP 3 DE PRODUCTOS
        ================================= */}

        <Text style={s.seccion}>
          Popularidad de productos
        </Text>

        <View style={s.filaBotones}>
          {["Comidas", "Bebidas"].map(
            (categoria) => (
              <Boton
                key={categoria}
                titulo={
                  categoria === "Comidas"
                    ? " Comidas"
                    : " Bebidas"
                }
                activo={seccion === categoria}
                onPress={() =>
                  setSeccion(categoria)
                }
              />
            )
          )}
        </View>

        <View style={s.panel}>
          <Text style={s.subseccion}>
            Top 3 de {seccion.toLowerCase()}
          </Text>

          <Text
            style={[
              s.secundario,
              { marginBottom: 16 },
            ]}
          >
            Productos más pedidos durante
            el período seleccionado.
          </Text>

          {topTres.length > 0 ? (
            topTres.map((producto, indice) => (
              <FilaRanking
                key={producto.clave}
                producto={producto}
                posicion={indice + 1}
                maximo={maximo}
              />
            ))
          ) : (
            <Text style={s.mensaje}>
              Aún no hay ventas de{" "}
              {seccion.toLowerCase()}.
            </Text>
          )}

          {ranking.length > 0 && (
            <TouchableOpacity
              style={s.botonNegro}
              onPress={() =>
                setModalRanking(true)
              }
            >
              <Text style={s.textoNegro}>
                Ver ranking completo →
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* =================================
            HISTORIAL DE PEDIDOS
        ================================= */}

        <TouchableOpacity
          style={s.botonNegro}
          onPress={() => {
            setCategoriaHistorial(seccion);
            setPedidoActivo(null);
            setModalPedidos(true);
          }}
        >
          <Text style={s.textoNegro}>
             Ver pedidos registrados
          </Text>
        </TouchableOpacity>

        <Text
          style={[
            s.nota,
            { textAlign: "center" },
          ]}
        >
          Consulta los pedidos por categoría
          y período.
        </Text>
      </ScrollView>

      {/* =================================
          MODAL DEL RANKING COMPLETO
      ================================= */}

      <Modal
        visible={modalRanking}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setModalRanking(false)
        }
      >
        <View style={s.fondoModal}>
          <View style={s.contenedorModal}>
            <View style={s.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={s.modalTitulo}>
                  Ranking completo
                </Text>

                <Text style={s.modalSubtitulo}>
                  {seccion} · {periodo}
                </Text>
              </View>

              <TouchableOpacity
                style={s.cerrar}
                onPress={() =>
                  setModalRanking(false)
                }
              >
                <Text style={s.textoCerrar}>
                  ✕
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={s.modalContenido}
            >
              {ranking.length > 0 ? (
                ranking.map(
                  (producto, indice) => (
                    <FilaRanking
                      key={producto.clave}
                      producto={producto}
                      posicion={indice + 1}
                      maximo={maximo}
                    />
                  )
                )
              ) : (
                <Text style={s.mensaje}>
                  Sin ventas en este período.
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* =================================
          MODAL DE PEDIDOS
      ================================= */}

      <Modal
        visible={modalPedidos}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setModalPedidos(false);
          setPedidoActivo(null);
        }}
      >
        <View style={s.fondoModal}>
          <View style={s.contenedorModal}>
            <View style={s.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={s.modalTitulo}>
                  {pedidoActivo
                    ? `Pedido #${pedidoActivo.id}`
                    : "Pedidos registrados"}
                </Text>

                <Text style={s.modalSubtitulo}>
                  {periodo}
                </Text>
              </View>

              <TouchableOpacity
                style={s.cerrar}
                onPress={() => {
                  setModalPedidos(false);
                  setPedidoActivo(null);
                }}
              >
                <Text style={s.textoCerrar}>
                  ✕
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={s.modalContenido}
            >
              {pedidoActivo ? (
                <>
                  {/* VOLVER A LISTA */}
                  <TouchableOpacity
                    onPress={() =>
                      setPedidoActivo(null)
                    }
                  >
                    <Text
                      style={[
                        s.enlace,
                        { marginBottom: 15 },
                      ]}
                    >
                      ← Volver a los pedidos
                    </Text>
                  </TouchableOpacity>

                  <Text
                    style={[
                      s.secundario,
                      { marginBottom: 15 },
                    ]}
                  >
                    {new Date(
                      pedidoActivo.fecha
                    ).toLocaleString("es-PE")}
                  </Text>

                  {/* PRODUCTOS DEL PEDIDO */}
                  {(pedidoActivo.productos || []).map(
                    (producto, indice) => (
                      <View
                        key={indice}
                        style={s.productoDetalle}
                      >
                        <View style={s.fila}>
                          <Text style={s.nombreItem}>
                            {producto.cantidad} ×{" "}
                            {nombreProducto(producto)}
                          </Text>

                          <Text style={s.cantidad}>
                            {soles(producto.subtotal)}
                          </Text>
                        </View>

                        <Text style={s.secundario}>
                          {tipo(producto.categoria)}
                          {" · "}
                          {soles(
                            producto.precioUnitario
                          )} c/u
                        </Text>

                        {!!producto.cremas?.length && (
                          <Text style={s.secundario}>
                            Cremas:{" "}
                            {producto.cremas.join(", ")}
                          </Text>
                        )}
                      </View>
                    )
                  )}

                  <View style={s.divisor} />

                  <View style={s.fila}>
                    <Text style={s.totalPedido}>
                      Total del pedido
                    </Text>

                    <Text style={s.totalPedido}>
                      {soles(pedidoActivo.total)}
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  {/* FILTROS DEL HISTORIAL */}
                  <Text style={s.nombreItem}>
                    Filtrar pedidos
                  </Text>

                  <View
                    style={[
                      s.filaBotones,
                      { marginTop: 12 },
                    ]}
                  >
                    {[
                      "Todos",
                      "Comidas",
                      "Bebidas",
                    ].map((categoria) => (
                      <Boton
                        key={categoria}
                        titulo={categoria}
                        activo={
                          categoriaHistorial ===
                          categoria
                        }
                        onPress={() =>
                          setCategoriaHistorial(
                            categoria
                          )
                        }
                      />
                    ))}
                  </View>

                  <Text
                    style={[
                      s.secundario,
                      { marginBottom: 15 },
                    ]}
                  >
                    {pedidosFiltrados.length} pedido(s)
                    {" · "}
                    {categoriaHistorial}
                  </Text>

                  {/* LISTA DE PEDIDOS */}
                  {pedidosFiltrados.length > 0 ? (
                    pedidosFiltrados.map((venta) => (
                      <TouchableOpacity
                        key={String(venta.id)}
                        style={s.tarjetaPedido}
                        onPress={() =>
                          setPedidoActivo(venta)
                        }
                      >
                        <View style={s.fila}>
                          <Text style={s.nombreItem}>
                            Pedido #
                            {String(venta.id)
                              .padStart(3, "0")}
                          </Text>

                          <Text style={s.totalPedido}>
                            {soles(venta.total)}
                          </Text>
                        </View>

                        <Text style={s.secundario}>
                          {new Date(
                            venta.fecha
                          ).toLocaleString("es-PE")}
                        </Text>

                        <View style={s.divisor} />

                        {(venta.productos || [])
                          .filter(
                            (producto) =>
                              categoriaHistorial ===
                                "Todos" ||
                              tipo(
                                producto.categoria
                              ) === categoriaHistorial
                          )
                          .map((producto, indice) => (
                            <Text
                              key={indice}
                              style={s.secundario}
                            >
                              {producto.cantidad} ×{" "}
                              {nombreProducto(producto)}
                            </Text>
                          ))}

                        <Text style={s.verDetalle}>
                          Ver pedido completo →
                        </Text>
                      </TouchableOpacity>
                    ))
                  ) : (
                    <Text style={s.mensaje}>
                      No hay pedidos para
                      esta selección.
                    </Text>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// =====================================
// ESTILOS
// =====================================

const s = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  encabezado: {
    backgroundColor: "#111111",
    padding: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },

  titulo: {
    fontSize: 25,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  subtitulo: {
    color: "#BBBBBB",
    marginTop: 5,
  },

  volver: {
    borderWidth: 1,
    borderColor: "#555555",
    borderRadius: 10,
    padding: 12,
  },

  textoVolver: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  contenido: {
    padding: 20,
    paddingBottom: 50,
  },

  panel: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 15,
    padding: 18,
    marginBottom: 20,
  },

  seccion: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111111",
    marginTop: 12,
    marginBottom: 16,
  },

  subseccion: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 14,
  },

  fila: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  filaBotones: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 15,
  },

  botonFiltro: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  botonActivo: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },

  textoFiltro: {
    color: "#111111",
    fontWeight: "700",
  },

  textoActivo: {
    color: "#FFFFFF",
  },

  periodo: {
    color: "#555555",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 10,
  },

  // SELECCIÓN DE MES
  selectorMes: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginVertical: 12,
  },

  botonMes: {
    width: 39,
    height: 39,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DDDDDD",
    borderWidth: 1,
    borderRadius: 9,
  },

  flecha: {
    fontSize: 25,
    color: "#111111",
  },

  mesTitulo: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    color: "#111111",
    textTransform: "capitalize",
  },

  enlace: {
    color: "#111111",
    fontWeight: "700",
    paddingVertical: 6,
  },

  // CALENDARIO
  calendario: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 390,
    backgroundColor: "#FAFAFA",
    borderWidth: 1,
    borderColor: "#EEEEEE",
    borderRadius: 12,
    padding: 10,
  },

  gridCalendario: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  celda: {
    width: "14.2857%",
    aspectRatio: 1,
    padding: 2,
  },

  diaSemana: {
    textAlign: "center",
    color: "#777777",
    fontWeight: "700",
    marginTop: 8,
  },

  botonDia: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 9,
  },

  diaHoy: {
    borderWidth: 1,
    borderColor: "#111111",
  },

  diaElegido: {
    backgroundColor: "#111111",
  },

  numeroDia: {
    color: "#111111",
    fontWeight: "700",
  },

  numeroBlanco: {
    color: "#FFFFFF",
  },

  punto: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#111111",
    marginTop: 3,
  },

  puntoBlanco: {
    backgroundColor: "#FFFFFF",
  },

  // INDICADORES
  gridTarjetas: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    marginBottom: 24,
  },

  tarjeta: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 15,
    padding: 17,
    minHeight: 110,
  },

  etiqueta: {
    fontSize: 13,
    color: "#777777",
  },

  valor: {
    color: "#111111",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
  },

  secundario: {
    color: "#737373",
    fontSize: 13,
    marginTop: 6,
    flexShrink: 1,
  },

  nombreItem: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
    flexShrink: 1,
    flex: 1,
  },

  cantidad: {
    color: "#111111",
    fontSize: 13,
    fontWeight: "700",
  },

  // RANKING
  rankingFila: {
    marginBottom: 19,
  },

  fondoBarra: {
    height: 9,
    borderRadius: 8,
    backgroundColor: "#EEEEEE",
    overflow: "hidden",
    marginVertical: 9,
  },

  barra: {
    height: "100%",
    borderRadius: 8,
    backgroundColor: "#111111",
  },

  nota: {
    fontSize: 12,
    color: "#777777",
    marginTop: 10,
  },

  mensaje: {
    color: "#737373",
    padding: 14,
    textAlign: "center",
  },

  botonNegro: {
    backgroundColor: "#111111",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
    marginTop: 6,
  },

  textoNegro: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  // MODALES
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
  },

  contenedorModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    width: "100%",
    maxWidth: 650,
    maxHeight: "90%",
    overflow: "hidden",
  },

  modalHeader: {
    backgroundColor: "#111111",
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  modalTitulo: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },

  modalSubtitulo: {
    color: "#BBBBBB",
    marginTop: 4,
  },

  cerrar: {
    width: 38,
    height: 38,
    borderWidth: 1,
    borderColor: "#555555",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  textoCerrar: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
  },

  modalContenido: {
    padding: 18,
    paddingBottom: 30,
  },

  productoDetalle: {
    paddingVertical: 13,
    borderBottomColor: "#EEEEEE",
    borderBottomWidth: 1,
  },

  divisor: {
    height: 1,
    backgroundColor: "#DDDDDD",
    marginVertical: 14,
  },

  totalPedido: {
    color: "#111111",
    fontWeight: "800",
    fontSize: 17,
  },

  tarjetaPedido: {
    backgroundColor: "#F7F7F7",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },

  verDetalle: {
    color: "#111111",
    textAlign: "right",
    fontWeight: "700",
    marginTop: 10,
  },
});
