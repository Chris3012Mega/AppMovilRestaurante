
import * as SQLite from "expo-sqlite";

let conexion = null;
let inicializacion = null;

// =====================================
// CONEXIÓN
// =====================================

export async function obtenerBD() {
  if (!conexion) {
    conexion = SQLite.openDatabaseAsync("restaurante.db");
  }
  return await conexion;
}

export const esBebida = (categoria) =>
  categoria === "Bebidas" ||
  categoria === "Bebidas alcohólicas";

// =====================================
// CREAR Y ACTUALIZAR TABLAS
// =====================================

export async function inicializarBD() {
  if (inicializacion) {
    return await inicializacion;
  }

  inicializacion = (async () => {
    const db = await obtenerBD();

    await db.execAsync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS menus (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        descripcion TEXT,
        precio REAL NOT NULL CHECK(precio > 0),
        imagen TEXT,
        disponible INTEGER NOT NULL DEFAULT 1
          CHECK(disponible IN (0,1))
      );

      CREATE TABLE IF NOT EXISTS pedidos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha TEXT NOT NULL,
        total REAL NOT NULL CHECK(total >= 0),
        estado TEXT NOT NULL DEFAULT 'Confirmado'
      );

      CREATE TABLE IF NOT EXISTS detalle_pedido (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pedido_id INTEGER NOT NULL,
        menu_id INTEGER,
        nombre_plato TEXT NOT NULL,
        cantidad INTEGER NOT NULL CHECK(cantidad > 0),
        precio_unitario REAL NOT NULL
          CHECK(precio_unitario >= 0),
        subtotal REAL NOT NULL CHECK(subtotal >= 0),

        FOREIGN KEY(pedido_id)
          REFERENCES pedidos(id) ON DELETE CASCADE,

        FOREIGN KEY(menu_id)
          REFERENCES menus(id) ON DELETE SET NULL
      );

      CREATE INDEX IF NOT EXISTS idx_detalle_pedido_id
        ON detalle_pedido(pedido_id);
    `);

    // Migración: añadir columnas sin eliminar registros.
    await db.withExclusiveTransactionAsync(async (tx) => {
      const columnasMenus = await tx.getAllAsync(
        "PRAGMA table_info(menus)"
      );

      const nombresMenus = new Set(
        columnasMenus.map((c) => c.name)
      );

      if (!nombresMenus.has("categoria")) {
        await tx.execAsync(`
          ALTER TABLE menus
          ADD COLUMN categoria TEXT NOT NULL
          DEFAULT 'Comidas';
        `);
      }

      const columnasDetalle = await tx.getAllAsync(
        "PRAGMA table_info(detalle_pedido)"
      );

      const nombresDetalle = new Set(
        columnasDetalle.map((c) => c.name)
      );

      // Los registros antiguos no tenían categoría.
      if (!nombresDetalle.has("categoria_producto")) {
        await tx.execAsync(`
          ALTER TABLE detalle_pedido
          ADD COLUMN categoria_producto TEXT NOT NULL
          DEFAULT 'Sin clasificar';
        `);
      }

      if (!nombresDetalle.has("variante_id")) {
        await tx.execAsync(`
          ALTER TABLE detalle_pedido
          ADD COLUMN variante_id INTEGER;
        `);
      }

      if (!nombresDetalle.has("variante_nombre")) {
        await tx.execAsync(`
          ALTER TABLE detalle_pedido
          ADD COLUMN variante_nombre TEXT;
        `);
      }

      if (!nombresDetalle.has("cremas_json")) {
        await tx.execAsync(`
          ALTER TABLE detalle_pedido
          ADD COLUMN cremas_json TEXT NOT NULL
          DEFAULT '[]';
        `);
      }

      await tx.execAsync(`
        CREATE TABLE IF NOT EXISTS menu_variantes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          menu_id INTEGER NOT NULL,
          nombre TEXT NOT NULL,
          precio REAL NOT NULL CHECK(precio > 0),
          disponible INTEGER NOT NULL DEFAULT 1
            CHECK(disponible IN (0,1)),
          FOREIGN KEY(menu_id)
            REFERENCES menus(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS menu_cremas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          menu_id INTEGER NOT NULL,
          nombre TEXT NOT NULL,
          FOREIGN KEY(menu_id)
            REFERENCES menus(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_variantes_menu
          ON menu_variantes(menu_id);

        CREATE INDEX IF NOT EXISTS idx_cremas_menu
          ON menu_cremas(menu_id);
      `);
    });

    return db;
  })();

  try {
    return await inicializacion;
  } catch (error) {
    inicializacion = null;
    throw error;
  }
}

// =====================================
// CARGA INICIAL OPCIONAL
// =====================================

export async function cargarMenusIniciales(menusIniciales) {
  const db = await inicializarBD();

  await db.withExclusiveTransactionAsync(async (tx) => {
    const control = await tx.getFirstAsync(
      "SELECT COUNT(*) AS total FROM menus"
    );

    if (control.total > 0) return;

    for (const menu of menusIniciales) {
      await tx.runAsync(
        `INSERT INTO menus
         (id,nombre,descripcion,precio,imagen,
          disponible,categoria)
         VALUES (?,?,?,?,?,?,?)`,
        [
          menu.id,
          menu.nombre,
          menu.descripcion || "",
          Number(menu.precio),
          menu.imagen || "",
          menu.disponible === false ? 0 : 1,
          menu.categoria || "Comidas",
        ]
      );
    }
  });
}

// =====================================
// OBTENER PRODUCTOS
// =====================================

export async function obtenerMenusBD() {
  const db = await inicializarBD();

  const menus = await db.getAllAsync(
    "SELECT * FROM menus ORDER BY id ASC"
  );

  const variantes = await db.getAllAsync(
    "SELECT * FROM menu_variantes ORDER BY id ASC"
  );

  const cremas = await db.getAllAsync(
    "SELECT * FROM menu_cremas ORDER BY id ASC"
  );

  return menus.map((menu) => ({
    ...menu,
    disponible: menu.disponible === 1,

    variantes: variantes
      .filter((v) => v.menu_id === menu.id)
      .map((v) => ({
        id: v.id,
        nombre: v.nombre,
        precio: v.precio,
        disponible: v.disponible === 1,
      })),

    cremas: cremas
      .filter((c) => c.menu_id === menu.id)
      .map((c) => ({
        id: c.id,
        nombre: c.nombre,
      })),
  }));
}

// =====================================
// AGREGAR PRODUCTO
// =====================================

export async function agregarMenuBD(menu) {
  const db = await inicializarBD();

  const resultado = await db.runAsync(
    `INSERT INTO menus
     (nombre,descripcion,precio,imagen,
      disponible,categoria)
     VALUES (?,?,?,?,?,?)`,
    [
      menu.nombre,
      menu.descripcion || "",
      Number(menu.precio),
      menu.imagen || "",
      menu.disponible === false ? 0 : 1,
      menu.categoria || "Comidas",
    ]
  );

  return resultado.lastInsertRowId;
}

// =====================================
// ACTUALIZAR PRODUCTO
// =====================================

export async function actualizarMenuBD(menu) {
  const db = await inicializarBD();

  const resultado = await db.runAsync(
    `UPDATE menus SET
      nombre = ?,
      descripcion = ?,
      precio = ?,
      imagen = ?,
      disponible = ?,
      categoria = ?
     WHERE id = ?`,
    [
      menu.nombre,
      menu.descripcion || "",
      Number(menu.precio),
      menu.imagen || "",
      menu.disponible === false ? 0 : 1,
      menu.categoria || "Comidas",
      menu.id,
    ]
  );

  return resultado.changes > 0;
}

// =====================================
// ELIMINAR PRODUCTO
// =====================================

export async function eliminarMenuBD(id) {
  const db = await inicializarBD();

  const resultado = await db.runAsync(
    "DELETE FROM menus WHERE id = ?",
    [id]
  );

  return resultado.changes > 0;
}

// =====================================
// GUARDAR VARIANTES
// =====================================

export async function guardarVariantesBD(
  menuId,
  variantes = []
) {
  const db = await inicializarBD();

  await db.withExclusiveTransactionAsync(async (tx) => {
    const existentes = await tx.getAllAsync(
      "SELECT id FROM menu_variantes WHERE menu_id = ?",
      [menuId]
    );

    const idsExistentes = new Set(
      existentes.map((v) => String(v.id))
    );

    const recibidos = new Set(
      variantes
        .filter((v) => idsExistentes.has(String(v.id)))
        .map((v) => String(v.id))
    );

    for (const anterior of existentes) {
      if (!recibidos.has(String(anterior.id))) {
        await tx.runAsync(
          "DELETE FROM menu_variantes WHERE id = ?",
          [anterior.id]
        );
      }
    }

    for (const variante of variantes) {
      const nombre = String(variante.nombre || "").trim();
      const precio = Number(variante.precio);

      if (!nombre || !Number.isFinite(precio) || precio <= 0) {
        throw new Error("Variante inválida.");
      }

      const disponible =
        variante.disponible === false ? 0 : 1;

      if (idsExistentes.has(String(variante.id))) {
        await tx.runAsync(
          `UPDATE menu_variantes
           SET nombre = ?, precio = ?, disponible = ?
           WHERE id = ? AND menu_id = ?`,
          [
            nombre,
            precio,
            disponible,
            variante.id,
            menuId,
          ]
        );
      } else {
        await tx.runAsync(
          `INSERT INTO menu_variantes
           (menu_id,nombre,precio,disponible)
           VALUES (?,?,?,?)`,
          [menuId, nombre, precio, disponible]
        );
      }
    }
  });

  return await obtenerMenusBD();
}

// =====================================
// GUARDAR CREMAS
// =====================================

export async function guardarCremasBD(
  menuId,
  cremas = []
) {
  const db = await inicializarBD();

  const nombres = [
    ...new Set(
      cremas
        .map((c) =>
          typeof c === "string"
            ? c.trim()
            : String(c.nombre || "").trim()
        )
        .filter(Boolean)
    ),
  ];

  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.runAsync(
      "DELETE FROM menu_cremas WHERE menu_id = ?",
      [menuId]
    );

    for (const nombre of nombres) {
      await tx.runAsync(
        `INSERT INTO menu_cremas (menu_id,nombre)
         VALUES (?,?)`,
        [menuId, nombre]
      );
    }
  });

  return await obtenerMenusBD();
}

// =====================================
// REGISTRAR PEDIDO CON OPCIONES
// =====================================

export async function guardarPedidoBD(venta) {
  const db = await inicializarBD();

  if (
    !Array.isArray(venta.productos) ||
    venta.productos.length === 0
  ) {
    throw new Error("El pedido no tiene productos.");
  }

  let pedidoId = null;

  await db.withExclusiveTransactionAsync(async (tx) => {
    const resultado = await tx.runAsync(
      `INSERT INTO pedidos (fecha,total,estado)
       VALUES (?,?,?)`,
      [
        new Date().toISOString(),
        Number(venta.total),
        "Confirmado",
      ]
    );

    pedidoId = resultado.lastInsertRowId;

    for (const producto of venta.productos) {
      let categoria = producto.categoria;

      if (!categoria && producto.menuId != null) {
        const menu = await tx.getFirstAsync(
          "SELECT categoria FROM menus WHERE id = ?",
          [producto.menuId]
        );

        categoria = menu?.categoria;
      }

      const cremas = Array.isArray(producto.cremas)
        ? producto.cremas
        : [];

      await tx.runAsync(
        `INSERT INTO detalle_pedido (
          pedido_id,
          menu_id,
          nombre_plato,
          cantidad,
          precio_unitario,
          subtotal,
          categoria_producto,
          variante_id,
          variante_nombre,
          cremas_json
        )
        VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [
          pedidoId,
          producto.menuId ?? null,
          producto.nombre,
          Number(producto.cantidad),
          Number(producto.precioUnitario),
          Number(producto.subtotal),
          categoria || "Sin clasificar",
          producto.varianteId ?? null,
          producto.varianteNombre || null,
          JSON.stringify(cremas),
        ]
      );
    }
  });

  return pedidoId;
}

// =====================================
// RECUPERAR VENTAS COMPLETAS
// =====================================

export async function obtenerVentasBD() {
  const db = await inicializarBD();

  const pedidos = await db.getAllAsync(
    "SELECT * FROM pedidos ORDER BY id ASC"
  );

  const detalles = await db.getAllAsync(
    "SELECT * FROM detalle_pedido ORDER BY id ASC"
  );

  const mapa = new Map();

  for (const detalle of detalles) {
    const lista = mapa.get(detalle.pedido_id) || [];

    let cremas = [];

    try {
      const resultado = JSON.parse(
        detalle.cremas_json || "[]"
      );

      if (Array.isArray(resultado)) {
        cremas = resultado;
      }
    } catch (error) {
      console.error("Error al leer cremas:", error);
    }

    lista.push({
      menuId: detalle.menu_id,
      nombre: detalle.nombre_plato,
      categoria:
        detalle.categoria_producto || "Sin clasificar",
      varianteId: detalle.variante_id,
      varianteNombre: detalle.variante_nombre,
      cremas,
      cantidad: detalle.cantidad,
      precioUnitario: detalle.precio_unitario,
      subtotal: detalle.subtotal,
    });

    mapa.set(detalle.pedido_id, lista);
  }

  return pedidos.map((pedido) => {
    const productos = mapa.get(pedido.id) || [];

    return {
      id: pedido.id,
      fecha: pedido.fecha,
      total: pedido.total,
      estado: pedido.estado,
      cantidad: productos.reduce(
        (suma, p) => suma + Number(p.cantidad || 0),
        0
      ),
      productos,
    };
  });
}

// =====================================
// RESUMEN GENERAL POR CATEGORÍA
// =====================================

export async function obtenerResumenProductosBD() {
  const ventas = await obtenerVentasBD();

  const grupos = {
    comidas: { unidades: 0, ingresos: 0 },
    bebidas: { unidades: 0, ingresos: 0 },
    sinClasificar: { unidades: 0, ingresos: 0 },
  };

  for (const venta of ventas) {
    for (const producto of venta.productos) {
      const categoria = producto.categoria;

      const grupo = esBebida(categoria)
        ? grupos.bebidas
        : categoria === "Sin clasificar"
        ? grupos.sinClasificar
        : grupos.comidas;

      grupo.unidades += Number(producto.cantidad || 0);
      grupo.ingresos += Number(producto.subtotal || 0);
    }
  }

  return {
    ...grupos,
    totalIngresos: ventas.reduce(
      (suma, venta) => suma + Number(venta.total || 0),
      0
    ),
    totalPedidos: ventas.length,
  };
}
