
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  Image,
  ActivityIndicator,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { guardarImagenLocal } from "../services/imagenStorage";

// =====================================
// CONFIGURACIÓN
// =====================================

const CATEGORIAS = [
  "Comidas",
  "Bebidas",
  "Bebidas alcohólicas",
];

const esBebida = (categoria) =>
  categoria === "Bebidas" ||
  categoria === "Bebidas alcohólicas";

const dinero = (valor) =>
  `S/ ${Number(valor || 0).toFixed(2)}`;

const convertirPrecio = (valor) =>
  Number(String(valor).trim().replace(",", "."));

// =====================================
// PANTALLA PRINCIPAL
// =====================================

export default function GestionMenuScreen({
  menus = [],
  onGuardar,
  onVolver,
}) {
  const [editando, setEditando] = useState(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [imagen, setImagen] = useState("");
  const [categoria, setCategoria] = useState("Comidas");

  const [variantes, setVariantes] = useState([]);
  const [nombreVariante, setNombreVariante] = useState("");
  const [precioVariante, setPrecioVariante] = useState("");
  const [varianteEditada, setVarianteEditada] = useState(null);

  const [cremas, setCremas] = useState([]);
  const [nombreCrema, setNombreCrema] = useState("");

  const [guardando, setGuardando] = useState(false);
  const [seleccionandoFoto, setSeleccionandoFoto] =
    useState(false);

  // =====================================
  // MENSAJES
  // =====================================

  const avisar = (mensaje) => {
    if (Platform.OS === "web") {
      window.alert(mensaje);
    } else {
      Alert.alert("Aviso", mensaje);
    }
  };

  // =====================================
  // LIMPIAR FORMULARIO
  // =====================================

  const limpiarFormulario = () => {
    setEditando(null);
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setImagen("");
    setCategoria("Comidas");

    setVariantes([]);
    setNombreVariante("");
    setPrecioVariante("");
    setVarianteEditada(null);

    setCremas([]);
    setNombreCrema("");
  };

  // =====================================
  // EDITAR PRODUCTO
  // =====================================

  const editar = (menu) => {
    if (guardando || seleccionandoFoto) return;

    setEditando(menu.id);
    setNombre(menu.nombre || "");
    setDescripcion(menu.descripcion || "");
    setPrecio(String(menu.precio ?? ""));
    setImagen(menu.imagen || "");
    setCategoria(menu.categoria || "Comidas");

    setVariantes(
      (menu.variantes || []).map((variante, indice) => ({
        id: variante.id ?? null,
        claveVista: `existente-${variante.id ?? indice}`,
        nombre: variante.nombre,
        precio: Number(variante.precio),
        disponible: variante.disponible !== false,
      }))
    );

    setCremas(
      (menu.cremas || [])
        .map((crema) =>
          typeof crema === "string"
            ? crema
            : crema.nombre
        )
        .filter(Boolean)
    );

    setNombreVariante("");
    setPrecioVariante("");
    setVarianteEditada(null);
    setNombreCrema("");
  };

  // =====================================
  // SELECCIONAR FOTOGRAFÍA
  // =====================================

  const seleccionarImagen = async () => {
    if (guardando || seleccionandoFoto) return;

    setSeleccionandoFoto(true);

    try {
      const resultado =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: Platform.OS !== "web",
          quality: 0.5,
          base64: Platform.OS === "web",
        });

      if (
        resultado.canceled ||
        !resultado.assets?.length
      ) {
        return;
      }

      const foto = resultado.assets[0];
      let nuevaImagen;

      if (Platform.OS === "web") {
        if (!foto.base64) {
          throw new Error("No se pudo leer la fotografía.");
        }

        nuevaImagen =
          `data:${foto.mimeType || "image/jpeg"};base64,` +
          foto.base64;

        if (nuevaImagen.length > 1200000) {
          avisar("La fotografía es demasiado grande.");
          return;
        }
      } else {
        nuevaImagen = await guardarImagenLocal(foto.uri);
      }

      setImagen(nuevaImagen);
    } catch (error) {
      console.error("Error al seleccionar foto:", error);
      avisar("No se pudo seleccionar la fotografía.");
    } finally {
      setSeleccionandoFoto(false);
    }
  };

  // =====================================
  // AGREGAR O EDITAR VARIANTE
  // =====================================

  const agregarVariante = () => {
    if (guardando) return;

    const nuevoNombre = nombreVariante.trim();
    const nuevoPrecio = convertirPrecio(precioVariante);

    if (
      !nuevoNombre ||
      !precioVariante.trim() ||
      !Number.isFinite(nuevoPrecio) ||
      nuevoPrecio <= 0
    ) {
      avisar("Ingresa un nombre y precio válido.");
      return;
    }

    const duplicada = variantes.some(
      (variante) =>
        variante.nombre.toLowerCase() ===
          nuevoNombre.toLowerCase() &&
        variante.claveVista !== varianteEditada?.claveVista
    );

    if (duplicada) {
      avisar("Ya existe una variante con ese nombre.");
      return;
    }

    if (varianteEditada) {
      setVariantes((anteriores) =>
        anteriores.map((variante) =>
          variante.claveVista === varianteEditada.claveVista
            ? {
                ...variante,
                nombre: nuevoNombre,
                precio: nuevoPrecio,
              }
            : variante
        )
      );
    } else {
      setVariantes((anteriores) => [
        ...anteriores,
        {
          id: null,
          claveVista:
            `nuevo-${Date.now()}-${Math.random()}`,
          nombre: nuevoNombre,
          precio: nuevoPrecio,
          disponible: true,
        },
      ]);
    }

    setNombreVariante("");
    setPrecioVariante("");
    setVarianteEditada(null);
  };

  // =====================================
  // QUITAR VARIANTE
  // =====================================

  const quitarVariante = (variante) => {
    if (guardando) return;

    setVariantes((anteriores) =>
      anteriores.filter(
        (item) => item.claveVista !== variante.claveVista
      )
    );

    if (
      varianteEditada?.claveVista === variante.claveVista
    ) {
      setVarianteEditada(null);
      setNombreVariante("");
      setPrecioVariante("");
    }
  };

  // =====================================
  // AGREGAR CREMA
  // =====================================

  const agregarCrema = () => {
    if (guardando) return;

    const nuevaCrema = nombreCrema.trim();

    if (!nuevaCrema) return;

    const duplicada = cremas.some(
      (crema) =>
        crema.toLowerCase() === nuevaCrema.toLowerCase()
    );

    if (duplicada) {
      avisar("Esa crema ya está registrada.");
      return;
    }

    setCremas((anteriores) => [
      ...anteriores,
      nuevaCrema,
    ]);

    setNombreCrema("");
  };

  // =====================================
  // GUARDAR PRODUCTO
  // =====================================

  const guardar = async () => {
    if (guardando || seleccionandoFoto) return;

    const nombreLimpio = nombre.trim();

    if (!nombreLimpio) {
      avisar("Ingresa el nombre del producto.");
      return;
    }

    if (varianteEditada) {
      avisar(
        "Primero termina de editar la variante."
      );
      return;
    }

    if (nombreVariante.trim() || precioVariante.trim()) {
      avisar(
        "Tienes una variante pendiente. " +
        "Presiona Agregar variante antes de guardar."
      );
      return;
    }

    if (!esBebida(categoria) && nombreCrema.trim()) {
      avisar(
        "Tienes una crema pendiente. " +
        "Presiona Agregar crema antes de guardar."
      );
      return;
    }

    let precioFinal;

    if (variantes.length > 0) {
      precioFinal = Math.min(
        ...variantes.map((variante) =>
          Number(variante.precio)
        )
      );
    } else {
      precioFinal = convertirPrecio(precio);

      if (
        !precio.trim() ||
        !Number.isFinite(precioFinal) ||
        precioFinal <= 0
      ) {
        avisar("Ingresa un precio válido.");
        return;
      }
    }

    const campos = {
      nombre: nombreLimpio,
      descripcion: descripcion.trim(),
      precio: precioFinal,
      imagen,
      categoria,

      variantes: variantes.map((variante) => ({
        id: variante.id ?? null,
        nombre: variante.nombre,
        precio: Number(variante.precio),
        disponible: variante.disponible !== false,
      })),

      cremas: esBebida(categoria)
        ? []
        : [...cremas],
    };

    let nuevosMenus;

    if (editando !== null) {
      nuevosMenus = menus.map((menu) =>
        String(menu.id) === String(editando)
          ? { ...menu, ...campos }
          : menu
      );
    } else {
      const nuevoId =
        Math.max(
          0,
          ...menus.map((menu) => Number(menu.id) || 0)
        ) + 1;

      nuevosMenus = [
        ...menus,
        {
          id: nuevoId,
          ...campos,
          disponible: true,
        },
      ];
    }

    setGuardando(true);

    try {
      const correcto = await onGuardar(nuevosMenus);

      if (correcto) {
        limpiarFormulario();
      } else {
        avisar("No se pudo guardar el producto.");
      }
    } catch (error) {
      console.error("Error al guardar producto:", error);
      avisar("Ocurrió un error al guardar.");
    } finally {
      setGuardando(false);
    }
  };

  // =====================================
  // CAMBIAR DISPONIBILIDAD
  // =====================================

  const cambiarDisponibilidad = async (id) => {
    if (guardando || seleccionandoFoto) return;

    const actualizados = menus.map((menu) =>
      String(menu.id) === String(id)
        ? {
            ...menu,
            disponible: menu.disponible === false,
          }
        : menu
    );

    setGuardando(true);

    try {
      const correcto = await onGuardar(actualizados);

      if (!correcto) {
        avisar(
          "No se pudo cambiar la disponibilidad."
        );
      }
    } catch (error) {
      console.error("Error de disponibilidad:", error);
      avisar("No se pudo actualizar el producto.");
    } finally {
      setGuardando(false);
    }
  };

  // =====================================
  // NUEVO: ELIMINAR PRODUCTO
  // =====================================

  const confirmarEliminacion = (menu) => {
    if (guardando || seleccionandoFoto) return;

    const ejecutarEliminacion = async () => {
      if (guardando || seleccionandoFoto) return;

      setGuardando(true);

      try {
        const nuevosMenus = menus.filter(
          (producto) =>
            String(producto.id) !== String(menu.id)
        );

        const correcto = await onGuardar(nuevosMenus);

        if (correcto) {
          // Si el producto eliminado estaba abierto
          // en el formulario limpiarlo
          if (
            editando !== null &&
            String(editando) === String(menu.id)
          ) {
            limpiarFormulario();
          }

          avisar(
            `El producto "${menu.nombre}" fue eliminado.`
          );
        } else {
          avisar("No se pudo eliminar el producto.");
        }
      } catch (error) {
        console.error(
          "Error al eliminar producto:",
          error
        );

        avisar("Ocurrió un error al eliminar.");
      } finally {
        setGuardando(false);
      }
    };

    const mensaje =
      `¿Deseas eliminar "${menu.nombre}"?\n\n` +
      "El producto desaparecerá del catálogo, " +
      "junto con sus variantes y cremas.\n\n" +
      "Los pedidos registrados anteriormente " +
      "se conservarán.";

    if (Platform.OS === "web") {
      if (window.confirm(mensaje)) {
        ejecutarEliminacion();
      }
    } else {
      Alert.alert(
        "Eliminar producto",
        mensaje,
        [
          {
            text: "Cancelar",
            style: "cancel",
          },
          {
            text: "Eliminar",
            style: "destructive",
            onPress: ejecutarEliminacion,
          },
        ]
      );
    }
  };

  // =====================================
  // INTERFAZ
  // =====================================

  return (
    <View style={s.contenedor}>
      {/* VOLVER */}
      <TouchableOpacity
        style={s.encabezado}
        onPress={onVolver}
        disabled={guardando}
      >
        <Text style={s.volver}>
          ← Volver al administrador
        </Text>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={s.contenido}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={s.titulo}>
          Gestionar menús
        </Text>

        <Text style={s.descripcionGeneral}>
          Registra comidas y bebidas, configura
          variantes, precios y cremas.
        </Text>

        {/* =================================
            FORMULARIO
        ================================= */}

        <View style={s.formulario}>
          <Text style={s.subtitulo}>
            {editando !== null
              ? "Editar producto"
              : "Agregar producto"}
          </Text>

          {/* CATEGORÍA */}
          <Text style={s.etiqueta}>
            Categoría
          </Text>

          <View style={s.filaOpciones}>
            {CATEGORIAS.map((opcion) => (
              <TouchableOpacity
                key={opcion}
                style={[
                  s.opcion,
                  categoria === opcion &&
                    s.opcionActiva,
                ]}
                onPress={() =>
                  setCategoria(opcion)
                }
                disabled={guardando}
              >
                <Text
                  style={[
                    s.textoOpcion,
                    categoria === opcion &&
                      s.textoOpcionActiva,
                  ]}
                >
                  {opcion}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* NOMBRE */}
          <Text style={s.etiqueta}>
            Nombre del producto
          </Text>

          <TextInput
            style={s.input}
            placeholder={
              esBebida(categoria)
                ? "Ej. Gaseosa"
                : "Ej. Hamburguesa"
            }
            value={nombre}
            onChangeText={setNombre}
            editable={!guardando}
          />

          {/* DESCRIPCIÓN */}
          <Text style={s.etiqueta}>
            Descripción
          </Text>

          <TextInput
            style={s.input}
            placeholder="Descripción opcional"
            value={descripcion}
            onChangeText={setDescripcion}
            editable={!guardando}
            multiline
          />

          {/* =================================
              VARIANTES
          ================================= */}

          <Text style={s.etiqueta}>
            Variantes (opcionales)
          </Text>

          <Text style={s.ayuda}>
            Ejemplo: Royal S/ 15,
            Pollo S/ 12 o Gaseosa 500 ml S/ 4.
          </Text>

          {variantes.map((variante) => (
            <View
              key={variante.claveVista}
              style={s.filaVariante}
            >
              <View style={s.datosVariante}>
                <Text style={s.nombreVariante}>
                  {variante.nombre}
                </Text>

                <Text style={s.detalle}>
                  {dinero(variante.precio)}
                </Text>
              </View>

              <TouchableOpacity
                style={s.botonChico}
                disabled={guardando}
                onPress={() => {
                  setVarianteEditada(variante);
                  setNombreVariante(variante.nombre);
                  setPrecioVariante(
                    String(variante.precio)
                  );
                }}
              >
                <Text style={s.textoChico}>
                  Editar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.botonChico}
                disabled={guardando}
                onPress={() =>
                  quitarVariante(variante)
                }
              >
                <Text style={s.textoChico}>
                  Quitar
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          <View style={s.filaEntradas}>
            <TextInput
              style={[
                s.input,
                s.inputFlexible,
              ]}
              placeholder="Nombre de variante"
              value={nombreVariante}
              onChangeText={setNombreVariante}
              editable={!guardando}
            />

            <TextInput
              style={[
                s.input,
                s.inputPrecio,
              ]}
              placeholder="Precio S/"
              keyboardType="decimal-pad"
              value={precioVariante}
              onChangeText={setPrecioVariante}
              editable={!guardando}
            />
          </View>

          <TouchableOpacity
            style={s.botonSecundario}
            disabled={guardando}
            onPress={agregarVariante}
          >
            <Text style={s.textoSecundarioBoton}>
              {varianteEditada
                ? "Guardar variante editada"
                : "+ Agregar variante"}
            </Text>
          </TouchableOpacity>

          {/* PRECIO SIMPLE */}
          {variantes.length === 0 ? (
            <>
              <Text style={s.etiqueta}>
                Precio único (S/)
              </Text>

              <TextInput
                style={s.input}
                placeholder="15.00"
                value={precio}
                onChangeText={setPrecio}
                keyboardType="decimal-pad"
                editable={!guardando}
              />
            </>
          ) : (
            <Text style={s.ayuda}>
              Precio desde{" "}
              {dinero(
                Math.min(
                  ...variantes.map(
                    (v) => v.precio
                  )
                )
              )}
              . Cada variante tiene su propio precio.
            </Text>
          )}

          {/* =================================
              CREMAS
          ================================= */}

          {!esBebida(categoria) && (
            <>
              <Text style={s.etiqueta}>
                Cremas disponibles
              </Text>

              <View style={s.filaOpciones}>
                {cremas.map((crema) => (
                  <TouchableOpacity
                    key={crema}
                    style={s.chipCrema}
                    disabled={guardando}
                    onPress={() =>
                      setCremas((anteriores) =>
                        anteriores.filter(
                          (item) => item !== crema
                        )
                      )
                    }
                  >
                    <Text style={s.textoChico}>
                      {crema} ×
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                style={s.input}
                placeholder="Ej. Mayonesa"
                value={nombreCrema}
                onChangeText={setNombreCrema}
                editable={!guardando}
              />

              <TouchableOpacity
                style={s.botonSecundario}
                onPress={agregarCrema}
                disabled={guardando}
              >
                <Text style={s.textoSecundarioBoton}>
                  + Agregar crema
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* =================================
              FOTOGRAFÍA
          ================================= */}

          <Text style={s.etiqueta}>
            Fotografía
          </Text>

          <View style={s.vistaImagen}>
            {imagen ? (
              <Image
                source={{ uri: imagen }}
                style={s.imagen}
                resizeMode="cover"
              />
            ) : (
              <View style={s.sinImagen}>
                <Text style={s.iconoImagen}>
                  {esBebida(categoria)
                    ? "🥤"
                    : "🍽️"}
                </Text>

                <Text style={s.textoSinImagen}>
                  Sin fotografía
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={s.botonFoto}
            onPress={seleccionarImagen}
            disabled={
              guardando || seleccionandoFoto
            }
          >
            <Text style={s.textoFoto}>
              {seleccionandoFoto
                ? "Seleccionando..."
                : imagen
                ? "Cambiar fotografía"
                : "Seleccionar fotografía"}
            </Text>
          </TouchableOpacity>

          {!!imagen && (
            <TouchableOpacity
              style={s.botonEliminarFoto}
              onPress={() => setImagen("")}
              disabled={guardando}
            >
              <Text style={s.textoEliminarFoto}>
                Quitar fotografía
              </Text>
            </TouchableOpacity>
          )}

          {/* =================================
              GUARDAR
          ================================= */}

          <TouchableOpacity
            style={[
              s.botonGuardar,
              guardando && s.botonInactivo,
            ]}
            disabled={
              guardando || seleccionandoFoto
            }
            onPress={guardar}
          >
            {guardando ? (
              <View style={s.filaGuardando}>
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

                <Text style={s.textoGuardar}>
                  Guardando...
                </Text>
              </View>
            ) : (
              <Text style={s.textoGuardar}>
                {editando !== null
                  ? "Guardar cambios"
                  : "Agregar producto"}
              </Text>
            )}
          </TouchableOpacity>

          {editando !== null && (
            <TouchableOpacity
              style={s.cancelar}
              disabled={guardando}
              onPress={limpiarFormulario}
            >
              <Text>
                Cancelar edición
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* =================================
            PRODUCTOS REGISTRADOS
        ================================= */}

        <Text style={s.subtitulo}>
          Productos registrados
        </Text>

        {menus.length === 0 && (
          <Text style={s.mensajeVacio}>
            Aún no hay productos registrados.
          </Text>
        )}

        {menus.map((menu) => {
          const variantesMenu =
            menu.variantes || [];

          const precioMostrar =
            variantesMenu.length > 0
              ? Math.min(
                  ...variantesMenu.map(
                    (variante) =>
                      Number(variante.precio)
                  )
                )
              : Number(menu.precio);

          return (
            <View
              key={menu.id}
              style={s.tarjeta}
            >
              {/* IMAGEN */}
              {menu.imagen ? (
                <Image
                  source={{ uri: menu.imagen }}
                  style={s.miniatura}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    s.miniatura,
                    s.miniaturaVacia,
                  ]}
                >
                  <Text style={{ fontSize: 28 }}>
                    {esBebida(menu.categoria)
                      ? "🥤"
                      : "🍽️"}
                  </Text>
                </View>
              )}

              {/* DATOS */}
              <View style={s.datos}>
                <Text style={s.nombre}>
                  {menu.nombre}
                </Text>

                <Text style={s.detalle}>
                  {menu.categoria || "Comidas"}
                  {" · "}
                  {menu.descripcion ||
                    "Sin descripción"}
                </Text>

                <Text style={s.precio}>
                  {variantesMenu.length > 0
                    ? `Desde ${dinero(precioMostrar)}`
                    : dinero(precioMostrar)}
                </Text>

                {variantesMenu.length > 0 && (
                  <Text style={s.detalle}>
                    Variantes:{" "}
                    {variantesMenu
                      .map(
                        (variante) =>
                          `${variante.nombre} ` +
                          `(${dinero(variante.precio)})`
                      )
                      .join(" · ")}
                  </Text>
                )}

                {!!menu.cremas?.length && (
                  <Text style={s.detalle}>
                    Cremas:{" "}
                    {menu.cremas
                      .map((crema) =>
                        typeof crema === "string"
                          ? crema
                          : crema.nombre
                      )
                      .join(", ")}
                  </Text>
                )}

                <Text style={s.estado}>
                  {menu.disponible === false
                    ? "Agotado"
                    : "Disponible"}
                </Text>
              </View>

              {/* =================================
                  BOTONES DE ACCIÓN
              ================================= */}

              <View style={s.acciones}>
                {/* EDITAR */}
                <TouchableOpacity
                  style={s.accion}
                  disabled={guardando}
                  onPress={() => editar(menu)}
                >
                  <Text style={s.textoAccion}>
                    Editar
                  </Text>
                </TouchableOpacity>

                {/* AGOTAR / ACTIVAR */}
                <TouchableOpacity
                  style={s.accion}
                  disabled={guardando}
                  onPress={() =>
                    cambiarDisponibilidad(menu.id)
                  }
                >
                  <Text style={s.textoAccion}>
                    {menu.disponible === false
                      ? "Activar"
                      : "Agotar"}
                  </Text>
                </TouchableOpacity>

                {/* NUEVO: ELIMINAR */}
                <TouchableOpacity
                  style={[
                    s.accion,
                    s.accionEliminar,
                  ]}
                  disabled={
                    guardando || seleccionandoFoto
                  }
                  onPress={() =>
                    confirmarEliminacion(menu)
                  }
                  accessibilityLabel={
                    `Eliminar ${menu.nombre}`
                  }
                >
                  <Text style={s.textoEliminar}>
                    Eliminar
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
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
    padding: 20,
  },

  volver: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },

  contenido: {
    padding: 20,
    paddingBottom: 50,
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
  },

  titulo: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111111",
  },

  descripcionGeneral: {
    color: "#737373",
    marginTop: 8,
    marginBottom: 24,
  },

  formulario: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    marginBottom: 26,
  },

  subtitulo: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 18,
  },

  etiqueta: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111111",
    marginBottom: 8,
    marginTop: 6,
  },

  ayuda: {
    color: "#777777",
    fontSize: 12,
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    color: "#111111",
  },

  filaOpciones: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 15,
  },

  opcion: {
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  opcionActiva: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },

  textoOpcion: {
    color: "#111111",
    fontWeight: "600",
  },

  textoOpcionActiva: {
    color: "#FFFFFF",
  },

  filaEntradas: {
    flexDirection: "row",
    gap: 9,
    flexWrap: "wrap",
  },

  inputFlexible: {
    flexGrow: 1,
    minWidth: 145,
  },

  inputPrecio: {
    width: 120,
  },

  filaVariante: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    padding: 9,
    backgroundColor: "#F7F7F7",
    borderRadius: 9,
    marginBottom: 8,
  },

  datosVariante: {
    flex: 1,
    minWidth: 120,
  },

  nombreVariante: {
    fontWeight: "700",
    color: "#111111",
  },

  botonChico: {
    backgroundColor: "#E8E8E8",
    borderRadius: 8,
    padding: 10,
  },

  textoChico: {
    color: "#111111",
    fontWeight: "600",
  },

  chipCrema: {
    backgroundColor: "#EEEEEE",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
  },

  botonSecundario: {
    backgroundColor: "#F0F0F0",
    borderRadius: 10,
    padding: 13,
    alignItems: "center",
    marginBottom: 17,
  },

  textoSecundarioBoton: {
    fontWeight: "700",
    color: "#111111",
  },

  vistaImagen: {
    width: "100%",
    maxWidth: 340,
    height: 190,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    backgroundColor: "#EEEEEE",
  },

  imagen: {
    width: "100%",
    height: "100%",
  },

  sinImagen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  iconoImagen: {
    fontSize: 42,
  },

  textoSinImagen: {
    color: "#737373",
    marginTop: 8,
  },

  botonFoto: {
    backgroundColor: "#F0F0F0",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginBottom: 10,
  },

  textoFoto: {
    color: "#111111",
    fontWeight: "700",
  },

  botonEliminarFoto: {
    alignItems: "center",
    padding: 12,
    marginBottom: 12,
  },

  textoEliminarFoto: {
    color: "#737373",
  },

  botonGuardar: {
    backgroundColor: "#111111",
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
    marginTop: 14,
  },

  botonInactivo: {
    opacity: 0.65,
  },

  filaGuardando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  textoGuardar: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  cancelar: {
    alignItems: "center",
    padding: 15,
  },

  mensajeVacio: {
    color: "#737373",
    marginBottom: 16,
  },

  tarjeta: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    alignItems: "center",
  },

  miniatura: {
    width: 90,
    height: 90,
    borderRadius: 10,
  },

  miniaturaVacia: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F0F0F0",
  },

  datos: {
    flex: 1,
    minWidth: 130,
  },

  nombre: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111111",
  },

  detalle: {
    fontSize: 13,
    color: "#737373",
    marginTop: 5,
  },

  precio: {
    fontWeight: "700",
    color: "#111111",
    marginTop: 8,
  },

  estado: {
    fontSize: 12,
    color: "#737373",
    marginTop: 5,
  },

  acciones: {
    gap: 8,
  },

  accion: {
    backgroundColor: "#EEEEEE",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
  },

  textoAccion: {
    color: "#111111",
    fontWeight: "600",
  },

  // NUEVOS ESTILOS DEL BOTÓN ELIMINAR
  accionEliminar: {
    backgroundColor: "#FCE8E8",
    borderWidth: 1,
    borderColor: "#E5AAAA",
  },

  textoEliminar: {
    color: "#A51D1D",
    fontWeight: "700",
  },
});
