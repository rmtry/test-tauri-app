/** Mirrors `HidDevice` in src-tauri/src/modules/hid/mod.rs. */
export interface HidDevice {
  path: string;
  vendorId: number;
  productId: number;
  serialNumber: string | null;
  manufacturer: string | null;
  product: string | null;
  releaseNumber: number;
  interfaceNumber: number;
  usagePage: number;
  usage: number;
  busType: "usb" | "bluetooth" | "i2c" | "spi" | "unknown";
}
