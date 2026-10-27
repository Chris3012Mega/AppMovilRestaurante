
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";

// PIN fijo del administrador
const PIN_ADMIN = "1234";

export default function PinScreen({ onAcceso, onCancelar }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const ingresar = () => {
    if (pin === PIN_ADMIN) {
      setPin("");
      setError("");
      onAcceso();
    } else {
      setPin("");
      setError("PIN incorrecto. Inténtalo nuevamente.");
    }
  };

  return (
    <View style={s.contenedor}>
      <View style={s.tarjeta}>
        <Text style={s.icono}></Text>

        <Text style={s.titulo}>
          Acceso administrador
        </Text>

        <Text style={s.descripcion}>
          Ingresa el PIN para continuar.
        </Text>

        <TextInput
          style={s.input}
          value={pin}
          onChangeText={(texto) => {
            setPin(texto.replace(/\D/g, "").slice(0, 4));
            setError("");
          }}
          secureTextEntry
          keyboardType="number-pad"
          maxLength={4}
          placeholder="••••"
        />

        {!!error && (
          <Text style={s.error}>{error}</Text>
        )}

        <TouchableOpacity
          style={s.botonEntrar}
          onPress={ingresar}
        >
          <Text style={s.textoEntrar}>
            Entrar al administrador
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={s.botonVolver}
          onPress={onCancelar}
        >
          <Text style={s.textoVolver}>
            ← Volver a pedidos
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  tarjeta: {
    backgroundColor: "#FFFFFF",
    width: "100%",
    maxWidth: 400,
    padding: 26,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
  },
  icono: {
    fontSize: 40,
    marginBottom: 14,
  },
  titulo: {
    fontSize: 23,
    fontWeight: "800",
    color: "#111111",
    textAlign: "center",
  },
  descripcion: {
    color: "#737373",
    fontSize: 14,
    marginTop: 10,
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 10,
    padding: 15,
    fontSize: 22,
    textAlign: "center",
    letterSpacing: 8,
    marginBottom: 15,
  },
  error: {
    color: "#B91C1C",
    marginBottom: 14,
    textAlign: "center",
  },
  botonEntrar: {
    backgroundColor: "#111111",
    width: "100%",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  textoEntrar: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  botonVolver: {
    padding: 16,
    marginTop: 8,
  },
  textoVolver: {
    color: "#737373",
    fontWeight: "600",
  },
});
