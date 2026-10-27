
package expo.modules.bixolonprinter

import android.Manifest
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.UUID

class BixolonPrinterModule : Module() {

  override fun definition() = ModuleDefinition {
    Name("BixolonPrinter")

    AsyncFunction("getPairedDevices") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("No se encontro el contexto Android")

      checkBluetoothPermission(context)

      val manager = context.getSystemService(
        Context.BLUETOOTH_SERVICE
      ) as BluetoothManager

      val adapter = manager.adapter
        ?: throw IllegalStateException("Bluetooth no disponible")

      if (!adapter.isEnabled) {
        throw IllegalStateException("Activa el Bluetooth de la tablet")
      }

      adapter.bondedDevices.map { device ->
        mapOf(
          "name" to (device.name ?: "Sin nombre"),
          "address" to device.address
        )
      }
    }

    // Conservamos la prueba que ya funciono.
    AsyncFunction("printTest") { address: String ->
      sendText(
        address,
        "D'BOLIVAR GOURMET\n" +
        "PRUEBA DE IMPRESION\n\n\n"
      )

      "Datos de prueba enviados"
    }

    // Nueva funcion: imprime un ticket recibido desde JS.
    AsyncFunction("printTicket") { address: String, ticket: String ->
      if (ticket.isBlank()) {
        throw IllegalArgumentException("El ticket esta vacio")
      }

      sendText(address, ticket + "\n\n\n")

      "Datos del ticket enviados"
    }
  }

  private fun sendText(address: String, text: String) {
    val context = appContext.reactContext
      ?: throw IllegalStateException("No se encontro el contexto Android")

    checkBluetoothPermission(context)

    val manager = context.getSystemService(
      Context.BLUETOOTH_SERVICE
    ) as BluetoothManager

    val adapter = manager.adapter
      ?: throw IllegalStateException("Bluetooth no disponible")

    if (!adapter.isEnabled) {
      throw IllegalStateException("Activa el Bluetooth de la tablet")
    }

    val device = adapter.getRemoteDevice(address)

    if (device.bondState != BluetoothDevice.BOND_BONDED) {
      throw IllegalStateException(
        "La impresora no esta emparejada con Android"
      )
    }

    val uuid = UUID.fromString(
      "00001101-0000-1000-8000-00805F9B34FB"
    )

    val socket = device.createRfcommSocketToServiceRecord(uuid)

    try {
      socket.connect()

      socket.outputStream.write(
        text.toByteArray(Charsets.US_ASCII)
      )

      socket.outputStream.flush()
    } finally {
      try {
        socket.close()
      } catch (_: Exception) {
        // No ocultar el error original.
      }
    }
  }

  private fun checkBluetoothPermission(context: Context) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      if (
        context.checkSelfPermission(
          Manifest.permission.BLUETOOTH_CONNECT
        ) != PackageManager.PERMISSION_GRANTED
      ) {
        throw SecurityException(
          "Falta el permiso BLUETOOTH_CONNECT"
        )
      }
    } else {
      if (
        context.checkSelfPermission(
          Manifest.permission.BLUETOOTH
        ) != PackageManager.PERMISSION_GRANTED
      ) {
        throw SecurityException(
          "Falta el permiso BLUETOOTH"
        )
      }
    }
  }
}
