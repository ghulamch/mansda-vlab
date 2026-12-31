'use client';

/**
 * Custom SVG hardware elements for parts from the lab kit
 * that are not shipped in @wokwi/elements.
 * Each asset exports its SVG component and deterministic pin coordinates.
 */

export const CUSTOM_PART_PINS = {
  'custom-mfrc522': [
    { name: 'SDA', x: 16, y: 128 },
    { name: 'SCK', x: 28, y: 128 },
    { name: 'MOSI', x: 40, y: 128 },
    { name: 'MISO', x: 52, y: 128 },
    { name: 'IRQ', x: 64, y: 128 },
    { name: 'GND', x: 76, y: 128 },
    { name: 'RST', x: 88, y: 128 },
    { name: '3.3V', x: 100, y: 128 },
  ],
  'custom-l298n': [
    { name: 'OUT1', x: 8, y: 34 },
    { name: 'OUT2', x: 8, y: 54 },
    { name: 'OUT3', x: 122, y: 34 },
    { name: 'OUT4', x: 122, y: 54 },
    { name: '12V', x: 18, y: 118 },
    { name: 'GND', x: 30, y: 118 },
    { name: '5V', x: 42, y: 118 },
    { name: 'ENA', x: 58, y: 118 },
    { name: 'IN1', x: 70, y: 118 },
    { name: 'IN2', x: 82, y: 118 },
    { name: 'IN3', x: 94, y: 118 },
    { name: 'IN4', x: 106, y: 118 },
    { name: 'ENB', x: 118, y: 118 },
  ],
  'custom-raindrops': [
    { name: 'VCC', x: 16, y: 108 },
    { name: 'GND', x: 34, y: 108 },
    { name: 'DO', x: 52, y: 108 },
    { name: 'AO', x: 70, y: 108 },
  ],
  'custom-soil-moisture': [
    { name: 'VCC', x: 16, y: 116 },
    { name: 'GND', x: 32, y: 116 },
    { name: 'DO', x: 48, y: 116 },
    { name: 'AO', x: 64, y: 116 },
  ],
  'custom-line-tracking': [
    { name: 'VCC', x: 16, y: 84 },
    { name: 'GND', x: 34, y: 84 },
    { name: 'OUT', x: 52, y: 84 },
  ],
  'custom-tp4056': [
    { name: 'IN+', x: 8, y: 18 },
    { name: 'IN-', x: 8, y: 46 },
    { name: 'B+', x: 102, y: 16 },
    { name: 'B-', x: 102, y: 48 },
    { name: 'OUT+', x: 102, y: 28 },
    { name: 'OUT-', x: 102, y: 38 },
  ],
  'custom-mt3608': [
    { name: 'IN+', x: 8, y: 18 },
    { name: 'IN-', x: 8, y: 46 },
    { name: 'OUT+', x: 102, y: 18 },
    { name: 'OUT-', x: 102, y: 46 },
  ],
  'custom-breadboard-400': (() => {
    const pins = [];
    // 15 column access points on top & bottom rails + 15 column points on E & F rows
    for (let i = 0; i < 15; i += 1) {
      const col = i * 2 + 1;
      const x = 22 + i * 16;
      pins.push({ name: `TP.${col}`, x, y: 14 });
      pins.push({ name: `TN.${col}`, x, y: 24 });
      pins.push({ name: `E${col}`, x, y: 66 });
      pins.push({ name: `F${col}`, x, y: 82 });
      pins.push({ name: `BP.${col}`, x, y: 124 });
      pins.push({ name: `BN.${col}`, x, y: 134 });
    }
    return pins;
  })(),
};

function PinPads({ pins }) {
  return pins.map((p) => (
    <g key={p.name}>
      <circle cx={p.x} cy={p.y} r="3.6" fill="#d4d4d8" stroke="#52525b" strokeWidth="0.8" />
      <circle cx={p.x} cy={p.y} r="1.5" fill="#090d14" />
    </g>
  ));
}

export function Breadboard400Asset() {
  const pins = CUSTOM_PART_PINS['custom-breadboard-400'];
  return (
    <svg width="276" height="148" viewBox="0 0 276 148" xmlns="http://www.w3.org/2000/svg" className="block select-none">
      <rect x="1" y="1" width="274" height="146" rx="6" fill="#f4f4f5" stroke="#a1a1aa" strokeWidth="1.5" />
      {/* Top Power Rails */}
      <line x1="14" y1="9" x2="262" y2="9" stroke="#dc2626" strokeWidth="1.5" />
      <line x1="14" y1="29" x2="262" y2="29" stroke="#2563eb" strokeWidth="1.5" />
      <text x="8" y="16" fontSize="8" fontWeight="700" fill="#dc2626">+</text>
      <text x="8" y="27" fontSize="8" fontWeight="700" fill="#2563eb">-</text>

      {/* Center Ravine */}
      <rect x="10" y="71" width="256" height="6" rx="2" fill="#d4d4d8" />

      {/* Tie-point Grid Matrix */}
      {Array.from({ length: 30 }).map((_, col) => {
        const x = 18 + col * 8;
        return (
          <g key={col}>
            {[38, 45, 52, 59, 66, 82, 89, 96, 103, 110].map((y) => (
              <rect key={y} x={x - 1.5} y={y - 1.5} width="3" height="3" rx="0.5" fill="#52525b" />
            ))}
          </g>
        );
      })}

      {/* Bottom Power Rails */}
      <line x1="14" y1="119" x2="262" y2="119" stroke="#dc2626" strokeWidth="1.5" />
      <line x1="14" y1="139" x2="262" y2="139" stroke="#2563eb" strokeWidth="1.5" />
      <text x="8" y="126" fontSize="8" fontWeight="700" fill="#dc2626">+</text>
      <text x="8" y="137" fontSize="8" fontWeight="700" fill="#2563eb">-</text>

      <PinPads pins={pins} />
    </svg>
  );
}

export function Mfrc522Asset({ cardPresent = true }) {
  const pins = CUSTOM_PART_PINS['custom-mfrc522'];
  return (
    <svg width="116" height="140" viewBox="0 0 116 140" xmlns="http://www.w3.org/2000/svg" className="block select-none">
      <rect x="1" y="1" width="114" height="136" rx="6" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.5" />
      {/* Spiral RFID Antenna Coil */}
      <rect x="14" y="12" width="88" height="62" rx="4" fill="none" stroke="#bfdbfe" strokeWidth="1.8" />
      <rect x="20" y="18" width="76" height="50" rx="3" fill="none" stroke="#93c5fd" strokeWidth="1.5" />
      <rect x="26" y="24" width="64" height="38" rx="2" fill="none" stroke="#60a5fa" strokeWidth="1.2" />
      {/* MFRC522 Chip */}
      <rect x="44" y="84" width="28" height="24" rx="2" fill="#18181b" stroke="#52525b" />
      <text x="58" y="98" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#e4e4e7">RC522</text>
      {/* Status LED */}
      <circle cx="96" cy="92" r="3.5" fill={cardPresent ? '#22c55e' : '#ef4444'} />
      <text x="58" y="46" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">RFID</text>
      <text x="58" y="57" textAnchor="middle" fontSize="6" fill="#dbeafe">13.56 MHz</text>

      {pins.map((p) => (
        <text key={`lbl-${p.name}`} x={p.x} y="119" textAnchor="middle" fontSize="5" fontFamily="monospace" fill="#ffffff">
          {p.name}
        </text>
      ))}
      <PinPads pins={pins} />
    </svg>
  );
}

export function L298nAsset({ active = false }) {
  const pins = CUSTOM_PART_PINS['custom-l298n'];
  return (
    <svg width="130" height="128" viewBox="0 0 130 128" xmlns="http://www.w3.org/2000/svg" className="block select-none">
      <rect x="1" y="1" width="128" height="124" rx="6" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5" />
      {/* Heatsink */}
      <rect x="34" y="10" width="62" height="44" rx="2" fill="#27272a" stroke="#52525b" />
      {[42, 52, 62, 72, 82].map((x) => (
        <line key={x} x1={x} y1="10" x2={x} y2="54" stroke="#3f3f46" strokeWidth="2" />
      ))}
      {/* Terminal Blocks */}
      <rect x="3" y="26" width="12" height="36" rx="2" fill="#1d4ed8" />
      <rect x="115" y="26" width="12" height="36" rx="2" fill="#1d4ed8" />
      <rect x="12" y="108" width="36" height="14" rx="2" fill="#1d4ed8" />
      <text x="65" y="74" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">L298N</text>
      <circle cx="65" cy="88" r="4" fill={active ? '#22c55e' : '#ef4444'} />
      {pins.map((p) => (
        <text
          key={`lbl-${p.name}`}
          x={p.x}
          y={p.y > 100 ? p.y - 8 : p.y + 3}
          textAnchor={p.x < 15 ? 'start' : p.x > 115 ? 'end' : 'middle'}
          fontSize="5"
          fontFamily="monospace"
          fill="#fef2f2"
        >
          {p.x < 15 || p.x > 115 ? '' : p.name}
        </text>
      ))}
      <PinPads pins={pins} />
    </svg>
  );
}

export function RaindropsAsset({ wet = 0 }) {
  const pins = CUSTOM_PART_PINS['custom-raindrops'];
  return (
    <svg width="86" height="118" viewBox="0 0 86 118" xmlns="http://www.w3.org/2000/svg" className="block select-none">
      <rect x="1" y="1" width="84" height="114" rx="5" fill="#18181b" stroke="#52525b" strokeWidth="1.2" />
      {/* Nickel Sensing Tracks */}
      {[12, 20, 28, 36, 44, 52, 60, 68].map((x) => (
        <line key={x} x1={x} y1="10" x2={x} y2="62" stroke="#d4af37" strokeWidth="2.5" />
      ))}
      {wet > 20 && (
        <circle cx="43" cy="36" r={Math.min(18, 4 + wet / 6)} fill="#38bdf8" opacity="0.45" />
      )}
      <rect x="18" y="72" width="50" height="22" rx="2" fill="#1d4ed8" />
      <text x="43" y="86" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">RAIN</text>
      {pins.map((p) => (
        <text key={`lbl-${p.name}`} x={p.x} y="101" textAnchor="middle" fontSize="5.5" fontFamily="monospace" fill="#e4e4e7">
          {p.name}
        </text>
      ))}
      <PinPads pins={pins} />
    </svg>
  );
}

export function SoilMoistureAsset({ moisture = 40 }) {
  const pins = CUSTOM_PART_PINS['custom-soil-moisture'];
  return (
    <svg width="80" height="126" viewBox="0 0 80 126" xmlns="http://www.w3.org/2000/svg" className="block select-none">
      {/* Two sensing prongs */}
      <path d="M 18 10 H 32 V 76 H 18 Z M 48 10 H 62 V 76 H 48 Z" fill="#18181b" stroke="#d4af37" strokeWidth="1.5" />
      <rect x="10" y="74" width="60" height="48" rx="4" fill="#1d4ed8" stroke="#1e3a8a" />
      <text x="40" y="92" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">SOIL</text>
      <text x="40" y="101" textAnchor="middle" fontSize="6" fill="#bfdbfe">{moisture}%</text>
      {pins.map((p) => (
        <text key={`lbl-${p.name}`} x={p.x} y="110" textAnchor="middle" fontSize="5" fontFamily="monospace" fill="#ffffff">
          {p.name}
        </text>
      ))}
      <PinPads pins={pins} />
    </svg>
  );
}

export function LineTrackingAsset({ detected = false }) {
  const pins = CUSTOM_PART_PINS['custom-line-tracking'];
  return (
    <svg width="68" height="94" viewBox="0 0 68 94" xmlns="http://www.w3.org/2000/svg" className="block select-none">
      <rect x="1" y="1" width="66" height="90" rx="5" fill="#1e3a8a" stroke="#172554" strokeWidth="1.2" />
      {/* IR Emitter & Receiver */}
      <circle cx="24" cy="18" r="7" fill="#09090b" stroke="#52525b" />
      <circle cx="44" cy="18" r="7" fill="#e4e4e7" stroke="#52525b" />
      {/* Trimpot */}
      <rect x="24" y="36" width="20" height="20" rx="2" fill="#2563eb" />
      <circle cx="34" cy="46" r="5" fill="#d4d4d8" />
      <circle cx="54" cy="64" r="3.5" fill={detected ? '#22c55e' : '#ef4444'} />
      <text x="26" y="67" textAnchor="middle" fontSize="6" fontWeight="700" fill="#ffffff">IR/LINE</text>
      {pins.map((p) => (
        <text key={`lbl-${p.name}`} x={p.x} y="77" textAnchor="middle" fontSize="5.5" fontFamily="monospace" fill="#ffffff">
          {p.name}
        </text>
      ))}
      <PinPads pins={pins} />
    </svg>
  );
}

export function PowerModuleAsset({ variant = 'tp4056' }) {
  const isCharger = variant === 'tp4056';
  const pins = CUSTOM_PART_PINS[isCharger ? 'custom-tp4056' : 'custom-mt3608'];
  return (
    <svg width="110" height="64" viewBox="0 0 110 64" xmlns="http://www.w3.org/2000/svg" className="block select-none">
      <rect x="1" y="1" width="108" height="62" rx="4" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.2" />
      {isCharger ? (
        <>
          <rect x="4" y="21" width="12" height="22" rx="2" fill="#d4d4d8" />
          <rect x="42" y="20" width="18" height="20" rx="1" fill="#18181b" />
          <text x="55" y="14" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">TP4056</text>
          <circle cx="72" cy="30" r="3" fill="#ef4444" />
        </>
      ) : (
        <>
          <rect x="34" y="18" width="22" height="24" rx="2" fill="#2563eb" stroke="#93c5fd" />
          <circle cx="45" cy="30" r="4" fill="#d4af37" />
          <rect x="64" y="20" width="16" height="18" rx="2" fill="#27272a" />
          <text x="55" y="13" textAnchor="middle" fontSize="7" fontWeight="700" fill="#ffffff">MT3608</text>
        </>
      )}
      <PinPads pins={pins} />
    </svg>
  );
}

export function renderCustomHardwareAsset(type, compProps = {}) {
  switch (type) {
    case 'custom-breadboard-400':
      return <Breadboard400Asset />;
    case 'custom-mfrc522':
      return <Mfrc522Asset cardPresent={compProps.cardPresent !== false} />;
    case 'custom-l298n':
      return <L298nAsset active={Boolean(compProps.active)} />;
    case 'custom-raindrops':
      return <RaindropsAsset wet={compProps.wet ?? 0} />;
    case 'custom-soil-moisture':
      return <SoilMoistureAsset moisture={compProps.moisture ?? 40} />;
    case 'custom-line-tracking':
      return <LineTrackingAsset detected={Boolean(compProps.detected)} />;
    case 'custom-tp4056':
      return <PowerModuleAsset variant="tp4056" />;
    case 'custom-mt3608':
      return <PowerModuleAsset variant="mt3608" />;
    default:
      return null;
  }
}
