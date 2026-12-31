'use client';

/**
 * 30-Pin ESP32 DevKit V1 (ESP-WROOM-32) SVG Asset
 * Layout and pinout match the standard 30-pin ESP32 Dev Board reference:
 * 15 left pins (EN .. VIN) + 15 right pins (D23 .. 3V3).
 */

export const ESP32_BOARD_WIDTH = 136;
export const ESP32_BOARD_HEIGHT = 252;

const LEFT_PIN_DEFS = [
  { name: 'EN', label: 'EN', tags: [{ text: 'EN', bg: '#5eead4', fg: '#0f172a' }] },
  {
    name: 'VP',
    label: 'VP',
    gpio: 36,
    tags: [
      { text: 'GPIO36', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC1_0', bg: '#ea580c', fg: '#ffffff' },
      { text: 'SensVP', bg: '#9ca3af', fg: '#0f172a' },
    ],
  },
  {
    name: 'VN',
    label: 'VN',
    gpio: 39,
    tags: [
      { text: 'GPIO39', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC1_3', bg: '#ea580c', fg: '#ffffff' },
      { text: 'SensVN', bg: '#9ca3af', fg: '#0f172a' },
    ],
  },
  {
    name: 'D34',
    label: 'D34',
    gpio: 34,
    tags: [
      { text: 'GPIO34', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC1_6', bg: '#ea580c', fg: '#ffffff' },
    ],
  },
  {
    name: 'D35',
    label: 'D35',
    gpio: 35,
    tags: [
      { text: 'GPIO35', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC1_7', bg: '#ea580c', fg: '#ffffff' },
    ],
  },
  {
    name: 'D32',
    label: 'D32',
    gpio: 32,
    tags: [
      { text: 'GPIO32', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC1_4', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch9', bg: '#10b981', fg: '#ffffff' },
    ],
  },
  {
    name: 'D33',
    label: 'D33',
    gpio: 33,
    tags: [
      { text: 'GPIO33', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC1_5', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch8', bg: '#10b981', fg: '#ffffff' },
    ],
  },
  {
    name: 'D25',
    label: 'D25',
    gpio: 25,
    tags: [
      { text: 'GPIO25', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_8', bg: '#ea580c', fg: '#ffffff' },
      { text: 'DAC1', bg: '#eab308', fg: '#0f172a' },
    ],
  },
  {
    name: 'D26',
    label: 'D26',
    gpio: 26,
    tags: [
      { text: 'GPIO26', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_9', bg: '#ea580c', fg: '#ffffff' },
      { text: 'DAC2', bg: '#eab308', fg: '#0f172a' },
    ],
  },
  {
    name: 'D27',
    label: 'D27',
    gpio: 27,
    tags: [
      { text: 'GPIO27', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_7', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch7', bg: '#10b981', fg: '#ffffff' },
    ],
  },
  {
    name: 'D14',
    label: 'D14',
    gpio: 14,
    tags: [
      { text: 'GPIO14', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_6', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch6', bg: '#10b981', fg: '#ffffff' },
      { text: 'HSPI_CLK', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'D12',
    label: 'D12',
    gpio: 12,
    tags: [
      { text: 'GPIO12', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_5', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch5', bg: '#10b981', fg: '#ffffff' },
      { text: 'HSPI_MISO', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'D13',
    label: 'D13',
    gpio: 13,
    tags: [
      { text: 'GPIO13', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_4', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch4', bg: '#10b981', fg: '#ffffff' },
      { text: 'HSPI_MOSI', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'GND.2',
    label: 'GND',
    tags: [{ text: 'GND', bg: '#18181b', fg: '#ffffff' }],
  },
  {
    name: 'VIN',
    label: 'VIN',
    tags: [{ text: 'VIN', bg: '#dc2626', fg: '#ffffff' }],
  },
];

const RIGHT_PIN_DEFS = [
  {
    name: 'D23',
    label: 'D23',
    gpio: 23,
    tags: [
      { text: 'GPIO23', bg: '#9333ea', fg: '#ffffff' },
      { text: 'MOSI', bg: '#0284c7', fg: '#ffffff' },
      { text: 'VSPI_MOSI', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'D22',
    label: 'D22',
    gpio: 22,
    tags: [
      { text: 'GPIO22', bg: '#9333ea', fg: '#ffffff' },
      { text: 'SCL', bg: '#334155', fg: '#ffffff' },
    ],
  },
  {
    name: 'TX0',
    label: 'TX0',
    gpio: 1,
    tags: [
      { text: 'GPIO1', bg: '#9333ea', fg: '#ffffff' },
      { text: 'U0_TXD', bg: '#16a34a', fg: '#ffffff' },
    ],
  },
  {
    name: 'RX0',
    label: 'RX0',
    gpio: 3,
    tags: [
      { text: 'GPIO3', bg: '#9333ea', fg: '#ffffff' },
      { text: 'U0_RXD', bg: '#16a34a', fg: '#ffffff' },
    ],
  },
  {
    name: 'D21',
    label: 'D21',
    gpio: 21,
    tags: [
      { text: 'GPIO21', bg: '#9333ea', fg: '#ffffff' },
      { text: 'SDA', bg: '#334155', fg: '#ffffff' },
    ],
  },
  {
    name: 'D19',
    label: 'D19',
    gpio: 19,
    tags: [
      { text: 'GPIO19', bg: '#9333ea', fg: '#ffffff' },
      { text: 'MISO', bg: '#0284c7', fg: '#ffffff' },
      { text: 'VSPI_MISO', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'D18',
    label: 'D18',
    gpio: 18,
    tags: [
      { text: 'GPIO18', bg: '#9333ea', fg: '#ffffff' },
      { text: 'SCK', bg: '#0284c7', fg: '#ffffff' },
      { text: 'VSPI_CLK', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'D5',
    label: 'D5',
    gpio: 5,
    tags: [
      { text: 'GPIO5', bg: '#9333ea', fg: '#ffffff' },
      { text: 'VSPI_CS', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'TX2',
    label: 'TX2',
    gpio: 17,
    tags: [
      { text: 'GPIO17', bg: '#9333ea', fg: '#ffffff' },
      { text: 'U2_TXD', bg: '#16a34a', fg: '#ffffff' },
    ],
  },
  {
    name: 'RX2',
    label: 'RX2',
    gpio: 16,
    tags: [
      { text: 'GPIO16', bg: '#9333ea', fg: '#ffffff' },
      { text: 'U2_RXD', bg: '#16a34a', fg: '#ffffff' },
    ],
  },
  {
    name: 'D4',
    label: 'D4',
    gpio: 4,
    tags: [
      { text: 'GPIO4', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_0', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch0', bg: '#10b981', fg: '#ffffff' },
    ],
  },
  {
    name: 'D2',
    label: 'D2',
    gpio: 2,
    tags: [
      { text: 'GPIO2', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_2', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch2', bg: '#10b981', fg: '#ffffff' },
      { text: 'LED', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'D15',
    label: 'D15',
    gpio: 15,
    tags: [
      { text: 'GPIO15', bg: '#9333ea', fg: '#ffffff' },
      { text: 'ADC2_3', bg: '#ea580c', fg: '#ffffff' },
      { text: 'Touch3', bg: '#10b981', fg: '#ffffff' },
      { text: 'HSPI_CS', bg: '#0284c7', fg: '#ffffff' },
    ],
  },
  {
    name: 'GND.1',
    label: 'GND',
    tags: [{ text: 'GND', bg: '#18181b', fg: '#ffffff' }],
  },
  {
    name: '3V3',
    label: '3V3',
    tags: [{ text: '3.3V', bg: '#dc2626', fg: '#ffffff' }],
  },
];

const PIN_START_Y = 30;
const PIN_STEP_Y = 12.2;
const LEFT_PIN_X = 8;
const RIGHT_PIN_X = 128;

export const ESP32_30_PINS = [
  ...LEFT_PIN_DEFS.map((p, idx) => ({
    ...p,
    side: 'left',
    x: LEFT_PIN_X,
    y: Number((PIN_START_Y + idx * PIN_STEP_Y).toFixed(1)),
  })),
  ...RIGHT_PIN_DEFS.map((p, idx) => ({
    ...p,
    side: 'right',
    x: RIGHT_PIN_X,
    y: Number((PIN_START_Y + idx * PIN_STEP_Y).toFixed(1)),
  })),
];

export default function Esp32BoardAsset({
  ledPower = true,
  ledBuiltin = false,
  showPinout = false,
}) {
  return (
    <div className="relative" style={{ width: ESP32_BOARD_WIDTH, height: ESP32_BOARD_HEIGHT }}>
      <svg
        width={ESP32_BOARD_WIDTH}
        height={ESP32_BOARD_HEIGHT}
        viewBox={`0 0 ${ESP32_BOARD_WIDTH} ${ESP32_BOARD_HEIGHT}`}
        xmlns="http://www.w3.org/2000/svg"
        className="block select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
      >
        <defs>
          <linearGradient id="esp32ShieldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d4d4d8" />
            <stop offset="50%" stopColor="#a1a1aa" />
            <stop offset="100%" stopColor="#71717a" />
          </linearGradient>
          <linearGradient id="esp32UsbGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a1a1aa" />
            <stop offset="50%" stopColor="#e4e4e7" />
            <stop offset="100%" stopColor="#a1a1aa" />
          </linearGradient>
          <filter id="esp32LedGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Main Matte Black PCB */}
        <rect
          x="1"
          y="1"
          width={ESP32_BOARD_WIDTH - 2}
          height="242"
          rx="9"
          fill="#18181b"
          stroke="#3f3f46"
          strokeWidth="1.2"
        />

        {/* 4 Corner Mounting Holes */}
        {[
          [11, 10],
          [125, 10],
          [11, 232],
          [125, 232],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="5.5" fill="#d4af37" opacity="0.85" />
            <circle cx={cx} cy={cy} r="3.6" fill="#090d14" />
          </g>
        ))}

        {/* ESP-WROOM-32 Antenna Cutout & Trace */}
        <rect x="33" y="3" width="70" height="26" rx="2" fill="#141417" />
        <path
          d="M 40 26 V 8 H 50 V 20 H 61 V 8 H 72 V 20 H 83 V 8 H 96 V 26"
          fill="none"
          stroke="#a16207"
          strokeWidth="2.2"
          strokeLinecap="square"
        />

        {/* ESP-WROOM-32 Metallic RF Shield */}
        <rect
          x="29"
          y="29"
          width="78"
          height="86"
          rx="3"
          fill="url(#esp32ShieldGrad)"
          stroke="#52525b"
          strokeWidth="1"
        />
        <rect
          x="32"
          y="32"
          width="72"
          height="80"
          rx="2"
          fill="none"
          stroke="#e4e4e7"
          strokeOpacity="0.4"
          strokeWidth="0.8"
        />

        {/* Wi-Fi + ESP-WROOM-32 Markings */}
        <g fill="#27272a" fontFamily="sans-serif">
          <rect x="37" y="42" width="17" height="10" rx="4" fill="#3f3f46" />
          <text x="45.5" y="49.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="#f4f4f5">
            WiFi
          </text>
          <text x="57" y="49.5" fontSize="6.4" fontWeight="700">
            ESP-WROOM-32
          </text>
          <text x="68" y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#3f3f46">
            CE
          </text>
          <text x="68" y="88" textAnchor="middle" fontSize="4.6" fill="#3f3f46">
            FCC ID: 2AC7Z-ESPWROOM32
          </text>
        </g>

        {/* SMD Resistors / Capacitors Row */}
        {[40, 48, 56, 64, 72, 80, 88].map((x) => (
          <g key={x}>
            <rect x={x} y="123" width="5" height="9" rx="0.8" fill="#52525b" />
            <rect x={x} y="125.2" width="5" height="4.6" fill="#18181b" />
          </g>
        ))}

        {/* AMS1117 Voltage Regulator (Left Middle) */}
        <g>
          <rect x="32" y="156" width="10" height="14" fill="#d4d4d8" />
          <rect x="40" y="152" width="16" height="22" rx="1.5" fill="#27272a" stroke="#52525b" strokeWidth="0.8" />
          <rect x="56" y="154" width="5" height="3.5" fill="#d4d4d8" />
          <rect x="56" y="161.2" width="5" height="3.5" fill="#d4d4d8" />
          <rect x="56" y="168.5" width="5" height="3.5" fill="#d4d4d8" />
        </g>

        {/* CP2102 USB-to-UART Chip (Right Lower) */}
        <g>
          <rect x="74" y="156" width="22" height="22" rx="1.5" fill="#27272a" stroke="#52525b" strokeWidth="0.8" />
          <text x="85" y="165" textAnchor="middle" fontSize="4.3" fontFamily="monospace" fill="#a1a1aa">
            SILABS
          </text>
          <text x="85" y="171" textAnchor="middle" fontSize="4" fontFamily="monospace" fill="#a1a1aa">
            CP2102
          </text>
          {[77, 81, 85, 89, 93].map((px) => (
            <g key={px}>
              <rect x={px} y="153.5" width="2" height="2.5" fill="#d4d4d8" />
              <rect x={px} y="178" width="2" height="2.5" fill="#d4d4d8" />
            </g>
          ))}
        </g>

        {/* Power LED (Red) & D2 Built-in LED (Blue) */}
        <g>
          <rect x="34" y="192" width="6" height="10" rx="1" fill="#3f3f46" />
          <rect x="35" y="194" width="4" height="6" rx="0.6" fill={ledPower ? '#ef4444' : '#7f1d1d'} />
          {ledPower && (
            <circle cx="37" cy="197" r="4.5" fill="#ef4444" opacity="0.7" filter="url(#esp32LedGlow)" />
          )}
          <text x="37" y="209" textAnchor="middle" fontSize="4.5" fontFamily="sans-serif" fill="#a1a1aa">
            PWR
          </text>

          <rect x="96" y="192" width="6" height="10" rx="1" fill="#3f3f46" />
          <rect x="97" y="194" width="4" height="6" rx="0.6" fill={ledBuiltin ? '#38bdf8' : '#1e3a8a'} />
          {ledBuiltin && (
            <circle cx="99" cy="197" r="5" fill="#38bdf8" opacity="0.85" filter="url(#esp32LedGlow)" />
          )}
          <text x="99" y="209" textAnchor="middle" fontSize="4.5" fontFamily="sans-serif" fill="#a1a1aa">
            D2
          </text>
        </g>

        {/* EN Button (Bottom Left) */}
        <g>
          <rect x="27" y="218" width="15" height="14" rx="1.5" fill="#d4d4d8" stroke="#71717a" strokeWidth="0.8" />
          <circle cx="34.5" cy="225" r="4.2" fill="#27272a" />
          <text x="34.5" y="215" textAnchor="middle" fontSize="5.5" fontWeight="700" fontFamily="sans-serif" fill="#e4e4e7">
            EN
          </text>
        </g>

        {/* BOOT Button (Bottom Right) */}
        <g>
          <rect x="94" y="218" width="15" height="14" rx="1.5" fill="#d4d4d8" stroke="#71717a" strokeWidth="0.8" />
          <circle cx="101.5" cy="225" r="4.2" fill="#27272a" />
          <text x="101.5" y="215" textAnchor="middle" fontSize="5.5" fontWeight="700" fontFamily="sans-serif" fill="#e4e4e7">
            BOOT
          </text>
        </g>

        {/* Micro-USB Connector (Bottom Center) */}
        <g>
          <rect
            x="51"
            y="222"
            width="34"
            height="27"
            rx="3"
            fill="url(#esp32UsbGrad)"
            stroke="#52525b"
            strokeWidth="1"
          />
          <rect x="55" y="227" width="26" height="17" rx="1.5" fill="#a1a1aa" />
          <rect x="61" y="232" width="14" height="6" rx="1" fill="#52525b" />
        </g>

        {/* 30 Header Pins + Silkscreen Labels */}
        {ESP32_30_PINS.map((pin) => {
          const isLeft = pin.side === 'left';
          const textX = isLeft ? pin.x + 8 : pin.x - 8;
          return (
            <g key={pin.name}>
              {/* Metallic Header Pad */}
              <circle
                cx={pin.x}
                cy={pin.y}
                r="4.3"
                fill="#d4d4d8"
                stroke="#71717a"
                strokeWidth="0.9"
              />
              <circle cx={pin.x} cy={pin.y} r="1.9" fill="#090d14" />

              {/* Silkscreen Pin Label */}
              <text
                x={textX}
                y={pin.y + 2.4}
                textAnchor={isLeft ? 'start' : 'end'}
                fontSize="6.5"
                fontWeight="700"
                fontFamily="monospace"
                fill="#f4f4f5"
              >
                {pin.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Optional Reference Pinout Tags Overlay */}
      {showPinout &&
        ESP32_30_PINS.map((pin) => {
          const isLeft = pin.side === 'left';
          return (
            <div
              key={`tag-${pin.name}`}
              style={{
                top: pin.y - 8,
                ...(isLeft ? { right: ESP32_BOARD_WIDTH + 6 } : { left: ESP32_BOARD_WIDTH + 6 }),
              }}
              className={`pointer-events-none absolute z-30 flex items-center gap-0.5 whitespace-nowrap ${
                isLeft ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <span className="h-[1px] w-2 bg-zinc-500" />
              {pin.tags.map((tag) => (
                <span
                  key={tag.text}
                  style={{ backgroundColor: tag.bg, color: tag.fg }}
                  className="rounded-[3px] px-1 py-[1px] font-mono text-[8.5px] font-bold leading-none shadow-sm"
                >
                  {tag.text}
                </span>
              ))}
            </div>
          );
        })}
    </div>
  );
}
