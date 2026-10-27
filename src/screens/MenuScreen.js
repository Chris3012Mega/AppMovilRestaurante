
import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";

import styles from "../AppStyles";
import MenuCard from "../component/MenuCard";

const esBebida = (categoria) =>
  categoria === "Bebidas" ||
  categoria === "Bebidas alcohólicas";

const dinero = (valor) =>
  `S/ ${Number(valor || 0).toFixed(2)}`;

export default function MenuScreen({
  menus = [],
  pedido = {},
  modificarCantidad,
  onAgregarConfigurado,
}) {
  const [ancho, setAncho] = useState(0);
  const [categoria, setCategoria] = useState("Comidas");

  const [productoActivo, setProductoActivo] =
    useState(null);

  const [varianteElegida, setVarianteElegida] =
    useState(null);

  const [cremasElegidas, setCremasElegidas] =
    useState([]);

  const [cantidadElegida, setCantidadElegida] =
    useState(1);

  const columnas =
    ancho >= 1000 ? 3 :
    ancho >= 520 ? 2 :
    1;

  const espacio = 16;

  const anchoTarjeta =
    ancho > 0
      ? (ancho - espacio * (columnas - 1)) / columnas
      : "100%";

  const productosVisibles = menus.filter((menu) => {
    if (menu.disponible === false) return false;

    const bebida = esBebida(menu.categoria);

    return categoria === "Bebidas"
      ? bebida
      : !bebida;
  });

  const abrirProducto = (menu) => {
    const variantes = (menu.variantes || []).filter(
      (v) => v.disponible !== false
    );

    setProductoActivo(menu);
    setVarianteElegida(variantes[0] || null);
    setCremasElegidas([]);
    setCantidadElegida(1);
  };

  const cerrarProducto = () => {
    setProductoActivo(null);
    setVarianteElegida(null);
    setCremasElegidas([]);
    setCantidadElegida(1);
  };

  const cambiarCrema = (nombre) => {
    setCremasElegidas((anteriores) =>
      anteriores.includes(nombre)
        ? anteriores.filter((c) => c !== nombre)
        : [...anteriores, nombre]
    );
  };

  const avisar = (mensaje) => {
    if (Platform.OS === "web") {
      window.alert(mensaje);
    } else {
      Alert.alert("Aviso", mensaje);
    }
  };

  const agregarConfigurado = () => {
    if (!productoActivo) return;

    const variantes = productoActivo.variantes || [];
    const requiereVariante = variantes.length > 0;

    if (requiereVariante && !varianteElegida) {
      avisar("No hay variantes disponibles.");
      return;
    }

    const precioUnitario = requiereVariante
      ? Number(varianteElegida.precio)
      : Number(productoActivo.precio);

    const configuracion = {
      menuId: productoActivo.id,
      nombre: productoActivo.nombre,
      categoria: productoActivo.categoria || "Comidas",
      varianteId: requiereVariante
        ? varianteElegida.id
        : null,
      varianteNombre: requiereVariante
        ? varianteElegida.nombre
        : null,
      cremas: [...cremasElegidas],
      cantidad: cantidadElegida,
      precioUnitario,
      subtotal: Number(
        (precioUnitario * cantidadElegida).toFixed(2)
      ),
    };

    // El carrito nuevo recibirá toda la configuración.
    // No usar modificarCantidad aquí, porque perdería
    // la variante, las cremas y el precio correspondiente.
    if (typeof onAgregarConfigurado !== "function") {
      avisar(
        "Falta conectar el carrito con las variantes. " +
        "Terminaremos esa conexión en el siguiente paso."
      );
      return;
    }

    onAgregarConfigurado(configuracion);
    cerrarProducto();
  };

  const variantesProducto =
    (productoActivo?.variantes || []).filter(
      (v) => v.disponible !== false
    );

  const cremasProducto =
    (productoActivo?.cremas || [])
      .map((c) =>
        typeof c === "string" ? c : c.nombre
      )
      .filter(Boolean);

  const precioActual =
    productoActivo?.variantes?.length > 0
      ? Number(varianteElegida?.precio || 0)
      : Number(productoActivo?.precio || 0);

  return (
    <View
      style={{ width: "100%" }}
      onLayout={(event) => {
        const nuevoAncho =
          event.nativeEvent.layout.width;

        if (Math.abs(nuevoAncho - ancho) > 1) {
          setAncho(nuevoAncho);
        }
      }}
    >
      {/* CATEGORÍAS */}
      <View style={s.categorias}>
        {["Comidas", "Bebidas"].map((opcion) => (
          <TouchableOpacity
            key={opcion}
            style={[
              s.categoria,
              categoria === opcion && s.categoriaActiva,
            ]}
            onPress={() => setCategoria(opcion)}
          >
            <Text
              style={[
                s.textoCategoria,
                categoria === opcion &&
                  s.textoCategoriaActivo,
              ]}
            >
              {opcion === "Comidas"
                ? " Comidas"
                : " Bebidas"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* TARJETAS */}
      <View style={styles.gridMenus}>
        {productosVisibles.length === 0 ? (
          <Text style={s.vacio}>
            No hay productos disponibles en esta sección.
          </Text>
        ) : (
          productosVisibles.map((menu, index) => (
            <View
              key={menu.id}
              style={{
                width: anchoTarjeta,
                marginRight:
                  (index + 1) % columnas === 0
                    ? 0
                    : espacio,
                marginBottom: espacio,
              }}
            >
              <MenuCard
                menu={menu}
                cantidad={pedido[menu.id] || 0}
                onModificarCantidad={modificarCantidad}
                onSeleccionar={abrirProducto}
              />
            </View>
          ))
        )}
      </View>

      {/* VENTANA DE VARIANTES Y CREMAS */}
      <Modal
        visible={productoActivo !== null}
        transparent
        animationType="fade"
        onRequestClose={cerrarProducto}
      >
        <View style={s.fondoModal}>
          <View style={s.modal}>
            <ScrollView
              contentContainerStyle={s.modalContenido}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={s.titulo}>
                {productoActivo?.nombre}
              </Text>

              {!!productoActivo?.descripcion && (
                <Text style={s.descripcion}>
                  {productoActivo.descripcion}
                </Text>
              )}

              {/* VARIANTES */}
              {productoActivo?.variantes?.length > 0 && (
                <>
                  <Text style={s.subtitulo}>
                    Elige una variante
                  </Text>

                  {variantesProducto.length === 0 ? (
                    <Text style={s.descripcion}>
                      No hay variantes disponibles.
                    </Text>
                  ) : (
                    variantesProducto.map((variante) => {
                      const elegida =
                        varianteElegida?.id === variante.id;

                      return (
                        <TouchableOpacity
                          key={String(variante.id)}
                          style={[
                            s.opcion,
                            elegida && s.opcionActiva,
                          ]}
                          onPress={() =>
                            setVarianteElegida(variante)
                          }
                        >
                          <Text
                            style={[
                              s.textoOpcion,
                              elegida && s.textoOpcionActivo,
                            ]}
                          >
                            {elegida ? "◉ " : "○ "}
                            {variante.nombre}
                          </Text>

                          <Text
                            style={[
                              s.textoPrecio,
                              elegida && s.textoOpcionActivo,
                            ]}
                          >
                            {dinero(variante.precio)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </>
              )}

              {/* CREMAS */}
              {cremasProducto.length > 0 &&
                !esBebida(productoActivo?.categoria) && (
                  <>
                    <Text style={s.subtitulo}>
                      Cremas
                    </Text>

                    <Text style={s.descripcion}>
                      Puedes elegir varias o ninguna.
                    </Text>

                    <View style={s.cremas}>
                      {cremasProducto.map((crema) => {
                        const marcada =
                          cremasElegidas.includes(crema);

                        return (
                          <TouchableOpacity
                            key={crema}
                            style={[
                              s.chip,
                              marcada && s.chipActivo,
                            ]}
                            onPress={() =>
                              cambiarCrema(crema)
                            }
                          >
                            <Text
                              style={[
                                s.textoChip,
                                marcada && s.textoChipActivo,
                              ]}
                            >
                              {marcada ? "✓ " : ""}
                              {crema}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </>
                )}

              {/* CANTIDAD */}
              <Text style={s.subtitulo}>
                Cantidad
              </Text>

              <View style={s.filaCantidad}>
                <TouchableOpacity
                  style={s.botonCantidad}
                  onPress={() =>
                    setCantidadElegida((n) =>
                      Math.max(1, n - 1)
                    )
                  }
                >
                  <Text style={s.textoBotonCantidad}>
                    −
                  </Text>
                </TouchableOpacity>

                <Text style={s.numeroCantidad}>
                  {cantidadElegida}
                </Text>

                <TouchableOpacity
                  style={s.botonCantidad}
                  onPress={() =>
                    setCantidadElegida((n) => n + 1)
                  }
                >
                  <Text style={s.textoBotonCantidad}>
                    +
                  </Text>
                </TouchableOpacity>
              </View>

              {/* PRECIO */}
              <View style={s.total}>
                <Text style={s.textoTotal}>
                  Total
                </Text>

                <Text style={s.valorTotal}>
                  {dinero(precioActual * cantidadElegida)}
                </Text>
              </View>

              <TouchableOpacity
                style={s.botonAgregar}
                onPress={agregarConfigurado}
              >
                <Text style={s.textoAgregar}>
                  Agregar al pedido
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.botonCancelar}
                onPress={cerrarProducto}
              >
                <Text style={s.textoCancelar}>
                  Cancelar
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  categorias: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 22,
  },
  categoria: {
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
  },
  categoriaActiva: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },
  textoCategoria: {
    color: "#111111",
    fontWeight: "700",
    fontSize: 15,
  },
  textoCategoriaActivo: {
    color: "#FFFFFF",
  },
  vacio: {
    color: "#737373",
    padding: 20,
  },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modal: {
    backgroundColor: "#FFFFFF",
    width: "100%",
    maxWidth: 470,
    maxHeight: "90%",
    borderRadius: 18,
    overflow: "hidden",
  },
  modalContenido: {
    padding: 23,
  },
  titulo: {
    fontSize: 23,
    fontWeight: "800",
    color: "#111111",
    marginBottom: 8,
  },
  descripcion: {
    fontSize: 13,
    color: "#777777",
    marginBottom: 14,
  },
  subtitulo: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111111",
    marginTop: 14,
    marginBottom: 12,
  },
  opcion: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 14,
    marginBottom: 9,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  opcionActiva: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },
  textoOpcion: {
    color: "#111111",
    fontWeight: "600",
    flexShrink: 1,
  },
  textoPrecio: {
    color: "#111111",
    fontWeight: "700",
  },
  textoOpcionActivo: {
    color: "#FFFFFF",
  },
  cremas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 6,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: "#F0F0F0",
    borderRadius: 9,
  },
  chipActivo: {
    backgroundColor: "#111111",
  },
  textoChip: {
    color: "#111111",
    fontWeight: "600",
  },
  textoChipActivo: {
    color: "#FFFFFF",
  },
  filaCantidad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  botonCantidad: {
    width: 42,
    height: 42,
    backgroundColor: "#EEEEEE",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 9,
  },
  textoBotonCantidad: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111111",
  },
  numeroCantidad: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111111",
  },
  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 16,
    padding: 14,
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
  },
  textoTotal: {
    fontWeight: "600",
    color: "#555555",
  },
  valorTotal: {
    fontSize: 23,
    fontWeight: "800",
    color: "#111111",
  },
  botonAgregar: {
    backgroundColor: "#111111",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
  },
  textoAgregar: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
  botonCancelar: {
    padding: 15,
    alignItems: "center",
  },
  textoCancelar: {
    color: "#777777",
    fontWeight: "600",
  },
});
