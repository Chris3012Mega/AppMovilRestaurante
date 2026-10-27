import { registerWebModule, NativeModule } from 'expo';

// BixolonPrinterModule is not available on the web platform.
class BixolonPrinterModule extends NativeModule<{}> {}

export default registerWebModule(BixolonPrinterModule, 'BixolonPrinterModule');
