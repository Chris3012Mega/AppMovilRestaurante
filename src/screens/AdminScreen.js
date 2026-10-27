
import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

export default function AdminScreen({
  onVolver,
  onGestionarMenus,
  onReporteVentas,
}) {
  const { width } = useWindowDimensions();

  const dosColumnas = width >= 650;
  const anchoTarjeta = dosColumnas ? "48%" : "100%";

  return (
    <View style={styles.contenedor}>

      {/* ENCABEZADO */}
      <View style={styles.encabezado}>
        <View style={styles.informacionEncabezado}>
          <Text style={styles.titulo}>
            Administración
          </Text>

          <Text style={styles.subtitulo}>
            Panel de gestión del restaurante
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botonVolver}
          onPress={onVolver}
        >
          <Text style={styles.textoVolver}>
            ← Volver a pedidos
          </Text>
        </TouchableOpacity>
      </View>

      {/* CONTENIDO */}
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.seccion}>
          Panel de control
        </Text>

        <Text style={styles.descripcionSeccion}>
          Administra los platos y consulta las ventas
          de tu stand.
        </Text>

        <View style={styles.grid}>

          {/* GESTIONAR MENÚS */}
          <TouchableOpacity
            style={[
              styles.tarjeta,
              { width: anchoTarjeta },
            ]}
            onPress={onGestionarMenus}
            activeOpacity={0.75}
          >
            <View style={styles.contenedorIcono}>
              <Text style={styles.icono}>🍽️</Text>
            </View>

            <Text style={styles.nombre}>
              Gestionar menús
            </Text>

            <Text style={styles.descripcion}>
              Agregar platos, editar precios y
              controlar su disponibilidad.
            </Text>

            <Text style={styles.enlace}>
              Abrir gestión →
            </Text>
          </TouchableOpacity>

          {/* REPORTE DE VENTAS */}
          <TouchableOpacity
            style={[
              styles.tarjeta,
              { width: anchoTarjeta },
            ]}
            onPress={onReporteVentas}
            activeOpacity={0.75}
          >
            <View style={styles.contenedorIcono}>
              <Text style={styles.icono}>📊</Text>
            </View>

            <Text style={styles.nombre}>
              Reporte de ventas
            </Text>

            <Text style={styles.descripcion}>
              Consultar ingresos, historial,
              platos más vendidos y menos vendidos.
            </Text>

            <Text style={styles.enlace}>
              Ver reporte →
            </Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  encabezado: {
    backgroundColor: "#111111",
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 26,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
  },

  informacionEncabezado: {
    flexShrink: 1,
  },

  titulo: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
  },

  subtitulo: {
    color: "#BDBDBD",
    fontSize: 13,
    marginTop: 6,
  },

  botonVolver: {
    borderWidth: 1,
    borderColor: "#555555",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#252525",
  },

  textoVolver: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  contenido: {
    padding: 24,
    paddingBottom: 40,
  },

  seccion: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111111",
    marginBottom: 8,
  },

  descripcionSeccion: {
    fontSize: 14,
    color: "#737373",
    marginBottom: 24,
    lineHeight: 21,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 16,
  },

  tarjeta: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    padding: 24,
    minHeight: 230,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  contenedorIcono: {
    width: 56,
    height: 56,
    backgroundColor: "#F2F2F2",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  icono: {
    fontSize: 28,
  },

  nombre: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 10,
  },

  descripcion: {
    fontSize: 14,
    color: "#737373",
    lineHeight: 21,
    flexGrow: 1,
  },

  enlace: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111111",
    marginTop: 20,
  },
});
