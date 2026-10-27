
import { Platform } from "react-native";
import { menus as menusIniciales } from "../data/menu";

const CLAVE = "restaurante_menus";

async function obtenerFuncionesBD() {
  return await import("../database/database");
}

export async function cargarMenus() {
  if (Platform.OS === "web") {
    const guardados = localStorage.getItem(CLAVE);
    if (guardados === null) return menusIniciales;

    const datos = JSON.parse(guardados);
    if (!Array.isArray(datos)) {
      throw new Error("Formato de menús inválido.");
    }
    return datos;
  }

  const { inicializarBD, obtenerMenusBD } =
    await obtenerFuncionesBD();

  await inicializarBD();
  return await obtenerMenusBD();
}

function validarMenu(menu) {
  const nombre = String(menu.nombre || "").trim();
  const precio = Number(menu.precio);

  if (!nombre || !Number.isFinite(precio) || precio <= 0) {
    throw new Error("Producto con nombre o precio inválido.");
  }

  const variantes = Array.isArray(menu.variantes)
    ? menu.variantes
    : [];

  for (const variante of variantes) {
    if (
      !String(variante.nombre || "").trim() ||
      !Number.isFinite(Number(variante.precio)) ||
      Number(variante.precio) <= 0
    ) {
      throw new Error(`Variante inválida de ${nombre}.`);
    }
  }
}

export async function guardarMenus(
  nuevosMenus,
  menusAnteriores = []
) {
  if (!Array.isArray(nuevosMenus)) {
    throw new Error("El catálogo debe ser una lista.");
  }

  nuevosMenus.forEach(validarMenu);

  // =====================================
  // WEB
  // =====================================
  if (Platform.OS === "web") {
    const normalizados = nuevosMenus.map((menu) => {
      const variantes = Array.isArray(menu.variantes)
        ? menu.variantes
        : [];

      let mayor = Math.max(
        0,
        ...variantes.map((v) => Number(v.id) || 0)
      );

      return {
        ...menu,
        categoria: menu.categoria || "Comidas",
        variantes: variantes.map((v) => ({
          ...v,
          id: v.id == null ? ++mayor : v.id,
        })),
        cremas: Array.isArray(menu.cremas)
          ? menu.cremas
          : [],
      };
    });

    localStorage.setItem(
      CLAVE,
      JSON.stringify(normalizados)
    );

    return normalizados;
  }

  // =====================================
  // ANDROID: SQLITE
  // =====================================
  const {
    inicializarBD,
    obtenerBD,
    obtenerMenusBD,
  } = await obtenerFuncionesBD();

  await inicializarBD();
  const db = await obtenerBD();

  const idsAnteriores = new Set(
    menusAnteriores.map((m) => String(m.id))
  );

  const idsNuevos = new Set(
    nuevosMenus.map((m) => String(m.id))
  );

  await db.withExclusiveTransactionAsync(async (tx) => {
    // Eliminar productos retirados
    for (const anterior of menusAnteriores) {
      if (!idsNuevos.has(String(anterior.id))) {
        await tx.runAsync(
          "DELETE FROM menus WHERE id = ?",
          [anterior.id]
        );
      }
    }

    for (const menu of nuevosMenus) {
      const datos = [
        String(menu.nombre).trim(),
        menu.descripcion || "",
        Number(menu.precio),
        menu.imagen || "",
        menu.disponible === false ? 0 : 1,
        menu.categoria || "Comidas",
      ];

      let menuId;

      if (idsAnteriores.has(String(menu.id))) {
        await tx.runAsync(
          `UPDATE menus
           SET nombre = ?, descripcion = ?, precio = ?,
               imagen = ?, disponible = ?, categoria = ?
           WHERE id = ?`,
          [...datos, menu.id]
        );

        menuId = menu.id;
      } else {
        const resultado = await tx.runAsync(
          `INSERT INTO menus
           (nombre, descripcion, precio,
            imagen, disponible, categoria)
           VALUES (?, ?, ?, ?, ?, ?)`,
          datos
        );

        menuId = resultado.lastInsertRowId;
      }

      // =====================================
      // VARIANTES
      // =====================================
      const existentes = await tx.getAllAsync(
        "SELECT id FROM menu_variantes WHERE menu_id = ?",
        [menuId]
      );

      const idsExistentes = new Set(
        existentes.map((v) => String(v.id))
      );

      const recibidas = Array.isArray(menu.variantes)
        ? menu.variantes
        : [];

      const conservar = new Set(
        recibidas
          .filter(
            (v) =>
              v.id != null &&
              idsExistentes.has(String(v.id))
          )
          .map((v) => String(v.id))
      );

      for (const anterior of existentes) {
        if (!conservar.has(String(anterior.id))) {
          await tx.runAsync(
            `DELETE FROM menu_variantes
             WHERE id = ? AND menu_id = ?`,
            [anterior.id, menuId]
          );
        }
      }

      for (const variante of recibidas) {
        const valores = [
          String(variante.nombre).trim(),
          Number(variante.precio),
          variante.disponible === false ? 0 : 1,
        ];

        if (
          variante.id != null &&
          idsExistentes.has(String(variante.id))
        ) {
          await tx.runAsync(
            `UPDATE menu_variantes
             SET nombre = ?, precio = ?, disponible = ?
             WHERE id = ? AND menu_id = ?`,
            [...valores, variante.id, menuId]
          );
        } else {
          await tx.runAsync(
            `INSERT INTO menu_variantes
             (menu_id, nombre, precio, disponible)
             VALUES (?, ?, ?, ?)`,
            [menuId, ...valores]
          );
        }
      }

      // =====================================
      // CREMAS
      // =====================================
      const nombresCremas = [
        ...new Set(
          (
            Array.isArray(menu.cremas)
              ? menu.cremas
              : []
          )
            .map((c) =>
              typeof c === "string"
                ? c.trim()
                : String(c.nombre || "").trim()
            )
            .filter(Boolean)
        ),
      ];

      await tx.runAsync(
        "DELETE FROM menu_cremas WHERE menu_id = ?",
        [menuId]
      );

      for (const nombre of nombresCremas) {
        await tx.runAsync(
          `INSERT INTO menu_cremas
           (menu_id, nombre)
           VALUES (?, ?)`,
          [menuId, nombre]
        );
      }
    }
  });

  return await obtenerMenusBD();
}
