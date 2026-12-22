import {
  Smartphone, Laptop, Tablet, Tv, Monitor, Camera, Headphones, Headset, Watch,
  Cpu, HardDrive, MemoryStick, Zap, Gamepad2, Armchair, Refrigerator, WashingMachine, AirVent, Microwave, Fan, GlassWater, Sun,
  BatteryCharging, PlugZap, Plug, Car, Bike, CircleDot, Utensils, Hotel, BedDouble, Newspaper, Box, Joystick, PcCase, CircuitBoard,
  Battery, MonitorSmartphone, Scale, Youtube, Facebook, Sparkles, Fuel, Server, type LucideIcon,
} from 'lucide-react'

/** Icon for a category/menu link, picked from the last part of its URL. */
export const ICONS: Record<string, LucideIcon> = {
  'mobile-phones': Smartphone, laptops: Laptop, tablets: Tablet, tvs: Tv, monitors: Monitor, cameras: Camera,
  headphones: Headphones, earbuds: Headset, smartwatches: Watch,
  gpu: MonitorSmartphone, cpu: Cpu, motherboard: CircuitBoard, ram: MemoryStick, ssd: HardDrive, hdd: Server, psu: PlugZap, 'pc-cases': PcCase,
  'gaming-pc': Gamepad2, 'gaming-laptop': Laptop, 'gaming-monitor': Monitor, console: Joystick, controller: Gamepad2, 'gaming-chair': Armchair,
  refrigerator: Refrigerator, 'washing-machine': WashingMachine, 'air-conditioner': AirVent, microwave: Microwave, 'air-cooler': Fan, 'water-dispenser': GlassWater,
  'solar-panel': Sun, inverter: Zap, generator: Fuel, ups: Plug, battery: BatteryCharging,
  cars: Car, bikes: Bike, motorcycles: Bike, tyres: CircleDot, 'car-batteries': Battery,
  restaurants: Utensils, hotels: Hotel, hostels: BedDouble, blog: Newspaper,
}
export const iconFor = (href: string): LucideIcon => ICONS[href.split('/').filter(Boolean).pop() || ''] || Box

