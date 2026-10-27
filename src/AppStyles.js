
import { StyleSheet } from "react-native";

const colores = {
  negro: "#111111",
  blanco: "#FFFFFF",
  fondo: "#F5F5F5",
  grisClaro: "#F8F8F8",
  grisBoton: "#EEEEEE",
  borde: "#E5E5E5",
  textoSecundario: "#737373",
  deshabilitado: "#B0B0B0",
};

const styles = StyleSheet.create({
  // ========================================
  // ESTRUCTURA GENERAL
  // ========================================

  contenedor: {
    flex: 1,
    backgroundColor: colores.fondo,
  },

  encabezado: {
    backgroundColor: colores.negro,
    paddingHorizontal: 28,
    paddingTop: 45,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#292929",
  },

  titulo: {
    color: colores.blanco,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  subtitulo: {
    color: "#BDBDBD",
    fontSize: 13,
    marginTop: 5,
  },

  contenido: {
    padding: 20,
    paddingBottom: 35,
  },

  seccion: {
    fontSize: 23,
    fontWeight: "700",
    color: colores.negro,
    marginBottom: 18,
  },

  // ========================================
  // DISTRIBUCIÓN MENÚS Y CARRITO
  // ========================================

  layoutPrincipal: {
    flex: 1,
    flexDirection: "row",
    width: "100%",
    backgroundColor: colores.fondo,
  },

  layoutVertical: {
    flexDirection: "column",
  },

  areaMenus: {
    width: "65%",
    flexGrow: 0,
    flexShrink: 0,
    minWidth: 0,
  },

  areaMenusVertical: {
    width: "100%",
    flex: 1,
  },

  areaCarrito: {
    width: "35%",
    flexGrow: 0,
    flexShrink: 0,
    minWidth: 0,
    backgroundColor: colores.blanco,
    borderLeftWidth: 1,
    borderLeftColor: colores.borde,
  },

  carritoVertical: {
    width: "100%",
    height: 300,
    flex: 0,
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
  },

  // ========================================
  // CUADRÍCULA DE MENÚS
  // ========================================

  gridMenus: {
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "flex-start",
  alignItems: "stretch",
  width: "100%",
  },
  // ========================================
  // TARJETAS DE LOS PLATOS
  // ========================================

  tarjetaMenu: {
    backgroundColor: colores.blanco,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colores.borde,

    elevation: 3,

    shadowColor: colores.negro,
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  imagenMenu: {
    width: "100%",
    height: 165,
    backgroundColor: colores.grisClaro,
  },

  cuerpoTarjeta: {
    padding: 18,
  },

  nombreMenu: {
    fontSize: 19,
    fontWeight: "700",
    color: colores.negro,
    marginBottom: 7,
  },

  descripcionMenu: {
    fontSize: 13,
    lineHeight: 20,
    color: colores.textoSecundario,
    marginBottom: 14,
    minHeight: 40,
  },

  precioMenu: {
    fontSize: 22,
    fontWeight: "800",
    color: colores.negro,
    marginBottom: 16,
  },

  // ========================================
  // CONTROLES DEL MENÚ
  // ========================================

  controlesMenu: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },

  botonMenos: {
    backgroundColor: colores.grisBoton,
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  botonMenosInactivo: {
    opacity: 0.4,
  },

  botonMas: {
    backgroundColor: colores.negro,
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  textoBotonCantidad: {
    fontSize: 22,
    fontWeight: "700",
    color: colores.negro,
  },

  textoBotonMas: {
    fontSize: 22,
    fontWeight: "700",
    color: colores.blanco,
  },

  cantidadMenu: {
    fontSize: 18,
    fontWeight: "700",
    color: colores.negro,
    minWidth: 32,
    textAlign: "center",
    marginHorizontal: 12,
  },

  // ========================================
  // CARRITO LATERAL
  // ========================================

  listaCarrito: {
    flex: 1,
  },

  contenidoCarrito: {
    padding: 20,
    paddingBottom: 24,
  },

  tituloCarrito: {
    fontSize: 23,
    fontWeight: "800",
    color: colores.negro,
    marginBottom: 22,
  },

  itemCarrito: {
    backgroundColor: colores.grisClaro,
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colores.borde,
  },

  filaItemCarrito: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    flexWrap: "wrap",
    gap: 10,
  },

  controlesCarrito: {
    flexDirection: "row",
    alignItems: "center",
  },

  botonCantidadCarrito: {
    width: 36,
    height: 36,
    backgroundColor: colores.grisBoton,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  textoControl: {
    fontSize: 20,
    fontWeight: "700",
    color: colores.negro,
  },

  numeroCarrito: {
    fontSize: 17,
    fontWeight: "700",
    color: colores.negro,
    marginHorizontal: 13,
  },

  subtotalCarrito: {
    fontSize: 17,
    fontWeight: "800",
    color: colores.negro,
  },

  carritoVacio: {
    alignItems: "center",
    paddingVertical: 40,
  },

  mensajeVacio: {
    fontSize: 14,
    lineHeight: 22,
    color: colores.textoSecundario,
    textAlign: "center",
  },

  // ========================================
  // TOTAL Y CONFIRMACIÓN
  // ========================================

  pieCarrito: {
    padding: 20,
    backgroundColor: colores.blanco,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
  },

  cantidadResumen: {
    fontSize: 14,
    color: colores.textoSecundario,
    marginBottom: 12,
  },

  filaTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  etiquetaTotal: {
    fontSize: 18,
    fontWeight: "600",
    color: colores.negro,
  },

  montoTotal: {
    fontSize: 27,
    fontWeight: "800",
    color: colores.negro,
  },

  botonPrincipal: {
    backgroundColor: colores.negro,
    paddingVertical: 18,
    paddingHorizontal: 16,
    minHeight: 54,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  botonInactivo: {
    backgroundColor: colores.deshabilitado,
  },

  textoPrincipal: {
    color: colores.blanco,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },

  // ========================================
  // ESTILOS DE COMPATIBILIDAD
  // ========================================

  tarjeta: {
    backgroundColor: colores.blanco,
    borderRadius: 14,
    padding: 18,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 2,
  },

  informacion: {
    flex: 1,
    paddingRight: 12,
  },

  nombre: {
    fontSize: 17,
    fontWeight: "700",
    color: colores.negro,
  },

  descripcion: {
    fontSize: 13,
    color: colores.textoSecundario,
    marginTop: 6,
  },

  precio: {
    fontSize: 17,
    fontWeight: "700",
    color: colores.negro,
    marginTop: 10,
  },

  controles: {
    flexDirection: "row",
    alignItems: "center",
  },

  botonCantidad: {
    backgroundColor: colores.negro,
    width: 38,
    height: 38,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  textoBoton: {
    color: colores.blanco,
    fontSize: 23,
    fontWeight: "700",
  },

  cantidad: {
    fontSize: 18,
    minWidth: 35,
    textAlign: "center",
    color: colores.negro,
  },

  pie: {
    backgroundColor: colores.blanco,
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: colores.borde,
  },

  resumen: {
    fontSize: 19,
    fontWeight: "700",
    color: colores.negro,
    marginBottom: 12,
  },

  volver: {
    textAlign: "center",
    color: colores.negro,
    marginTop: 14,
    fontWeight: "700",
  },


  
  // ========================================
  // DISEÑO RESPONSIVE
  // ========================================

  layoutResponsive: {
    flex: 1,
    flexDirection: "row",
    minHeight: 0,
  },

  panelMenusResponsive: {
    width: "65%",
    minWidth: 0,
  },

  panelCarritoResponsive: {
    width: "35%",
    backgroundColor: "#FFFFFF",
    borderLeftWidth: 1,
    borderLeftColor: "#E5E5E5",
    minHeight: 0,
  },

  areaCarritoResponsive: {
    flex: 1,
    minHeight: 0,
    backgroundColor: "#FFFFFF",
  },

  layoutMovil: {
    flex: 1,
    minHeight: 0,
  },

  barraMovil: {
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
  },

  botonVolver: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },

  textoVolver: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "600",
  },


});

export default styles;
