
import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  StatusBar,
  useWindowDimensions,
  ActivityIndicator,
  Modal,
} from "react-native";

import styles from "./src/AppStyles";

import {
  cargarMenus,
  guardarMenus,
} from "./src/services/menuStorage";

import {
  cargarVentas,
  guardarVenta,
} from "./src/services/ventasStorage";

import {
  obtenerDispositivosBluetooth,
  imprimirPruebaBluetooth,
} from "./src/services/bixolonBluetooth";

import {
  guardarImpresora,
  obtenerImpresoraGuardada,
} from "./src/services/impresoraStorage";

import {
  imprimirVentaBluetooth,
} from "./src/services/ticketBluetooth";

import MenuScreen from "./src/screens/MenuScreen";
import CarritoScreen from "./src/screens/CarritoScreen";
import AdminScreen from "./src/screens/AdminScreen";
import GestionMenusScreen from "./src/screens/GestionMenuScreen";
import ReporteVentasScreen from "./src/screens/ReporteVentasScreen";
import PinScreen from "./src/screens/PinScreen";

// =====================================
// FUNCIONES AUXILIARES
// =====================================

const redondear = (numero) =>
  Number(Number(numero).toFixed(2));

function crearClaveConfiguracion(item) {
  const cremas = [...(item.cremas || [])].sort(
    (a, b) => a.localeCompare(b)
  );

  return JSON.stringify([
    String(item.menuId),
    item.varianteId == null
      ? null
      : String(item.varianteId),
    item.varianteNombre || "",
    cremas,
    Number(item.precioUnitario),
  ]);
}

// =====================================
// IMPRESION WEB
// =====================================

const escaparHtml = (valor) =>
  String(valor ?? "").replace(
    /[&<>"']/g,
    (caracter) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[caracter]
  );

function generarHtmlTicket(venta) {
  const productos = (venta.productos || [])
    .map((producto) => {
      const nombre = producto.varianteNombre
        ? `${producto.nombre} - ${producto.varianteNombre}`
        : producto.nombre;

      const cremas =
        Array.isArray(producto.cremas) &&
        producto.cremas.length > 0
          ? `
            <div class="nota">
              Cremas:
              ${escaparHtml(producto.cremas.join(", "))}
            </div>
          `
          : "";

      return `
        <div class="producto">
          <div class="fila">
            <span>
              ${escaparHtml(producto.cantidad)}
              × ${escaparHtml(nombre)}
            </span>
            <strong>
              S/ ${Number(producto.subtotal || 0).toFixed(2)}
            </strong>
          </div>
          <div class="nota">
            S/ ${Number(producto.precioUnitario || 0).toFixed(2)}
            por unidad
          </div>
          ${cremas}
        </div>
      `;
    })
    .join("");

  const fecha = new Date(venta.fecha || Date.now());

  const fechaTexto = Number.isNaN(fecha.getTime())
    ? ""
    : fecha.toLocaleString("es-PE");

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Pedido #${escaparHtml(venta.id)}</title>
  <style>
    * {
      box-sizing: border-box;
    }

    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 18px;
      color: #111;
      background: white;
    }

    .ticket {
      width: 78mm;
      max-width: 100%;
      margin: 0;
      padding: 10px;
    }

    h1 {
      text-align: center;
      font-size: 20px;
      margin: 0;
    }

    .centrado {
      text-align: center;
      font-size: 12px;
      margin: 6px 0;
    }

    .linea {
      border-top: 1px dashed #111;
      margin: 13px 0;
    }

    .producto {
      margin: 12px 0;
      font-size: 12px;
    }

    .fila {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
    }

    .fila span {
      flex: 1;
      overflow-wrap: anywhere;
    }

    .fila strong {
      white-space: nowrap;
    }

    .nota {
      font-size: 11px;
      color: #555;
      margin-top: 4px;
    }

    .total {
      font-size: 17px;
      font-weight: bold;
    }

    .acciones {
      margin-top: 20px;
    }

    button {
      padding: 12px 18px;
      border: none;
      border-radius: 8px;
      background: #111;
      color: white;
      cursor: pointer;
    }

    @page {
      size: A4;
      margin: 12mm;
    }

    @media print {
      body {
        padding: 0;
      }

      .ticket {
        padding: 0;
      }

      .acciones {
        display: none;
      }
    }
  </style>
</head>
<body>
  <section class="ticket">
    <h1>D'BOLIVAR GOURMET</h1>

    <p class="centrado">TICKET DE PEDIDO</p>

    <p class="centrado">
      Pedido #${escaparHtml(venta.id)}
    </p>

    <p class="centrado">
      ${escaparHtml(fechaTexto)}
    </p>

    <div class="linea"></div>

    ${productos}

    <div class="linea"></div>

    <div class="fila total">
      <span>TOTAL</span>
      <strong>
        S/ ${Number(venta.total || 0).toFixed(2)}
      </strong>
    </div>

    <p class="centrado">¡Gracias por su compra!</p>

    <div class="acciones">
      <button type="button" onclick="window.print()">
        Imprimir nuevamente
      </button>
    </div>
  </section>
</body>
</html>
`;
}

function prepararVentanaTicket() {
  if (Platform.OS !== "web") {
    return null;
  }

  const ventana = window.open(
    "",
    "_blank",
    "width=470,height=730"
  );

  if (ventana) {
    ventana.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Preparando ticket</title>
        </head>
        <body style="font-family:Arial;padding:20px">
          Guardando pedido y preparando ticket...
        </body>
      </html>
    `);

    ventana.document.close();
  }

  return ventana;
}

function imprimirTicketWeb(venta, ventana) {
  if (Platform.OS !== "web") {
    return false;
  }

  if (!ventana || ventana.closed) {
    return false;
  }

  ventana.document.open();
  ventana.document.write(generarHtmlTicket(venta));
  ventana.document.close();
  ventana.focus();

  ventana.setTimeout(() => {
    try {
      if (!ventana.closed) {
        ventana.print();
      }
    } catch (error) {
      console.error("Error de impresión:", error);
    }
  }, 350);

  return true;
}

// =====================================
// APLICACION PRINCIPAL
// =====================================

export default function App() {
  const [pedido, setPedido] = useState({});
  const [configurados, setConfigurados] = useState([]);

  const [mostrarCarrito, setMostrarCarrito] =
    useState(false);

  const [mostrarPin, setMostrarPin] =
    useState(false);

  const [modoAdmin, setModoAdmin] =
    useState(false);

  const [gestionMenus, setGestionMenus] =
    useState(false);

  const [reporteVentas, setReporteVentas] =
    useState(false);

  const [menus, setMenus] = useState([]);
  const [ventas, setVentas] = useState([]);

  const [ultimaVenta, setUltimaVenta] =
    useState(null);

  const [cargando, setCargando] =
    useState(true);

  const [guardando, setGuardando] =
    useState(false);

  // =====================================
  // ESTADOS BLUETOOTH
  // =====================================

  const [
    mostrarPruebaBluetooth,
    setMostrarPruebaBluetooth,
  ] = useState(false);

  const [
    dispositivosBluetooth,
    setDispositivosBluetooth,
  ] = useState([]);

  const [
    cargandoBluetooth,
    setCargandoBluetooth,
  ] = useState(false);

  const [
    imprimiendoPrueba,
    setImprimiendoPrueba,
  ] = useState(false);

  const [
    impresoraSeleccionada,
    setImpresoraSeleccionada,
  ] = useState(null);

  const [
    imprimiendoTicket,
    setImprimiendoTicket,
  ] = useState(false);

  const operacionActiva = useRef(false);
  const impresionActiva = useRef(false);

  const { width } = useWindowDimensions();
  const pantallaGrande = width >= 900;

  // =====================================
  // MENSAJES
  // =====================================

  const mostrarMensaje = (titulo, mensaje) => {
    if (Platform.OS === "web") {
      window.alert(mensaje);
    } else {
      Alert.alert(titulo, mensaje);
    }
  };

  // =====================================
  // ABRIR BLUETOOTH
  // =====================================

  const abrirPruebaBluetooth = async () => {
    if (
      Platform.OS !== "android" ||
      cargandoBluetooth ||
      imprimiendoPrueba
    ) {
      return;
    }

    setMostrarPruebaBluetooth(true);
    setDispositivosBluetooth([]);
    setCargandoBluetooth(true);

    try {
      const dispositivos =
        await obtenerDispositivosBluetooth();

      setDispositivosBluetooth(dispositivos);

      if (dispositivos.length === 0) {
        Alert.alert(
          "Sin dispositivos",
          "Empareja primero la impresora BIXOLON desde los ajustes Bluetooth de Android."
        );
      }
    } catch (error) {
      console.error(
        "Error al consultar Bluetooth:",
        error
      );

      Alert.alert(
        "Bluetooth",
        String(error?.message || error)
      );
    } finally {
      setCargandoBluetooth(false);
    }
  };

  // =====================================
  // PROBAR Y GUARDAR IMPRESORA
  // =====================================

  const probarImpresoraBluetooth = async (
    dispositivo
  ) => {
    if (
      imprimiendoPrueba ||
      cargandoBluetooth
    ) {
      return;
    }

    setImprimiendoPrueba(true);

    try {
      const resultado =
        await imprimirPruebaBluetooth(
          dispositivo.address
        );

      // Recordar la impresora seleccionada.
      await guardarImpresora(
        dispositivo.address
      );

      setImpresoraSeleccionada(
        dispositivo.address
      );

      Alert.alert(
        "Impresora configurada",
        `${dispositivo.name} se guardó para los próximos pedidos.\n\n` +
        `${resultado}\n\nComprueba que el papel haya salido correctamente.`
      );
    } catch (error) {
      console.error(
        "Error en prueba de impresión:",
        error
      );

      Alert.alert(
        "No se pudo configurar",
        String(error?.message || error)
      );
    } finally {
      setImprimiendoPrueba(false);
    }
  };

  // =====================================
  // CARGAR DATOS
  // =====================================

  useEffect(() => {
    let activo = true;

    const iniciar = async () => {
      try {
        const menusGuardados =
          await cargarMenus();

        const ventasGuardadas =
          await cargarVentas();

        if (activo) {
          setMenus(menusGuardados);
          setVentas(ventasGuardadas);

          // Recuperar último pedido registrado.
          setUltimaVenta(
            ventasGuardadas[
              ventasGuardadas.length - 1
            ] || null
          );
        }
      } catch (error) {
        console.error(
          "Error al iniciar:",
          error
        );

        if (activo) {
          mostrarMensaje(
            "Error",
            "No se pudieron cargar los datos."
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    iniciar();

    // Recuperar impresora guardada.
    if (Platform.OS === "android") {
      obtenerImpresoraGuardada()
        .then((direccion) => {
          if (activo) {
            setImpresoraSeleccionada(
              direccion
            );
          }
        })
        .catch((error) => {
          console.error(
            "No se pudo leer la impresora guardada:",
            error
          );
        });
    }

    return () => {
      activo = false;
    };
  }, []);

  // =====================================
  // DISPONIBILIDAD
  // =====================================

  const estaDisponible = (menu) => {
    if (
      !menu ||
      menu.disponible === false
    ) {
      return false;
    }

    const variantes =
      menu.variantes || [];

    return (
      variantes.length === 0 ||
      variantes.some(
        (variante) =>
          variante.disponible !== false
      )
    );
  };

  const tieneOpciones = (menu) =>
    (menu.variantes?.length || 0) > 0 ||
    (menu.cremas?.length || 0) > 0;

  const menusDisponibles =
    menus.filter(estaDisponible);

  // =====================================
  // MODIFICAR CANTIDAD SIMPLE
  // =====================================

  const modificarCantidad = (id, cambio) => {
    if (
      guardando ||
      cargando ||
      operacionActiva.current
    ) {
      return;
    }

    const menu = menus.find(
      (item) =>
        String(item.id) === String(id)
    );

    if (
      !estaDisponible(menu) ||
      tieneOpciones(menu)
    ) {
      return;
    }

    setPedido((anterior) => {
      const cantidadNueva = Math.max(
        0,
        (anterior[id] || 0) + cambio
      );

      return {
        ...anterior,
        [id]: cantidadNueva,
      };
    });
  };

  // =====================================
  // AGREGAR PRODUCTO CONFIGURADO
  // =====================================

  const agregarConfigurado = (producto) => {
    if (
      guardando ||
      cargando ||
      operacionActiva.current
    ) {
      return false;
    }

    const menu = menus.find(
      (item) =>
        String(item.id) ===
        String(producto.menuId)
    );

    if (!estaDisponible(menu)) {
      mostrarMensaje(
        "Aviso",
        "Este producto ya no está disponible."
      );

      return false;
    }

    const variantes =
      menu.variantes || [];

    let precioUnitario;

    if (variantes.length > 0) {
      const variante = variantes.find(
        (item) =>
          String(item.id) ===
            String(producto.varianteId) &&
          item.disponible !== false
      );

      if (!variante) {
        mostrarMensaje(
          "Aviso",
          "La variante seleccionada no está disponible."
        );

        return false;
      }

      precioUnitario = Number(
        variante.precio
      );
    } else {
      precioUnitario = Number(
        menu.precio
      );
    }

    const cantidadNueva = Number(
      producto.cantidad
    );

    if (
      !Number.isInteger(cantidadNueva) ||
      cantidadNueva <= 0 ||
      !Number.isFinite(precioUnitario) ||
      precioUnitario <= 0
    ) {
      return false;
    }

    const varianteSeleccionada =
      variantes.length > 0
        ? variantes.find(
            (item) =>
              String(item.id) ===
              String(producto.varianteId)
          )
        : null;

    const item = {
      menuId: menu.id,
      nombre: menu.nombre,
      categoria:
        menu.categoria || "Comidas",

      varianteId:
        varianteSeleccionada?.id ?? null,

      varianteNombre:
        varianteSeleccionada?.nombre || null,

      cremas: [
        ...(producto.cremas || []),
      ].sort(),

      cantidad: cantidadNueva,
      precioUnitario,
    };

    const clave = crearClaveConfiguracion(item);

    setConfigurados((anteriores) => {
      const existente = anteriores.find(
        (registro) =>
          registro.clave === clave
      );

      if (existente) {
        return anteriores.map(
          (registro) =>
            registro.clave === clave
              ? {
                  ...registro,
                  cantidad:
                    registro.cantidad +
                    cantidadNueva,
                }
              : registro
        );
      }

      return [
        ...anteriores,
        {
          ...item,
          clave,
        },
      ];
    });

    return true;
  };

  // =====================================
  // ITEMS SIMPLES
  // =====================================

  const itemsSimples = menus
    .filter(
      (menu) =>
        estaDisponible(menu) &&
        !tieneOpciones(menu) &&
        (pedido[menu.id] || 0) > 0
    )
    .map((menu) => {
      const cantidadNueva =
        pedido[menu.id];

      const precioUnitario =
        Number(menu.precio);

      return {
        clave: `simple-${menu.id}`,
        menuId: menu.id,
        nombre: menu.nombre,
        categoria:
          menu.categoria || "Comidas",

        varianteId: null,
        varianteNombre: null,
        cremas: [],

        cantidad: cantidadNueva,
        precioUnitario,

        subtotal: redondear(
          cantidadNueva * precioUnitario
        ),
      };
    });

  // =====================================
  // ITEMS CONFIGURADOS
  // =====================================

  const itemsConfigurados = configurados
    .map((item) => {
      const menu = menus.find(
        (producto) =>
          String(producto.id) ===
          String(item.menuId)
      );

      if (!estaDisponible(menu)) {
        return null;
      }

      const variantes =
        menu.variantes || [];

      if (variantes.length > 0) {
        const existe = variantes.some(
          (variante) =>
            String(variante.id) ===
              String(item.varianteId) &&
            variante.disponible !== false
        );

        if (!existe) {
          return null;
        }
      }

      return {
        ...item,

        subtotal: redondear(
          item.precioUnitario *
          item.cantidad
        ),
      };
    })
    .filter(Boolean);

  // =====================================
  // CARRITO COMPLETO
  // =====================================

  const itemsCarrito = [
    ...itemsSimples,
    ...itemsConfigurados,
  ];

  const cantidad = itemsCarrito.reduce(
    (suma, item) =>
      suma + item.cantidad,
    0
  );

  const total = redondear(
    itemsCarrito.reduce(
      (suma, item) =>
        suma + item.subtotal,
      0
    )
  );

  // =====================================
  // MODIFICAR ITEMS DEL CARRITO
  // =====================================

  const modificarItem = (clave, cambio) => {
    if (
      guardando ||
      cargando ||
      operacionActiva.current
    ) {
      return;
    }

    if (clave.startsWith("simple-")) {
      const id =
        clave.substring(7);

      modificarCantidad(id, cambio);
      return;
    }

    setConfigurados((anteriores) =>
      anteriores
        .map((item) =>
          item.clave === clave
            ? {
                ...item,
                cantidad: Math.max(
                  0,
                  item.cantidad + cambio
                ),
              }
            : item
        )
        .filter(
          (item) => item.cantidad > 0
        )
    );
  };

  // =====================================
  // GUARDAR CAMBIOS EN LOS MENUS
  // =====================================

  const actualizarMenus = async (
    nuevosMenus
  ) => {
    if (operacionActiva.current) {
      return false;
    }

    operacionActiva.current = true;
    setGuardando(true);

    try {
      const resultado =
        await guardarMenus(
          nuevosMenus,
          menus
        );

      const actualizados =
        Array.isArray(resultado)
          ? resultado
          : nuevosMenus;

      setMenus(actualizados);

      setPedido((anterior) => {
        const siguiente = {};

        actualizados.forEach((menu) => {
          if (
            estaDisponible(menu) &&
            !tieneOpciones(menu) &&
            anterior[menu.id] > 0
          ) {
            siguiente[menu.id] =
              anterior[menu.id];
          }
        });

        return siguiente;
      });

      setConfigurados((anteriores) =>
        anteriores.filter((item) => {
          const menu =
            actualizados.find(
              (producto) =>
                String(producto.id) ===
                String(item.menuId)
            );

          if (!estaDisponible(menu)) {
            return false;
          }

          const variantes =
            menu.variantes || [];

          if (variantes.length === 0) {
            return true;
          }

          return variantes.some(
            (variante) =>
              String(variante.id) ===
                String(item.varianteId) &&
              variante.disponible !== false
          );
        })
      );

      return true;
    } catch (error) {
      console.error(
        "Error al guardar menús:",
        error
      );

      mostrarMensaje(
        "Error",
        "No se pudieron guardar los cambios."
      );

      return false;
    } finally {
      operacionActiva.current = false;
      setGuardando(false);
    }
  };

  // =====================================
  // FINALIZAR PEDIDO
  // =====================================

  const finalizarPedido = async (
    ventanaTicket = null
  ) => {
    if (
      cantidad === 0 ||
      operacionActiva.current
    ) {
      if (
        ventanaTicket &&
        !ventanaTicket.closed
      ) {
        ventanaTicket.close();
      }

      return;
    }

    operacionActiva.current = true;
    setGuardando(true);

    try {
      const venta = {
        productos: itemsCarrito.map(
          (item) => ({
            menuId: item.menuId,
            nombre: item.nombre,
            categoria: item.categoria,

            varianteId:
              item.varianteId,

            varianteNombre:
              item.varianteNombre,

            cremas: [...item.cremas],

            cantidad:
              item.cantidad,

            precioUnitario:
              item.precioUnitario,

            subtotal:
              item.subtotal,
          })
        ),

        cantidad,
        total,
      };

      // 1. GUARDAR VENTA EN SQLITE O WEB
      const guardada =
        await guardarVenta(venta);

      if (!guardada) {
        throw new Error(
          "No se guardó la venta."
        );
      }

      // Desde aquí la venta ya está registrada.
      // No volver a guardar por un fallo de impresión.

      // 2. LIMPIAR CARRITO
      setPedido({});
      setConfigurados([]);
      setMostrarCarrito(false);
      setUltimaVenta(guardada);

      // 3. ACTUALIZAR REPORTE
      try {
        const ventasActualizadas =
          await cargarVentas();

        setVentas(
          ventasActualizadas
        );
      } catch (error) {
        console.error(
          "Venta guardada, pero falló la actualización del reporte:",
          error
        );

        setVentas((anteriores) => [
          ...anteriores,
          guardada,
        ]);
      }

      // =====================================
      // 4. IMPRESION WEB
      // =====================================

      if (Platform.OS === "web") {
        try {
          const impreso =
            imprimirTicketWeb(
              guardada,
              ventanaTicket
            );

          if (!impreso) {
            mostrarMensaje(
              "Pedido confirmado",
              `Pedido #${guardada.id} guardado. ` +
                "El navegador bloqueó la ventana del ticket. " +
                "Puedes utilizar Reimprimir último pedido."
            );
          }
        } catch (errorImpresion) {
          console.error(
            "Venta guardada, impresión fallida:",
            errorImpresion
          );

          mostrarMensaje(
            "Pedido confirmado",
            `Pedido #${guardada.id} guardado correctamente. ` +
              "No se pudo abrir la impresión."
          );
        }
      }

      // =====================================
      // 5. IMPRESION AUTOMATICA ANDROID
      // =====================================

      else if (Platform.OS === "android") {
        try {
          // Recuperar la dirección guardada.
          // Esto también funciona tras reiniciar.
          const direccion =
            await obtenerImpresoraGuardada();

          if (!direccion) {
            mostrarMensaje(
              "Pedido guardado",
              `Pedido #${guardada.id} registrado.\n\n` +
                "Selecciona tu impresora en Bluetooth " +
                "para activar la impresión automática."
            );
          } else {
            await imprimirVentaBluetooth(
              guardada
            );

            mostrarMensaje(
              "Pedido guardado",
              `Pedido #${guardada.id} registrado.\n\n` +
                "Ticket enviado a la impresora BIXOLON."
            );
          }
        } catch (errorImpresion) {
          console.error(
            "Pedido guardado, pero falló la impresión:",
            errorImpresion
          );

          mostrarMensaje(
            "Pedido guardado",
            `Pedido #${guardada.id} está registrado.\n\n` +
              "No se pudo enviar el ticket.\n\n" +
              String(
                errorImpresion?.message ||
                  errorImpresion
              ) +
              "\n\nPuedes usar Reimprimir último pedido."
          );
        }
      }
    } catch (error) {
      if (
        ventanaTicket &&
        !ventanaTicket.closed
      ) {
        ventanaTicket.close();
      }

      console.error(
        "Error al guardar pedido:",
        error
      );

      mostrarMensaje(
        "Error",
        "No se pudo confirmar el pedido. " +
          "Revisa el error antes de volver a intentarlo."
      );
    } finally {
      operacionActiva.current = false;
      setGuardando(false);
    }
  };

  // =====================================
  // CONFIRMAR PEDIDO
  // =====================================

  const confirmarPedido = () => {
    if (
      cantidad === 0 ||
      operacionActiva.current
    ) {
      return;
    }

    const mensaje =
      `${cantidad} producto(s)\n` +
      `Total: S/ ${total.toFixed(2)}`;

    if (Platform.OS === "web") {
      const confirmado = window.confirm(
        `¿Confirmar pedido?\n\n${mensaje}`
      );

      if (confirmado) {
        const ventanaTicket =
          prepararVentanaTicket();

        finalizarPedido(
          ventanaTicket
        );
      }
    } else {
      Alert.alert(
        "Confirmar pedido",
        mensaje,
        [
          {
            text: "Cancelar",
            style: "cancel",
          },
          {
            text: "Confirmar",
            onPress: () =>
              finalizarPedido(),
          },
        ]
      );
    }
  };

  // =====================================
  // REIMPRIMIR ULTIMO PEDIDO WEB
  // =====================================

  const reimprimirUltimoPedido = () => {
    if (
      Platform.OS !== "web" ||
      !ultimaVenta ||
      guardando
    ) {
      return;
    }

    const ventana =
      prepararVentanaTicket();

    const correcto =
      imprimirTicketWeb(
        ultimaVenta,
        ventana
      );

    if (!correcto) {
      mostrarMensaje(
        "Impresión",
        "Permite las ventanas emergentes del navegador para reimprimir."
      );
    }
  };

  // =====================================
  // REIMPRIMIR ULTIMO PEDIDO ANDROID
  // =====================================

  const reimprimirUltimoPedidoAndroid =
    async () => {
      if (
        Platform.OS !== "android" ||
        !ultimaVenta ||
        guardando ||
        impresionActiva.current
      ) {
        return;
      }

      impresionActiva.current = true;
      setImprimiendoTicket(true);

      try {
        await imprimirVentaBluetooth(
          ultimaVenta
        );

        mostrarMensaje(
          "Reimpresión enviada",
          `Se envió el ticket del pedido #${ultimaVenta.id}.`
        );
      } catch (error) {
        console.error(
          "Error al reimprimir:",
          error
        );

        mostrarMensaje(
          "No se pudo reimprimir",
          String(error?.message || error)
        );
      } finally {
        impresionActiva.current = false;
        setImprimiendoTicket(false);
      }
    };

  // =====================================
  // REPORTE DE VENTAS
  // =====================================

  const abrirReporteVentas = async () => {
    try {
      const datos =
        await cargarVentas();

      setVentas(datos);
      setReporteVentas(true);
    } catch (error) {
      console.error(
        "Error en reporte:",
        error
      );

      mostrarMensaje(
        "Error",
        "No se pudo abrir el reporte."
      );
    }
  };

  // =====================================
  // SALIR DEL ADMINISTRADOR
  // =====================================

  const salirAdministrador = () => {
    setModoAdmin(false);
    setGestionMenus(false);
    setReporteVentas(false);
    setMostrarPin(false);
  };

  // =====================================
  // PANTALLA DE CARGA
  // =====================================

  if (cargando) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F5F5F5",
        }}
      >
        <ActivityIndicator
          size="large"
          color="#111111"
        />

        <Text style={{ marginTop: 16 }}>
          Cargando D'BOLIVAR GOURMET...
        </Text>
      </View>
    );
  }

  // =====================================
  // PIN
  // =====================================

  if (mostrarPin && !modoAdmin) {
    return (
      <PinScreen
        onAcceso={() => {
          setMostrarPin(false);
          setModoAdmin(true);
        }}
        onCancelar={() =>
          setMostrarPin(false)
        }
      />
    );
  }

  // =====================================
  // REPORTE
  // =====================================

  if (modoAdmin && reporteVentas) {
    return (
      <ReporteVentasScreen
        ventas={ventas}
        menus={menus}
        onVolver={() =>
          setReporteVentas(false)
        }
      />
    );
  }

  // =====================================
  // GESTION DE MENUS
  // =====================================

  if (modoAdmin && gestionMenus) {
    return (
      <GestionMenusScreen
        menus={menus}
        onGuardar={actualizarMenus}
        onVolver={() =>
          setGestionMenus(false)
        }
      />
    );
  }

  // =====================================
  // ADMINISTRACION
  // =====================================

  if (modoAdmin) {
    return (
      <AdminScreen
        onVolver={salirAdministrador}
        onGestionarMenus={() =>
          setGestionMenus(true)
        }
        onReporteVentas={
          abrirReporteVentas
        }
      />
    );
  }

  // =====================================
  // CARRITO
  // =====================================

  const carrito = (
    <View style={styles.areaCarritoResponsive}>
      {!pantallaGrande && (
        <TouchableOpacity
          onPress={() =>
            setMostrarCarrito(false)
          }
          style={styles.botonVolver}
        >
          <Text style={styles.textoVolver}>
            ← Volver al menú
          </Text>
        </TouchableOpacity>
      )}

      <ScrollView
        style={styles.listaCarrito}
        contentContainerStyle={
          styles.contenidoCarrito
        }
      >
        <CarritoScreen
          items={itemsCarrito}
          onModificarItem={modificarItem}
          deshabilitado={guardando}
        />
      </ScrollView>

      <View style={styles.pieCarrito}>
        <Text style={styles.cantidadResumen}>
          {cantidad} producto(s)
          seleccionado(s)
        </Text>

        <View style={styles.filaTotal}>
          <Text style={styles.etiquetaTotal}>
            Total
          </Text>

          <Text style={styles.montoTotal}>
            S/ {total.toFixed(2)}
          </Text>
        </View>

        {/* CONFIRMAR PEDIDO */}
        <TouchableOpacity
          style={[
            styles.botonPrincipal,
            (cantidad === 0 || guardando) &&
              styles.botonInactivo,
          ]}
          disabled={
            cantidad === 0 ||
            guardando
          }
          onPress={confirmarPedido}
        >
          <Text style={styles.textoPrincipal}>
            {guardando
              ? "Guardando pedido..."
              : "Confirmar pedido"}
          </Text>
        </TouchableOpacity>

        {/* REIMPRIMIR ANDROID */}
        {Platform.OS === "android" &&
          ultimaVenta && (
            <TouchableOpacity
              onPress={
                reimprimirUltimoPedidoAndroid
              }
              disabled={
                guardando ||
                imprimiendoTicket
              }
              style={{
                paddingVertical: 12,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "#333333",
                  fontWeight: "700",
                }}
              >
                {imprimiendoTicket
                  ? "Enviando ticket..."
                  : `🖨 Reimprimir último pedido #${ultimaVenta.id}`}
              </Text>
            </TouchableOpacity>
          )}

        {/* REIMPRIMIR WEB */}
        {Platform.OS === "web" &&
          ultimaVenta && (
            <TouchableOpacity
              onPress={
                reimprimirUltimoPedido
              }
              disabled={guardando}
              style={{
                paddingVertical: 12,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "#333333",
                  fontWeight: "700",
                }}
              >
                🖨 Reimprimir último pedido
                {" "}#{ultimaVenta.id}
              </Text>
            </TouchableOpacity>
          )}
      </View>
    </View>
  );

  // =====================================
  // CATALOGO
  // =====================================

  const catalogo = (
    <MenuScreen
      menus={menusDisponibles}
      pedido={pedido}
      modificarCantidad={
        modificarCantidad
      }
      onAgregarConfigurado={
        agregarConfigurado
      }
    />
  );

  // =====================================
  // PANTALLA PRINCIPAL
  // =====================================

  return (
    <View style={styles.contenedor}>
      <StatusBar
        barStyle="light-content"
      />

      {/* MODAL DE CONFIGURACION BLUETOOTH */}
      {Platform.OS === "android" && (
        <Modal
          visible={mostrarPruebaBluetooth}
          transparent
          animationType="slide"
          onRequestClose={() => {
            if (!imprimiendoPrueba) {
              setMostrarPruebaBluetooth(false);
            }
          }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor:
                "rgba(0,0,0,0.65)",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 16,
                padding: 20,
                maxHeight: "85%",
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  marginBottom: 8,
                  color: "#111",
                }}
              >
                Configurar BIXOLON Bluetooth
              </Text>

              <Text
                style={{
                  color: "#444",
                  marginBottom: 16,
                }}
              >
                Selecciona tu impresora emparejada
                para probarla y guardarla.
                Se utilizará automáticamente
                en los próximos pedidos.
              </Text>

              {impresoraSeleccionada && (
                <Text
                  style={{
                    color: "#24663E",
                    fontWeight: "700",
                    marginBottom: 12,
                  }}
                >
                  Impresora guardada:
                  {" "}{impresoraSeleccionada}
                </Text>
              )}

              {(cargandoBluetooth ||
                imprimiendoPrueba) && (
                <ActivityIndicator
                  color="#111"
                  style={{
                    marginVertical: 14,
                  }}
                />
              )}

              <ScrollView
                style={{ flexGrow: 0 }}
              >
                {dispositivosBluetooth.map(
                  (dispositivo) => (
                    <TouchableOpacity
                      key={
                        dispositivo.address
                      }
                      disabled={
                        cargandoBluetooth ||
                        imprimiendoPrueba
                      }
                      onPress={() =>
                        probarImpresoraBluetooth(
                          dispositivo
                        )
                      }
                      style={{
                        padding: 14,
                        borderWidth: 1,
                        borderColor: "#ddd",
                        borderRadius: 10,
                        marginBottom: 10,
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: "700",
                          color: "#111",
                        }}
                      >
                        {dispositivo.name ||
                          "Sin nombre"}
                      </Text>

                      <Text
                        style={{
                          color: "#555",
                          marginTop: 4,
                        }}
                      >
                        {dispositivo.address}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </ScrollView>

              <TouchableOpacity
                disabled={
                  cargandoBluetooth ||
                  imprimiendoPrueba
                }
                onPress={() =>
                  setMostrarPruebaBluetooth(false)
                }
                style={{
                  backgroundColor: "#222",
                  padding: 14,
                  borderRadius: 10,
                  alignItems: "center",
                  marginTop: 12,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontWeight: "bold",
                  }}
                >
                  Cerrar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* ENCABEZADO */}
      <View
        style={[
          styles.encabezado,
          {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
        ]}
      >
        <View
          style={{
            flexShrink: 1,
          }}
        >
          <Text style={styles.titulo}>
            D'BOLIVAR GOURMET.
          </Text>

          <Text style={styles.subtitulo}>
            Sistema de pedidos
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          {/* BLUETOOTH SOLO ANDROID */}
          {Platform.OS === "android" && (
            <TouchableOpacity
              onPress={
                abrirPruebaBluetooth
              }
              disabled={
                cargandoBluetooth ||
                imprimiendoPrueba
              }
              accessibilityLabel={
                "Configurar impresora Bluetooth"
              }
              style={{
                paddingHorizontal: 12,
                height: 46,
                borderRadius: 12,
                justifyContent: "center",
                backgroundColor: "#343434",
                marginRight: 8,
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontSize: 13,
                  fontWeight: "700",
                }}
              >
                Bluetooth
              </Text>
            </TouchableOpacity>
          )}

          {/* ADMINISTRACION */}
          <TouchableOpacity
            onPress={() =>
              setMostrarPin(true)
            }
            style={{
              width: 46,
              height: 46,
              borderWidth: 1,
              borderColor: "#444444",
              backgroundColor: "#242424",
              borderRadius: 12,
              justifyContent: "center",
              alignItems: "center",
            }}
            accessibilityLabel={
              "Abrir administración"
            }
          >
            <Text
              style={{
                fontSize: 22,
              }}
            >
              ⚙️
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* DISEÑO PARA PC */}
      {pantallaGrande ? (
        <View
          style={
            styles.layoutResponsive
          }
        >
          <View
            style={
              styles.panelMenusResponsive
            }
          >
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={
                styles.contenido
              }
            >
              {catalogo}
            </ScrollView>
          </View>

          <View
            style={
              styles.panelCarritoResponsive
            }
          >
            {carrito}
          </View>
        </View>
      ) : mostrarCarrito ? (
        // CARRITO EN TABLET O CELULAR
        carrito
      ) : (
        // CATALOGO EN TABLET O CELULAR
        <View
          style={
            styles.layoutMovil
          }
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={
              styles.contenido
            }
          >
            {catalogo}
          </ScrollView>

          <View
            style={
              styles.barraMovil
            }
          >
            <TouchableOpacity
              style={
                styles.botonPrincipal
              }
              onPress={() =>
                setMostrarCarrito(true)
              }
            >
              <Text
                style={
                  styles.textoPrincipal
                }
              >
                Ver pedido ({cantidad})
                {" "}· S/{" "}
                {total.toFixed(2)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
