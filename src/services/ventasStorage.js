
import { Platform } from "react-native";

const CLAVE = "restaurante_ventas";

async function obtenerFuncionesBD() {
  return await import("../database/database");
}

const redondear = (valor) =>
  Number(Number(valor).toFixed(2));

// =====================================
// CARGAR VENTAS
// =====================================

export async function cargarVentas() {
  if (Platform.OS === "web") {
    const datos = localStorage.getItem(CLAVE);

    if (datos === null) return [];

    const ventas = JSON.parse(datos);

    if (!Array.isArray(ventas)) {
      throw new Error("Formato de ventas inválido.");
    }

    return ventas;
  }

  const {
    inicializarBD,
    obtenerVentasBD,
  } = await obtenerFuncionesBD();

  await inicializarBD();

  return await obtenerVentasBD();
}

// =====================================
// VALIDAR Y NORMALIZAR VENTA
// =====================================

function prepararVenta(venta) {
  if (
    !venta ||
    !Array.isArray(venta.productos) ||
    venta.productos.length === 0
  ) {
    throw new Error("El pedido está vacío.");
  }

  const productos = venta.productos.map((item) => {
    const cantidad = Number(item.cantidad);
    const precioUnitario = Number(
      item.precioUnitario
    );

    const nombre = String(
      item.nombre || ""
    ).trim();

    if (
      !nombre ||
      !Number.isInteger(cantidad) ||
      cantidad <= 0 ||
      !Number.isFinite(precioUnitario) ||
      precioUnitario <= 0
    ) {
      throw new Error(
        "Hay un producto con cantidad o precio inválido."
      );
    }

    const cremas = Array.isArray(item.cremas)
      ? item.cremas
          .map((c) => String(c).trim())
          .filter(Boolean)
      : [];

    return {
      menuId: item.menuId ?? null,
      nombre,

      categoria: item.categoria || "Comidas",

      varianteId: item.varianteId ?? null,
      varianteNombre:
        item.varianteNombre || null,

      cremas,

      cantidad,
      precioUnitario,
      subtotal: redondear(
        cantidad * precioUnitario
      ),
    };
  });

  return {
    productos,
    cantidad: productos.reduce(
      (suma, item) => suma + item.cantidad,
      0
    ),
    total: redondear(
      productos.reduce(
        (suma, item) => suma + item.subtotal,
        0
      )
    ),
  };
}

// =====================================
// GUARDAR VENTA
// =====================================

export async function guardarVenta(venta) {
  const ventaValidada = prepararVenta(venta);

  // WEB: localStorage
  if (Platform.OS === "web") {
    const anteriores = await cargarVentas();

    const siguienteId =
      anteriores.reduce(
        (maximo, item) =>
          Math.max(maximo, Number(item.id) || 0),
        0
      ) + 1;

    const nuevaVenta = {
      ...ventaValidada,
      id: siguienteId,
      fecha: new Date().toISOString(),
      estado: "Confirmado",
    };

    localStorage.setItem(
      CLAVE,
      JSON.stringify([
        ...anteriores,
        nuevaVenta,
      ])
    );

    return nuevaVenta;
  }

  // ANDROID: SQLite
  const {
    inicializarBD,
    guardarPedidoBD,
    obtenerVentasBD,
  } = await obtenerFuncionesBD();

  await inicializarBD();

  const pedidoId =
    await guardarPedidoBD(ventaValidada);

  // A partir de este punto, el pedido ya fue
  // registrado. No repetir la escritura.
  try {
    const ventas = await obtenerVentasBD();

    const guardada = ventas.find(
      (item) => Number(item.id) === Number(pedidoId)
    );

    if (guardada) {
      return guardada;
    }
  } catch (error) {
    console.error(
      "El pedido se guardó pero falló su lectura:",
      error
    );
  }

  // Respuesta de respaldo si falla la consulta
  // posterior. Evita informar un falso fallo
  // de guardado y duplicar pedidos por reintentos.
  return {
    ...ventaValidada,
    id: pedidoId,
    fecha: new Date().toISOString(),
    estado: "Confirmado",
  };
}
