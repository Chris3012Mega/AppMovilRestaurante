
import { Platform } from "react-native";

import {
  solicitarPermisoBluetooth,
} from "./bixolonBluetooth";

import {
  obtenerImpresoraGuardada,
} from "./impresoraStorage";

// =====================================
// FORMATO DEL TICKET TERMICO
// =====================================

const ANCHO = 32;

const dinero = (valor) =>
  Number(valor || 0).toFixed(2);

const limpiar = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "");

function ajustarTexto(texto, ancho = ANCHO) {
  const palabras = limpiar(texto).split(/\s+/);
  const lineas = [];
  let linea = "";

  for (const palabra of palabras) {
    if (!palabra) continue;

    if (palabra.length > ancho) {
      if (linea) {
        lineas.push(linea);
        linea = "";
      }

      for (let i = 0; i < palabra.length; i += ancho) {
        lineas.push(palabra.slice(i, i + ancho));
      }
      continue;
    }

    const siguiente = linea
      ? `${linea} ${palabra}`
      : palabra;

    if (siguiente.length > ancho) {
      lineas.push(linea);
      linea = palabra;
    } else {
      linea = siguiente;
    }
  }

  if (linea) {
    lineas.push(linea);
  }

  return lineas.length ? lineas : [""];
}

function centrar(texto) {
  const valor = limpiar(texto);
  return valor.padStart(
    Math.floor((ANCHO + valor.length) / 2),
    " "
  );
}

function fila(izquierda, derecha) {
  const a = limpiar(izquierda);
  const b = limpiar(derecha);
  const espacios = Math.max(
    1,
    ANCHO - a.length - b.length
  );

  return a + " ".repeat(espacios) + b;
}

// =====================================
// GENERAR TICKET DE UNA VENTA
// =====================================

export function generarTicketBluetooth(venta) {
  if (
    !venta ||
    !Array.isArray(venta.productos)
  ) {
    throw new Error("La venta no es valida.");
  }

  const fecha = new Date(
    venta.fecha || Date.now()
  );

  const fechaTexto = Number.isNaN(
    fecha.getTime()
  )
    ? ""
    : fecha.toLocaleString("es-PE");

  const lineas = [
    centrar("D'BOLIVAR GOURMET"),
    centrar("TICKET DE PEDIDO"),
    "-".repeat(ANCHO),
    centrar(`Pedido #${venta.id}`),
    centrar(fechaTexto),
    "-".repeat(ANCHO),
  ];

  for (const producto of venta.productos) {
    const nombre = producto.varianteNombre
      ? `${producto.nombre} - ${producto.varianteNombre}`
      : producto.nombre;

    const cantidad = Number(
      producto.cantidad || 0
    );

    const subtotal = dinero(
      producto.subtotal
    );

    lineas.push(
      ...ajustarTexto(
        `${cantidad} x ${nombre}`
      )
    );

    lineas.push(
      fila(
        `S/ ${dinero(producto.precioUnitario)} c/u`,
        `S/ ${subtotal}`
      )
    );

    if (
      Array.isArray(producto.cremas) &&
      producto.cremas.length > 0
    ) {
      lineas.push(
        ...ajustarTexto(
          `Cremas: ${producto.cremas.join(", ")}`
        )
      );
    }

    lineas.push("");
  }

  lineas.push("-".repeat(ANCHO));
  lineas.push(
    fila("TOTAL", `S/ ${dinero(venta.total)}`)
  );
  lineas.push("-".repeat(ANCHO));
  lineas.push(centrar("Gracias por su compra!"));
  lineas.push("");
  lineas.push("");

  return lineas.join("\n");
}

// =====================================
// IMPRIMIR EN LA BIXOLON GUARDADA
// =====================================

export async function imprimirVentaBluetooth(venta) {
  if (Platform.OS !== "android") {
    throw new Error(
      "La impresion Bluetooth solo funciona en Android."
    );
  }

  const direccion =
    await obtenerImpresoraGuardada();

  if (!direccion) {
    throw new Error(
      "Todavia no hay una impresora Bluetooth configurada."
    );
  }

  const permitido =
    await solicitarPermisoBluetooth();

  if (!permitido) {
    throw new Error(
      "No se concedio el permiso Bluetooth."
    );
  }

  const BixolonPrinter = require(
    "../../modules/bixolon-printer/src/BixolonPrinterModule"
  ).default;

  const ticket = generarTicketBluetooth(venta);

  return await BixolonPrinter.printTicket(
    direccion,
    ticket
  );
}
