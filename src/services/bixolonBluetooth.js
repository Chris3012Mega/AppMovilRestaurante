
import { PermissionsAndroid, Platform } from "react-native";

export async function solicitarPermisoBluetooth() {
  if (Platform.OS !== "android") {
    return false;
  }

  if (Number(Platform.Version) < 31) {
    return true;
  }

  const permiso = PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT;

  const concedido = await PermissionsAndroid.request(permiso, {
    title: "Permiso de Bluetooth",
    message:
      "RestauranteApp necesita conectarse a la impresora BIXOLON para imprimir tickets.",
    buttonPositive: "Permitir",
    buttonNegative: "Cancelar",
  });

  return concedido === PermissionsAndroid.RESULTS.GRANTED;
}

export async function obtenerDispositivosBluetooth() {
  const permitido = await solicitarPermisoBluetooth();

  if (!permitido) {
    throw new Error("No se concedió el permiso de Bluetooth.");
  }

  const BixolonPrinter = require(
    "../../modules/bixolon-printer/src/BixolonPrinterModule"
  ).default;

  return await BixolonPrinter.getPairedDevices();
}

export async function imprimirPruebaBluetooth(direccion) {
  const permitido = await solicitarPermisoBluetooth();

  if (!permitido) {
    throw new Error("No se concedió el permiso de Bluetooth.");
  }

  const BixolonPrinter = require(
    "../../modules/bixolon-printer/src/BixolonPrinterModule"
  ).default;

  return await BixolonPrinter.printTest(direccion);
}
