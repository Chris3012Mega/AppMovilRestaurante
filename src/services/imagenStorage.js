
import { Platform } from "react-native";

// Guardar una fotografía en el dispositivo
export async function guardarImagenLocal(uri) {
  if (!uri) {
    throw new Error("La imagen no tiene una ruta válida.");
  }

  // La versión web sigue usando Base64.
  if (Platform.OS === "web") {
    return uri;
  }

  // Cargar expo-file-system solo en Android/iOS.
  const { File, Directory, Paths } =
    await import("expo-file-system");

  // Carpeta privada de fotografías del restaurante
  const carpeta = new Directory(
    Paths.document,
    "fotos_restaurante"
  );

  carpeta.create({ idempotent: true });

  // Crear nombre único para evitar sobrescrituras
  const nombreArchivo =
    `plato_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 10)}.jpg`;

  const origen = new File(uri);
  const destino = new File(carpeta, nombreArchivo);

  // Copiar la fotografía a almacenamiento permanente
  origen.copy(destino);

  return destino.uri;
}
