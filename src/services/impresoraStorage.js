
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const CLAVE_IMPRESORA = "bixolon_impresora_mac";

// =====================================
// GUARDAR IMPRESORA BLUETOOTH
// =====================================

export async function guardarImpresora(direccion) {
  if (Platform.OS !== "android") {
    return false;
  }

  const mac = String(direccion || "")
    .trim()
    .toUpperCase();

  const formatoValido =
    /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(mac);

  if (!formatoValido) {
    throw new Error(
      "La dirección Bluetooth no es válida."
    );
  }

  await SecureStore.setItemAsync(
    CLAVE_IMPRESORA,
    mac
  );

  return true;
}

// =====================================
// OBTENER IMPRESORA GUARDADA
// =====================================

export async function obtenerImpresoraGuardada() {
  if (Platform.OS !== "android") {
    return null;
  }

  return await SecureStore.getItemAsync(
    CLAVE_IMPRESORA
  );
}

// =====================================
// OLVIDAR IMPRESORA
// =====================================

export async function olvidarImpresora() {
  if (Platform.OS !== "android") {
    return false;
  }

  await SecureStore.deleteItemAsync(
    CLAVE_IMPRESORA
  );

  return true;
}
