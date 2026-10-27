
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
} from "react-native";

import styles from "../AppStyles";

const soles = (valor) =>
  `S/ ${Number(valor || 0).toFixed(2)}`;

export default function CarritoScreen({
  items = [],
  onModificarItem,
  deshabilitado = false,
}) {
  return (
    <View>
      <Text style={styles.tituloCarrito}>
        Mi pedido
      </Text>

      {items.length === 0 ? (
        <View style={styles.carritoVacio}>
          <Text style={styles.mensajeVacio}>
            Aún no hay productos seleccionados.
          </Text>
        </View>
      ) : (
        items.map((item) => (
          <View
            key={item.clave}
            style={styles.itemCarrito}
          >
            <Text style={styles.nombre}>
              {item.nombre}
              {item.varianteNombre
                ? ` - ${item.varianteNombre}`
                : ""}
            </Text>

            <Text style={styles.descripcion}>
              {soles(item.precioUnitario)} por unidad
            </Text>

            {Array.isArray(item.cremas) &&
              item.cremas.length > 0 && (
                <Text style={styles.descripcion}>
                  Cremas: {item.cremas.join(", ")}
                </Text>
              )}

            <View style={styles.filaItemCarrito}>
              <View style={styles.controlesCarrito}>
                <TouchableOpacity
                  style={styles.botonCantidadCarrito}
                  disabled={deshabilitado}
                  onPress={() =>
                    onModificarItem(item.clave, -1)
                  }
                  accessibilityLabel={`Quitar un ${item.nombre}`}
                >
                  <Text style={styles.textoControl}>
                    −
                  </Text>
                </TouchableOpacity>

                <Text style={styles.numeroCarrito}>
                  {item.cantidad}
                </Text>

                <TouchableOpacity
                  style={styles.botonCantidadCarrito}
                  disabled={deshabilitado}
                  onPress={() =>
                    onModificarItem(item.clave, 1)
                  }
                  accessibilityLabel={`Agregar un ${item.nombre}`}
                >
                  <Text style={styles.textoControl}>
                    +
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.subtotalCarrito}>
                {soles(item.subtotal)}
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}
