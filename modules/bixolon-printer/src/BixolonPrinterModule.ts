
import { NativeModule, requireNativeModule } from "expo";

export type BluetoothDevice = {
  name: string;
  address: string;
};

declare class BixolonPrinterModule extends NativeModule<{}> {
  getPairedDevices(): Promise<BluetoothDevice[]>;

  printTest(address: string): Promise<string>;

  printTicket(
    address: string,
    ticket: string
  ): Promise<string>;
}

export default requireNativeModule<BixolonPrinterModule>(
  "BixolonPrinter"
);
