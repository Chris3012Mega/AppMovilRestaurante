
import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Image,
} from "react-native";

import styles from "../AppStyles";

export default function MenuCard({
  menu,
  cantidad = 0,
  onModificarCantidad,
  onSeleccionar,
}) {
  const tieneImagen =
    typeof menu.imagen === "string" &&
    menu.imagen.trim().length > 0;

  const variantes = Array.isArray(menu.variantes)
    ? menu.variantes
    : [];

  const cremas = Array.isArray(menu.cremas)
    ? menu.cremas
    : [];

  const tieneOpciones =
    variantes.length > 0 || cremas.length > 0;

  const variantesDisponibles = variantes.filter(
    (v) => v.disponible !== false
  );

  const sinVariantesDisponibles =
    variantes.length > 0 &&
    variantesDisponibles.length === 0;

  const precioDesde = variantesDisponibles.length > 0
    ? Math.min(
        ...variantesDisponibles.map(
          (v) => Number(v.precio)
        )
      )
    : Number(menu.precio);

  const categoria = menu.categoria || "Comidas";

  const bebida =
    categoria === "Bebidas" ||
    categoria === "Bebidas alcohólicas";

  return (
    <View style={styles.tarjetaMenu}>
      {/* FOTOGRAFÍA */}
      {tieneImagen ? (
        <Image
          source={{ uri: menu.imagen }}
          style={styles.imagenMenu}
          resizeMode="cover"
          accessibilityLabel={`Imagen de ${menu.nombre}`}
        />
      ) : (
        <View
          style={[
            styles.imagenMenu,
            {
              backgroundColor: "#F0F0F0",
              justifyContent: "center",
              alignItems: "center",
            },
          ]}
        >
          <Text style={{ fontSize: 46 }}>
            {bebida ? "🥤" : "🍽️"}
          </Text>

          <Text
            style={{
              fontSize: 12,
              color: "#737373",
              marginTop: 8,
            }}
          >
            Sin fotografía
          </Text>
        </View>
      )}

      {/* INFORMACIÓN */}
      <View style={styles.cuerpoTarjeta}>
        <Text style={styles.nombreMenu}>
          {menu.nombre}
        </Text>

        <Text style={styles.descripcionMenu}>
          {menu.descripcion || "Sin descripción"}
        </Text>

        <Text style={styles.precioMenu}>
          {variantes.length > 0 ? "Desde " : ""}
          S/ {Number(precioDesde).toFixed(2)}
        </Text>

        {tieneOpciones ? (
          <TouchableOpacity
            disabled={sinVariantesDisponibles}
            onPress={() => onSeleccionar?.(menu)}
            activeOpacity={0.7}
            style={{
              backgroundColor: sinVariantesDisponibles
                ? "#AAAAAA"
                : "#111111",
              borderRadius: 10,
              paddingVertical: 13,
              paddingHorizontal: 12,
              alignItems: "center",
              marginTop: 12,
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontWeight: "700",
                fontSize: 14,
              }}
            >
              {sinVariantesDisponibles
                ? "Variantes agotadas"
                : "Elegir opciones"}
            </Text>
          </TouchableOpacity>
        ) : (
          /* PRODUCTO SIN VARIANTES NI CREMAS */
          <View style={styles.controlesMenu}>
            <TouchableOpacity
              style={[
                styles.botonMenos,
                cantidad === 0 &&
                  styles.botonMenosInactivo,
              ]}
              disabled={cantidad === 0}
              onPress={() =>
                onModificarCantidad(menu.id, -1)
              }
              activeOpacity={0.7}
              accessibilityLabel={`Quitar un ${menu.nombre}`}
            >
              <Text style={styles.textoBotonCantidad}>
                −
              </Text>
            </TouchableOpacity>

            <Text style={styles.cantidadMenu}>
              {cantidad}
            </Text>

            <TouchableOpacity
              style={styles.botonMas}
              onPress={() =>
                onModificarCantidad(menu.id, 1)
              }
              activeOpacity={0.7}
              accessibilityLabel={`Agregar un ${menu.nombre}`}
            >
              <Text style={styles.textoBotonMas}>
                +
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
