'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Cable,
  Check,
  Eye,
  Grid,
  Loader2,
  Maximize2,
  MoreVertical,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Square,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Esp32BoardAsset, { ESP32_30_PINS } from './Esp32BoardAsset';
import {
  CUSTOM_PART_PINS,
  renderCustomHardwareAsset,
} from './CustomHardwareAssets';

export const COMPONENT_CATALOG = [
  {
    type: 'esp32-devkit-30pin',
    group: 'Boards',
    label: 'ESP32 DevKit V1 (30 Pin)',
    shortLabel: 'ESP32 (30P)',
    defaultProps: {},
  },
  {
    type: 'wokwi-arduino-uno',
    group: 'Boards',
    label: 'Arduino Uno',
    shortLabel: 'Uno',
    defaultProps: {},
  },
  {
    type: 'custom-breadboard-400',
    group: 'Prototyping',
    label: 'Breadboard 400P',
    shortLabel: 'Breadboard',
    defaultProps: {},
  },
  {
    type: 'wokwi-led',
    group: 'Basic',
    label: 'LED',
    shortLabel: 'LED',
    defaultProps: { color: 'red', label: 'LED' },
  },
  {
    type: 'wokwi-resistor',
    group: 'Basic',
    label: 'Resistor 220 Ohm',
    shortLabel: 'Resistor',
    defaultProps: { value: '220' },
  },
  {
    type: 'wokwi-pushbutton',
    group: 'Basic',
    label: 'Pushbutton',
    shortLabel: 'Button',
    defaultProps: { color: 'green', label: 'BTN', pressed: false },
  },
  {
    type: 'wokwi-slide-switch',
    group: 'Basic',
    label: 'Slide Switch',
    shortLabel: 'Switch',
    defaultProps: { value: 0 },
  },
  {
    type: 'wokwi-potentiometer',
    group: 'Basic',
    label: 'Potentiometer',
    shortLabel: 'Potentiometer',
    defaultProps: { value: 50 },
  },
  {
    type: 'wokwi-membrane-keypad',
    group: 'Basic',
    label: 'Keypad 4x4 Matrix',
    shortLabel: 'Keypad 4x4',
    defaultProps: { columns: '4', connector: true },
  },
  {
    type: 'wokwi-hc-sr04',
    group: 'Sensors',
    label: 'Ultrasonic HC-SR04',
    shortLabel: 'HC-SR04',
    defaultProps: { distanceCm: 42 },
  },
  {
    type: 'wokwi-dht22',
    group: 'Sensors',
    label: 'DHT11 / DHT22',
    shortLabel: 'DHT',
    defaultProps: { temperature: 28, humidity: 62 },
  },
  {
    type: 'wokwi-flame-sensor',
    group: 'Sensors',
    label: 'Flame Sensor KY-026',
    shortLabel: 'Flame',
    defaultProps: { detected: false },
  },
  {
    type: 'wokwi-gas-sensor',
    group: 'Sensors',
    label: 'Gas Sensor MQ-135',
    shortLabel: 'MQ-135',
    defaultProps: { level: 25 },
  },
  {
    type: 'wokwi-small-sound-sensor',
    group: 'Sensors',
    label: 'Sound Sensor',
    shortLabel: 'Sound',
    defaultProps: { detected: false },
  },
  {
    type: 'custom-mfrc522',
    group: 'Sensors',
    label: 'RFID MFRC-522',
    shortLabel: 'MFRC522',
    defaultProps: { cardPresent: true, uid: 'DE AD BE EF' },
  },
  {
    type: 'custom-raindrops',
    group: 'Sensors',
    label: 'Raindrops Sensor',
    shortLabel: 'Rain',
    defaultProps: { wet: 0 },
  },
  {
    type: 'custom-soil-moisture',
    group: 'Sensors',
    label: 'Soil Moisture Sensor',
    shortLabel: 'Soil',
    defaultProps: { moisture: 40 },
  },
  {
    type: 'custom-line-tracking',
    group: 'Sensors',
    label: 'Line Tracking / IR',
    shortLabel: 'Line IR',
    defaultProps: { detected: false },
  },
  {
    type: 'wokwi-rgb-led',
    group: 'Display & Output',
    label: 'RGB LED',
    shortLabel: 'RGB LED',
    defaultProps: {},
  },
  {
    type: 'wokwi-buzzer',
    group: 'Display & Output',
    label: 'Passive Buzzer',
    shortLabel: 'Buzzer',
    defaultProps: { hasSignal: false },
  },
  {
    type: 'wokwi-servo',
    group: 'Display & Output',
    label: 'Micro Servo MG90S',
    shortLabel: 'Servo',
    defaultProps: { angle: 0 },
  },
  {
    type: 'wokwi-lcd1602-i2c',
    group: 'Display & Output',
    label: 'LCD 16x2 (I2C)',
    shortLabel: 'LCD I2C',
    defaultProps: { text: 'MANSDA VLab\nI2C Ready' },
  },
  {
    type: 'wokwi-lcd1602',
    group: 'Display & Output',
    label: 'LCD 16x2 (Parallel)',
    shortLabel: 'LCD 16x2',
    defaultProps: { text: 'MANSDA VLab\nSiap Simulasi!' },
  },
  {
    type: 'wokwi-ks2e-m-dc5',
    group: 'Motors & Power',
    label: 'Relay 5V 1 Channel',
    shortLabel: 'Relay',
    defaultProps: {},
  },
  {
    type: 'custom-l298n',
    group: 'Motors & Power',
    label: 'L298N Motor Driver',
    shortLabel: 'L298N',
    defaultProps: {},
  },
  {
    type: 'custom-tp4056',
    group: 'Motors & Power',
    label: 'Charger TP4056',
    shortLabel: 'TP4056',
    defaultProps: {},
  },
  {
    type: 'custom-mt3608',
    group: 'Motors & Power',
    label: 'Step-Up MT3608',
    shortLabel: 'MT3608',
    defaultProps: {},
  },
];

export const WIRE_COLORS = [
  { name: 'Hijau', value: '#22c55e' },
  { name: 'Merah', value: '#ef4444' },
  { name: 'Biru', value: '#3b82f6' },
  { name: 'Kuning', value: '#eab308' },
  { name: 'Hitam', value: '#52525b' },
  { name: 'Oranye', value: '#f97316' },
  { name: 'Ungu', value: '#a855f7' },
];

export const INITIAL_COMPONENTS = [
  {
    id: 'esp32-1',
    type: 'esp32-devkit-30pin',
    x: 190,
    y: 55,
    props: {},
  },
  {
    id: 'res-1',
    type: 'wokwi-resistor',
    x: 375,
    y: 205,
    props: { value: '220' },
  },
  {
    id: 'led-1',
    type: 'wokwi-led',
    x: 470,
    y: 185,
    props: { color: 'lime', label: 'D2' },
  },
];

export const INITIAL_WIRES = [
  {
    id: 'w-1',
    from: { compId: 'esp32-1', pin: 'D2' },
    to: { compId: 'res-1', pin: '1' },
    color: '#22c55e',
  },
  {
    id: 'w-2',
    from: { compId: 'res-1', pin: '2' },
    to: { compId: 'led-1', pin: 'A' },
    color: '#eab308',
  },
  {
    id: 'w-3',
    from: { compId: 'led-1', pin: 'C' },
    to: { compId: 'esp32-1', pin: 'GND.1' },
    color: '#52525b',
  },
];

const LED_COLORS = ['red', 'lime', 'yellow', 'blue', 'orange', 'white'];

function simplifyOrtho(pts) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i += 1) {
    const prev = out[out.length - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    if (Math.abs(curr.x - prev.x) < 1 && Math.abs(curr.y - prev.y) < 1) {
      continue;
    }
    const sameX = Math.abs(prev.x - curr.x) < 1 && Math.abs(curr.x - next.x) < 1;
    const sameY = Math.abs(prev.y - curr.y) < 1 && Math.abs(curr.y - next.y) < 1;
    if (sameX || sameY) continue;
    out.push(curr);
  }
  const last = pts[pts.length - 1];
  const prev = out[out.length - 1];
  if (Math.abs(last.x - prev.x) >= 1 || Math.abs(last.y - prev.y) >= 1) {
    out.push(last);
  }
  return out.length >= 2 ? out : [pts[0], last];
}

function orthogonalizePoints(rawPts) {
  if (rawPts.length < 2) return rawPts;
  const out = [rawPts[0]];
  for (let i = 1; i < rawPts.length; i += 1) {
    const prev = out[out.length - 1];
    const pt = rawPts[i];
    if (Math.abs(pt.x - prev.x) >= 1 && Math.abs(pt.y - prev.y) >= 1) {
      out.push({ x: pt.x, y: prev.y });
    }
    out.push(pt);
  }
  return simplifyOrtho(out);
}

function getAutoWirePoints(p1, p2, laneIndex) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  if (Math.abs(dx) < 4 || Math.abs(dy) < 4) {
    return [p1, p2];
  }
  const span = Math.abs(dx);
  const maxShift = Math.max(0, span / 2 - 14);
  const rawShift = ((laneIndex % 5) - 2) * 14;
  const shift = Math.max(-maxShift, Math.min(maxShift, rawShift));
  const midX = Math.round((p1.x + dx / 2 + shift) / 5) * 5;
  return [p1, { x: midX, y: p1.y }, { x: midX, y: p2.y }, p2];
}

function buildRoundedPolylinePath(pts) {
  if (pts.length < 2) return '';
  if (pts.length === 2) {
    return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;
  }
  const segs = [`M ${pts[0].x} ${pts[0].y}`];
  for (let i = 1; i < pts.length - 1; i += 1) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const len1 = Math.hypot(dx1, dy1);
    const len2 = Math.hypot(dx2, dy2);
    if (len1 < 2 || len2 < 2) {
      segs.push(`L ${curr.x} ${curr.y}`);
      continue;
    }
    const r = Math.min(5, len1 / 2.5, len2 / 2.5);
    const ax = curr.x - (dx1 / len1) * r;
    const ay = curr.y - (dy1 / len1) * r;
    const bx = curr.x + (dx2 / len2) * r;
    const by = curr.y + (dy2 / len2) * r;
    segs.push(`L ${ax} ${ay}`, `Q ${curr.x} ${curr.y} ${bx} ${by}`);
  }
  const last = pts[pts.length - 1];
  segs.push(`L ${last.x} ${last.y}`);
  return segs.join(' ');
}

function getWirePoints(p1, p2, wire, laneIndex) {
  if (Array.isArray(wire.waypoints) && wire.waypoints.length > 0) {
    return orthogonalizePoints([p1, ...wire.waypoints, p2]);
  }
  return getAutoWirePoints(p1, p2, laneIndex);
}

function makeUniqueId(prefix, existingIds) {
  let n = 1;
  while (existingIds.has(`${prefix}-${n}`)) {
    n += 1;
  }
  return `${prefix}-${n}`;
}

function formatSimClock(ms) {
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  const millis = String(ms % 1000).padStart(3, '0');
  return `${mins}:${secs}.${millis}`;
}

export default function WokwiCircuitCanvas({
  theme = 'dark',
  components,
  wires,
  onDiagramChange,
  simState,
  simStatus,
  simElapsedMs = 0,
  needsRecompile = false,
  onStartOrCompile,
  onPause,
  onResume,
  onStop,
  onKeypadPress,
}) {
  const [elementsReady, setElementsReady] = useState(false);
  const [pinMap, setPinMap] = useState({});

  const [selectedCompId, setSelectedCompId] = useState(null);
  const [selectedWireId, setSelectedWireId] = useState(null);
  const [wireColor, setWireColor] = useState(WIRE_COLORS[0].value);
  const [wiringFrom, setWiringFrom] = useState(null);
  const [cursorWorld, setCursorWorld] = useState({ x: 0, y: 0 });
  const [hoveredPin, setHoveredPin] = useState(null);

  const [showPinout, setShowPinout] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [partSearch, setPartSearch] = useState('');

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const [history, setHistory] = useState([]);
  const canvasRef = useRef(null);
  const elemRefs = useRef({});
  const dragStateRef = useRef(null);
  const wireDragRef = useRef(null);
  const panStateRef = useRef(null);
  const suppressNextClickRef = useRef(false);

  const isDark = theme === 'dark';
  const isPowered = simStatus === 'running' || simStatus === 'paused';

  useEffect(() => {
    import('@wokwi/elements')
      .then(() => setElementsReady(true))
      .catch(() => setElementsReady(false));
  }, []);

  const commitDiagram = useCallback(
    (nextComponents, nextWires, recordHistory = true) => {
      if (recordHistory) {
        setHistory((prev) => [...prev.slice(-24), { components, wires }]);
      }
      onDiagramChange(nextComponents, nextWires);
    },
    [components, wires, onDiagramChange]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setSelectedCompId(null);
    setSelectedWireId(null);
    setWiringFrom(null);
    onDiagramChange(prev.components, prev.wires);
  }, [history, onDiagramChange]);

  const refreshPins = useCallback(() => {
    const next = {};
    for (const comp of components) {
      if (comp.type === 'esp32-devkit-30pin') {
        next[comp.id] = ESP32_30_PINS.map((p) => ({
          name: p.name,
          x: p.x,
          y: p.y,
          tags: p.tags,
        }));
        continue;
      }
      if (comp.type in CUSTOM_PART_PINS) {
        next[comp.id] = CUSTOM_PART_PINS[comp.type];
        continue;
      }
      const el = elemRefs.current[comp.id];
      if (el && Array.isArray(el.pinInfo)) {
        next[comp.id] = el.pinInfo.map((p) => ({
          name: p.name,
          x: p.x,
          y: p.y,
        }));
      }
    }
    setPinMap(next);
  }, [components]);

  useEffect(() => {
    if (!elementsReady) return;
    const t = setTimeout(refreshPins, 120);
    return () => clearTimeout(t);
  }, [elementsReady, components, refreshPins]);

  const drivenPins = useMemo(() => {
    const active = new Set();
    const { ledOn, pins = {} } = simState || {};
    if (ledOn) {
      active.add('2');
      active.add('D2');
      active.add('13');
      active.add('D13');
    }
    for (const [pinName, val] of Object.entries(pins)) {
      if (!val) continue;
      const upper = String(pinName).toUpperCase().replace(/^GPIO/, '');
      active.add(upper);
      if (/^\d+$/.test(upper)) {
        active.add(`D${upper}`);
      }
      if (upper === '1') active.add('TX0');
      if (upper === '3') active.add('RX0');
      if (upper === '16') active.add('RX2');
      if (upper === '17') active.add('TX2');
      if (upper === '36') active.add('VP');
      if (upper === '39') active.add('VN');
    }
    return active;
  }, [simState]);

  const energizedComps = useMemo(() => {
    const energized = new Set();
    const adj = new Map();
    const addEdge = (a, b) => {
      if (!adj.has(a)) adj.set(a, []);
      adj.get(a).push(b);
    };

    for (const w of wires) {
      const a = `${w.from.compId}:${w.from.pin}`;
      const b = `${w.to.compId}:${w.to.pin}`;
      addEdge(a, b);
      addEdge(b, a);
    }

    for (const c of components) {
      if (c.type === 'wokwi-resistor') {
        addEdge(`${c.id}:1`, `${c.id}:2`);
        addEdge(`${c.id}:2`, `${c.id}:1`);
      } else if (c.type === 'custom-breadboard-400') {
        const groups = ['TP', 'TN', 'BP', 'BN'];
        for (const g of groups) {
          const railPins = (CUSTOM_PART_PINS[c.type] || []).filter((p) =>
            p.name.startsWith(`${g}.`)
          );
          for (let i = 1; i < railPins.length; i += 1) {
            addEdge(`${c.id}:${railPins[0].name}`, `${c.id}:${railPins[i].name}`);
            addEdge(`${c.id}:${railPins[i].name}`, `${c.id}:${railPins[0].name}`);
          }
        }
      }
    }

    const queue = [];
    const visited = new Set();

    for (const c of components) {
      if (c.type === 'wokwi-arduino-uno' || c.type === 'esp32-devkit-30pin') {
        for (const pin of drivenPins) {
          const key = `${c.id}:${pin}`;
          queue.push(key);
          visited.add(key);
        }
      }
    }

    while (queue.length > 0) {
      const curr = queue.shift();
      const [compId] = curr.split(':');
      energized.add(compId);
      for (const nxt of adj.get(curr) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }

    return energized;
  }, [components, wires, drivenPins]);

  useEffect(() => {
    if (!elementsReady) return;
    for (const comp of components) {
      const el = elemRefs.current[comp.id];
      if (!el) continue;

      if (comp.type === 'wokwi-arduino-uno') {
        el.led13 = Boolean(simState?.ledOn || simState?.pins?.['13']);
        el.ledPower = Boolean(isPowered);
      } else if (comp.type === 'wokwi-led') {
        const hasController = components.some(
          (c) =>
            c.type === 'wokwi-arduino-uno' || c.type === 'esp32-devkit-30pin'
        );
        const isLit = hasController
          ? energizedComps.has(comp.id)
          : Boolean(simState?.ledOn);
        el.value = isLit;
        el.color = comp.props?.color || 'red';
        el.label = comp.props?.label || '';
      } else if (comp.type === 'wokwi-buzzer') {
        el.hasSignal = energizedComps.has(comp.id);
      } else if (comp.type === 'wokwi-servo') {
        const hasServoPins = Object.keys(simState?.servoPins || {}).length > 0;
        el.angle =
          energizedComps.has(comp.id) || hasServoPins
            ? (simState?.servoAngle ?? 90)
            : 0;
      } else if (comp.type === 'wokwi-lcd1602' || comp.type === 'wokwi-lcd1602-i2c') {
        if (comp.type === 'wokwi-lcd1602-i2c' && el.pins !== 'i2c') {
          el.pins = 'i2c';
          el.updateComplete?.then(refreshPins);
        }
        el.text = simState?.lcdText || comp.props?.text || 'MANSDA VLab';
      } else if (comp.type === 'wokwi-membrane-keypad') {
        if (el.columns !== '4' || !el.connector) {
          el.columns = '4';
          el.connector = true;
          el.updateComplete?.then(refreshPins);
        }
      } else if (comp.type === 'wokwi-flame-sensor') {
        el.ledPower = Boolean(isPowered);
        el.ledSignal = Boolean(comp.props?.detected);
      } else if (comp.type === 'wokwi-gas-sensor') {
        el.ledPower = Boolean(isPowered);
        el.ledD0 = Boolean((comp.props?.level ?? 25) >= 50);
      } else if (comp.type === 'wokwi-small-sound-sensor') {
        el.ledPower = Boolean(isPowered);
        el.ledSignal = Boolean(comp.props?.detected);
      } else if (comp.type === 'wokwi-rgb-led') {
        const on = energizedComps.has(comp.id);
        el.ledRed = on ? 1 : 0;
        el.ledGreen = on ? 0.6 : 0;
        el.ledBlue = on ? 0.2 : 0;
      }
    }
  }, [elementsReady, components, energizedComps, simState, isPowered, refreshPins]);

  // Attach interactive DOM listeners for @wokwi/elements inputs (Keypad, Pushbutton, Switch, Potentiometer)
  useEffect(() => {
    if (!elementsReady) return;
    const cleanups = [];
    const updateCompProp = (compId, patch) => {
      onDiagramChange(
        components.map((c) =>
          c.id === compId ? { ...c, props: { ...c.props, ...patch } } : c
        ),
        wires
      );
    };

    for (const comp of components) {
      const el = elemRefs.current[comp.id];
      if (!el) continue;

      if (comp.type === 'wokwi-membrane-keypad') {
        const onKey = (ev) => {
          const key = ev?.detail?.key;
          if (key) onKeypadPress?.(String(key));
        };
        el.addEventListener('button-press', onKey);
        cleanups.push(() => el.removeEventListener('button-press', onKey));
      } else if (comp.type === 'wokwi-pushbutton') {
        const onDown = () => updateCompProp(comp.id, { pressed: true });
        const onUp = () => updateCompProp(comp.id, { pressed: false });
        el.addEventListener('button-press', onDown);
        el.addEventListener('button-release', onUp);
        cleanups.push(() => {
          el.removeEventListener('button-press', onDown);
          el.removeEventListener('button-release', onUp);
        });
      } else if (comp.type === 'wokwi-slide-switch') {
        const onSwitch = () => updateCompProp(comp.id, { value: Number(el.value) || 0 });
        el.addEventListener('change', onSwitch);
        el.addEventListener('click', onSwitch);
        cleanups.push(() => {
          el.removeEventListener('change', onSwitch);
          el.removeEventListener('click', onSwitch);
        });
      } else if (comp.type === 'wokwi-potentiometer') {
        const onInput = () => updateCompProp(comp.id, { value: Number(el.value) || 0 });
        el.addEventListener('input', onInput);
        cleanups.push(() => el.removeEventListener('input', onInput));
      }
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, [elementsReady, components, wires, onDiagramChange, onKeypadPress]);

  const handleFitView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.closest('.monaco-editor')
      ) {
        return;
      }
      if (e.key === 'Escape') {
        setWiringFrom(null);
        setSelectedCompId(null);
        setSelectedWireId(null);
        setAddMenuOpen(false);
        setMoreMenuOpen(false);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedWireId) {
          commitDiagram(
            components,
            wires.filter((w) => w.id !== selectedWireId)
          );
          setSelectedWireId(null);
        } else if (selectedCompId) {
          commitDiagram(
            components.filter((c) => c.id !== selectedCompId),
            wires.filter(
              (w) =>
                w.from.compId !== selectedCompId &&
                w.to.compId !== selectedCompId
            )
          );
          setSelectedCompId(null);
        }
      } else if (e.key === 'g' || e.key === 'G') {
        setShowGrid((v) => !v);
      } else if (e.key === 'p' || e.key === 'P') {
        setShowPinout((v) => !v);
      } else if (e.key === 'f' || e.key === 'F') {
        handleFitView();
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedWireId, selectedCompId, components, wires, commitDiagram, handleUndo, handleFitView]);

  const toWorldCoords = useCallback(
    (clientX, clientY) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan.x, pan.y, zoom]
  );

  const addComponent = useCallback(
    (type, x, y) => {
      const meta = COMPONENT_CATALOG.find((c) => c.type === type);
      if (!meta) return;
      const prefix = meta.shortLabel.toLowerCase().replace(/[^a-z0-9]/g, '');
      const id = makeUniqueId(
        prefix,
        new Set(components.map((c) => c.id))
      );
      const nextX = x ?? 180 + ((components.length * 28) % 180);
      const nextY = y ?? 90 + ((components.length * 24) % 140);

      commitDiagram(
        [
          ...components,
          {
            id,
            type,
            x: Math.round(nextX / 5) * 5,
            y: Math.round(nextY / 5) * 5,
            props: { ...meta.defaultProps },
          },
        ],
        wires
      );
      setSelectedCompId(id);
      setSelectedWireId(null);
      setAddMenuOpen(false);
      setPartSearch('');
    },
    [components, wires, commitDiagram]
  );

  const handlePaletteDragStart = (e, type) => {
    e.dataTransfer.setData('application/x-wokwi-type', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleCanvasDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/x-wokwi-type');
    if (!type) return;
    const pos = toWorldCoords(e.clientX, e.clientY);
    addComponent(type, pos.x - 30, pos.y - 25);
  };

  const handleCompPointerDown = (e, comp) => {
    if (wiringFrom || e.button !== 0) return;
    e.stopPropagation();
    setAddMenuOpen(false);
    setMoreMenuOpen(false);
    setSelectedCompId(comp.id);
    setSelectedWireId(null);

    const startWorld = toWorldCoords(e.clientX, e.clientY);
    dragStateRef.current = {
      compId: comp.id,
      offsetX: startWorld.x - comp.x,
      offsetY: startWorld.y - comp.y,
      snapshot: { components, wires },
      moved: false,
    };
  };

  const handleCanvasPointerDown = (e) => {
    setAddMenuOpen(false);
    setMoreMenuOpen(false);
    if (e.button !== 0 || wiringFrom) return;
    panStateRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
    };
  };

  const handleCanvasPointerMove = (e) => {
    if (wiringFrom) {
      setCursorWorld(toWorldCoords(e.clientX, e.clientY));
    }
    if (wireDragRef.current) {
      const { wireId, axis, wpA, wpB } = wireDragRef.current;
      const world = toWorldCoords(e.clientX, e.clientY);
      const val = Math.round((axis === 'x' ? world.x : world.y) / 5) * 5;
      wireDragRef.current.moved = true;
      onDiagramChange(
        components,
        wires.map((w) => {
          if (w.id !== wireId) return w;
          const nextWps = [...(w.waypoints || [])];
          if (nextWps[wpA]) {
            nextWps[wpA] = { ...nextWps[wpA], [axis]: val };
          }
          if (nextWps[wpB]) {
            nextWps[wpB] = { ...nextWps[wpB], [axis]: val };
          }
          return { ...w, waypoints: nextWps };
        })
      );
      return;
    }
    if (dragStateRef.current) {
      const { compId, offsetX, offsetY } = dragStateRef.current;
      const world = toWorldCoords(e.clientX, e.clientY);
      const nx = Math.round((world.x - offsetX) / 5) * 5;
      const ny = Math.round((world.y - offsetY) / 5) * 5;
      dragStateRef.current.moved = true;
      onDiagramChange(
        components.map((c) => (c.id === compId ? { ...c, x: nx, y: ny } : c)),
        wires
      );
      return;
    }
    if (panStateRef.current) {
      const dx = e.clientX - panStateRef.current.startClientX;
      const dy = e.clientY - panStateRef.current.startClientY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        panStateRef.current.moved = true;
      }
      setPan({
        x: panStateRef.current.startPanX + dx,
        y: panStateRef.current.startPanY + dy,
      });
    }
  };

  const handleCanvasPointerUp = () => {
    const didMove = Boolean(
      dragStateRef.current?.moved ||
        wireDragRef.current?.moved ||
        panStateRef.current?.moved
    );
    if (didMove) {
      suppressNextClickRef.current = true;
    }
    if (dragStateRef.current?.moved && dragStateRef.current?.snapshot) {
      const snap = dragStateRef.current.snapshot;
      setHistory((prev) => [...prev.slice(-24), snap]);
    }
    if (wireDragRef.current?.moved && wireDragRef.current?.snapshot) {
      const snap = wireDragRef.current.snapshot;
      const editedId = wireDragRef.current.wireId;
      setHistory((prev) => [...prev.slice(-24), snap]);
      onDiagramChange(
        components,
        wires.map((w) => {
          if (w.id !== editedId || !w.waypoints?.length) return w;
          const p1 = getPinCoords(w.from.compId, w.from.pin);
          const p2 = getPinCoords(w.to.compId, w.to.pin);
          if (!p1 || !p2) return w;
          const cleaned = orthogonalizePoints([p1, ...w.waypoints, p2]).slice(1, -1);
          return { ...w, waypoints: cleaned };
        })
      );
    }
    dragStateRef.current = null;
    wireDragRef.current = null;
    panStateRef.current = null;
  };

  const handleCanvasWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Math.max(0.5, Math.min(2, Number((z + delta).toFixed(2)))));
  };

  const handlePinClick = (e, compId, pin) => {
    e.stopPropagation();
    setAddMenuOpen(false);
    setMoreMenuOpen(false);
    const comp = components.find((c) => c.id === compId);
    if (!comp) return;
    const absX = comp.x + pin.x;
    const absY = comp.y + pin.y;

    if (!wiringFrom) {
      setWiringFrom({ compId, pin: pin.name, x: absX, y: absY, waypoints: [] });
      setCursorWorld({ x: absX, y: absY });
      setSelectedCompId(null);
      setSelectedWireId(null);
      return;
    }

    if (wiringFrom.compId === compId && wiringFrom.pin === pin.name) {
      setWiringFrom(null);
      return;
    }

    const newWire = {
      id: makeUniqueId(
        'w',
        new Set(wires.map((w) => w.id))
      ),
      from: { compId: wiringFrom.compId, pin: wiringFrom.pin },
      to: { compId, pin: pin.name },
      color: wireColor,
      ...(wiringFrom.waypoints?.length ? { waypoints: wiringFrom.waypoints } : {}),
    };
    commitDiagram(components, [...wires, newWire]);
    setWiringFrom(null);
  };

  const handleSelectWireColor = (nextColor) => {
    setWireColor(nextColor);
    if (selectedWireId) {
      commitDiagram(
        components,
        wires.map((w) =>
          w.id === selectedWireId ? { ...w, color: nextColor } : w
        )
      );
    }
  };

  const getPinCoords = (compId, pinName) => {
    const comp = components.find((c) => c.id === compId);
    const pins = pinMap[compId];
    if (!comp || !pins) return null;
    const pin = pins.find((p) => p.name === pinName);
    if (!pin) return null;
    return { x: comp.x + pin.x, y: comp.y + pin.y };
  };

  const handleResetCircuit = () => {
    commitDiagram(INITIAL_COMPONENTS, INITIAL_WIRES);
    setWiringFrom(null);
    setSelectedCompId(null);
    setSelectedWireId(null);
    setMoreMenuOpen(false);
    handleFitView();
  };

  const handleClearCircuit = () => {
    commitDiagram([], []);
    setWiringFrom(null);
    setSelectedCompId(null);
    setSelectedWireId(null);
    setMoreMenuOpen(false);
  };

  const selectedComp = components.find((c) => c.id === selectedCompId);
  const selectedWire = wires.find((w) => w.id === selectedWireId);

  const filteredCatalog = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    if (!q) return COMPONENT_CATALOG;
    return COMPONENT_CATALOG.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [partSearch]);

  const groupedCatalog = useMemo(() => {
    const map = new Map();
    for (const item of filteredCatalog) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push(item);
    }
    return Array.from(map.entries());
  }, [filteredCatalog]);

  const canvasBg = isDark ? '#2c2c2c' : '#d8d8d8';
  const gridPattern = showGrid
    ? isDark
      ? 'radial-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px)'
      : 'radial-gradient(rgba(0, 0, 0, 0.18) 1px, transparent 1px)'
    : 'none';

  return (
    <div
      ref={canvasRef}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={handleCanvasDrop}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onWheel={handleCanvasWheel}
      onContextMenu={(e) => {
        if (wiringFrom) {
          e.preventDefault();
          setWiringFrom(null);
        }
      }}
      onClick={(e) => {
        if (suppressNextClickRef.current) {
          suppressNextClickRef.current = false;
          return;
        }
        if (panStateRef.current?.moved) return;
        if (wiringFrom) {
          const world = toWorldCoords(e.clientX, e.clientY);
          const wx = Math.round(world.x / 5) * 5;
          const wy = Math.round(world.y / 5) * 5;
          setWiringFrom((prev) => {
            if (!prev) return null;
            const prevWps = prev.waypoints || [];
            const last =
              prevWps.length > 0
                ? prevWps[prevWps.length - 1]
                : { x: prev.x, y: prev.y };
            const nextPt =
              Math.abs(wx - last.x) >= Math.abs(wy - last.y)
                ? { x: wx, y: last.y }
                : { x: last.x, y: wy };
            return { ...prev, waypoints: [...prevWps, nextPt] };
          });
          return;
        }
        setSelectedCompId(null);
        setSelectedWireId(null);
      }}
      className="relative flex-1 min-h-[220px] w-full overflow-hidden select-none"
      style={{
        backgroundColor: canvasBg,
        backgroundImage: gridPattern,
        backgroundSize: `${16 * zoom}px ${16 * zoom}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
      }}
    >
      {/* Wokwi-style Floating Action Buttons (Top Left) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="absolute left-3 top-3 z-30 flex items-center gap-2"
      >
        {simStatus === 'compiling' ? (
          <button
            type="button"
            disabled
            aria-label="Compiling simulation"
            title="Compiling..."
            className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-600 text-white shadow-md"
          >
            <Loader2 className="h-5 w-5 animate-spin" />
          </button>
        ) : simStatus === 'running' ? (
          <>
            <button
              type="button"
              onClick={onStartOrCompile}
              aria-label="Restart the simulation"
              title="Restart simulasi"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2e7d32] text-white shadow-md transition hover:bg-[#388e3c]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop the simulation"
              title="Stop simulasi"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#52525b] text-white shadow-md transition hover:bg-[#dc2626]"
            >
              <Square className="h-4 w-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pause"
              title="Pause simulasi"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#52525b] text-white shadow-md transition hover:bg-[#71717a]"
            >
              <Pause className="h-4 w-4 fill-current" />
            </button>
          </>
        ) : simStatus === 'paused' ? (
          <>
            <button
              type="button"
              onClick={onResume}
              aria-label={needsRecompile ? 'Recompile and resume' : 'Resume simulation'}
              title={needsRecompile ? 'Recompile & Resume' : 'Resume simulasi'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2e7d32] text-white shadow-md transition hover:bg-[#388e3c]"
            >
              <Play className="h-5 w-5 translate-x-0.5 fill-current" />
            </button>
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop the simulation"
              title="Stop simulasi"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#52525b] text-white shadow-md transition hover:bg-[#dc2626]"
            >
              <Square className="h-4 w-4 fill-current" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onStartOrCompile}
            aria-label="Start the simulation"
            title="Start simulasi (Ctrl+Enter)"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2e7d32] text-white shadow-md transition hover:bg-[#388e3c]"
          >
            <Play className="h-5 w-5 translate-x-0.5 fill-current" />
          </button>
        )}

        {/* Add a new part (+) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setAddMenuOpen((v) => !v);
              setMoreMenuOpen(false);
            }}
            aria-label="Add a new part"
            aria-expanded={addMenuOpen}
            title="Tambah komponen (klik atau drag ke kanvas)"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1976d2] text-white shadow-md transition hover:bg-[#1e88e5]"
          >
            <Plus className="h-5 w-5" />
          </button>

          {addMenuOpen && (
            <div
              className={`vlab-scroll absolute left-0 top-12 z-40 max-h-[340px] w-64 overflow-y-auto rounded-lg border shadow-xl ${
                isDark
                  ? 'border-zinc-700 bg-[#1e1e1e] text-zinc-100'
                  : 'border-zinc-300 bg-white text-zinc-900'
              }`}
            >
              <div
                className={`sticky top-0 border-b p-2 ${
                  isDark
                    ? 'border-zinc-700 bg-[#1e1e1e]'
                    : 'border-zinc-200 bg-white'
                }`}
              >
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
                  <input
                    type="text"
                    value={partSearch}
                    onChange={(e) => setPartSearch(e.target.value)}
                    placeholder="Cari komponen..."
                    aria-label="Cari komponen"
                    autoFocus
                    className={`w-full rounded border py-1 pl-8 pr-2 text-xs outline-none ${
                      isDark
                        ? 'border-zinc-700 bg-[#121212] text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500'
                        : 'border-zinc-300 bg-zinc-50 text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600'
                    }`}
                  />
                </div>
              </div>

              <div className="p-1.5">
                {groupedCatalog.length === 0 ? (
                  <p className="px-2 py-3 text-center text-xs text-zinc-500">
                    Komponen tidak ditemukan.
                  </p>
                ) : (
                  groupedCatalog.map(([group, items]) => (
                    <div key={group} className="mb-1.5 last:mb-0">
                      <div className="px-2 py-1 text-[11px] font-semibold text-zinc-400">
                        {group}
                      </div>
                      {items.map((item) => (
                        <button
                          key={item.type}
                          type="button"
                          draggable
                          onDragStart={(e) => handlePaletteDragStart(e, item.type)}
                          onClick={() => addComponent(item.type)}
                          className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-xs transition ${
                            isDark
                              ? 'hover:bg-zinc-800 text-zinc-200'
                              : 'hover:bg-zinc-100 text-zinc-800'
                          }`}
                        >
                          <span>{item.label}</span>
                          <Plus className="h-3.5 w-3.5 text-blue-400" />
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Zoom, grid, and more (⋮) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setMoreMenuOpen((v) => !v);
              setAddMenuOpen(false);
            }}
            aria-label="Zoom, grid, and more"
            aria-expanded={moreMenuOpen}
            title="Zoom, grid, pinout, dan lainnya"
            className={`flex h-10 w-10 items-center justify-center rounded-full shadow-md transition ${
              isDark
                ? 'bg-[#52525b] text-white hover:bg-[#63636e]'
                : 'bg-[#616161] text-white hover:bg-[#4f4f4f]'
            }`}
          >
            <MoreVertical className="h-5 w-5" />
          </button>

          {moreMenuOpen && (
            <div
              className={`vlab-scroll absolute left-0 top-12 z-40 max-h-[260px] w-56 overflow-y-auto rounded-lg border p-1.5 shadow-xl ${
                isDark
                  ? 'border-zinc-700 bg-[#1e1e1e] text-zinc-100'
                  : 'border-zinc-300 bg-white text-zinc-900'
              }`}
            >
              <button
                type="button"
                onClick={handleUndo}
                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Undo2 className="h-3.5 w-3.5" /> Undo
                </span>
                <span className="text-[11px] text-zinc-400">Ctrl+Z</span>
              </button>
              <button
                type="button"
                onClick={handleFitView}
                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Maximize2 className="h-3.5 w-3.5" /> Fit View
                </span>
                <span className="text-[11px] text-zinc-400">F</span>
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ZoomIn className="h-3.5 w-3.5" /> Zoom In
                </span>
                <span className="text-[11px] text-zinc-400">+</span>
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ZoomOut className="h-3.5 w-3.5" /> Zoom Out
                </span>
                <span className="text-[11px] text-zinc-400">-</span>
              </button>
              <div
                className={`my-1 border-t ${
                  isDark ? 'border-zinc-700' : 'border-zinc-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Grid className="h-3.5 w-3.5" /> Grid Titik
                </span>
                <span className="text-[11px] text-zinc-400">
                  {showGrid ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : 'G'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowPinout((v) => !v)}
                className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Eye className="h-3.5 w-3.5" /> Label Pinout ESP32
                </span>
                <span className="text-[11px] text-zinc-400">
                  {showPinout ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : 'P'}
                </span>
              </button>
              <div
                className={`my-1 border-t ${
                  isDark ? 'border-zinc-700' : 'border-zinc-200'
                }`}
              />
              <button
                type="button"
                onClick={handleResetCircuit}
                className={`flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Muat Starter Circuit
              </button>
              <button
                type="button"
                onClick={handleClearCircuit}
                className={`flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-xs text-rose-400 ${
                  isDark ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" /> Hapus Semua
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top Right Simulation Clock & Wire Color Pill (matches Wokwi) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="absolute right-3 top-3 z-30 flex items-center gap-2"
      >
        {/* Active Wire Color Selector */}
        <div
          className={`hidden sm:flex items-center gap-1 rounded border px-2 py-1 shadow-sm ${
            isDark
              ? 'border-zinc-700 bg-[#1e1e1e]/95 text-zinc-200'
              : 'border-zinc-300 bg-white/95 text-zinc-800'
          }`}
          title="Pilih warna kabel sebelum menyambung pin"
        >
          <Cable className="mr-1 h-3.5 w-3.5 text-zinc-400" />
          {WIRE_COLORS.map((wc) => {
            const activeColor = selectedWire ? selectedWire.color : wireColor;
            return (
              <button
                key={wc.value}
                type="button"
                aria-label={`Warna kabel ${wc.name}`}
                title={`Warna kabel: ${wc.name}`}
                onClick={() => handleSelectWireColor(wc.value)}
                className={`h-3.5 w-3.5 rounded-full transition ${
                  activeColor === wc.value
                    ? 'scale-110 ring-2 ring-white ring-offset-1 ring-offset-zinc-900'
                    : 'opacity-75 hover:opacity-100'
                }`}
                style={{ backgroundColor: wc.value }}
              />
            );
          })}
        </div>

        {(isPowered || simStatus === 'compiling') && (
          <div
            className={`rounded border px-2.5 py-1 font-mono text-xs font-medium tabular-nums shadow-sm ${
              isDark
                ? 'border-zinc-700 bg-[#1e1e1e]/95 text-zinc-100'
                : 'border-zinc-300 bg-white/95 text-zinc-900'
            }`}
          >
            {simStatus === 'compiling'
              ? 'Compiling...'
              : `${simStatus === 'paused' ? 'PAUSED ' : ''}${formatSimClock(simElapsedMs)}`}
          </div>
        )}
      </div>

      {/* Selected Item / Wiring Contextual Floating Bar */}
      {(selectedComp || selectedWire || wiringFrom) && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className={`absolute bottom-3 left-3 z-30 flex flex-wrap items-center gap-2.5 rounded-md border px-3 py-1.5 text-xs shadow-lg ${
            isDark
              ? 'border-zinc-700 bg-[#1e1e1e]/95 text-zinc-100'
              : 'border-zinc-300 bg-white/95 text-zinc-900'
          }`}
        >
          {wiringFrom ? (
            <>
              <Cable className="h-3.5 w-3.5 text-emerald-500" />
              <span>
                Sambung dari <strong>{wiringFrom.compId}:{wiringFrom.pin}</strong> (klik kanvas untuk belokan, klik pin tujuan, Esc/klik kanan batal)
              </span>
            </>
          ) : selectedComp ? (
            <>
              <span className="font-mono font-semibold">{selectedComp.id}</span>
              {selectedComp.type === 'wokwi-led' && (
                <div className="flex items-center gap-1">
                  <span className="text-zinc-400">Warna:</span>
                  {LED_COLORS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      aria-label={`Ubah warna LED ke ${col}`}
                      onClick={() =>
                        commitDiagram(
                          components.map((c) =>
                            c.id === selectedComp.id
                              ? { ...c, props: { ...c.props, color: col } }
                              : c
                          ),
                          wires
                        )
                      }
                      className={`h-3.5 w-3.5 rounded-full border border-zinc-500 ${
                        selectedComp.props?.color === col
                          ? 'ring-2 ring-blue-500'
                          : ''
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
              )}
              {selectedComp.type === 'wokwi-hc-sr04' && (
                <label className="flex items-center gap-2 text-[11px]">
                  <span className="text-zinc-400">Jarak:</span>
                  <input
                    type="range"
                    min={2}
                    max={400}
                    value={selectedComp.props?.distanceCm ?? 42}
                    onChange={(e) =>
                      commitDiagram(
                        components.map((c) =>
                          c.id === selectedComp.id
                            ? { ...c, props: { ...c.props, distanceCm: Number(e.target.value) } }
                            : c
                        ),
                        wires,
                        false
                      )
                    }
                    className="w-24 accent-blue-500"
                  />
                  <span className="font-mono tabular-nums">
                    {selectedComp.props?.distanceCm ?? 42} cm
                  </span>
                </label>
              )}
              {selectedComp.type === 'wokwi-dht22' && (
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <label className="flex items-center gap-1">
                    <span className="text-zinc-400">Suhu:</span>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={0.5}
                      value={selectedComp.props?.temperature ?? 28}
                      onChange={(e) =>
                        commitDiagram(
                          components.map((c) =>
                            c.id === selectedComp.id
                              ? { ...c, props: { ...c.props, temperature: Number(e.target.value) } }
                              : c
                          ),
                          wires,
                          false
                        )
                      }
                      className="w-20 accent-blue-500"
                    />
                    <span className="font-mono tabular-nums">
                      {selectedComp.props?.temperature ?? 28}°C
                    </span>
                  </label>
                  <label className="flex items-center gap-1">
                    <span className="text-zinc-400">RH:</span>
                    <input
                      type="range"
                      min={20}
                      max={95}
                      value={selectedComp.props?.humidity ?? 62}
                      onChange={(e) =>
                        commitDiagram(
                          components.map((c) =>
                            c.id === selectedComp.id
                              ? { ...c, props: { ...c.props, humidity: Number(e.target.value) } }
                              : c
                          ),
                          wires,
                          false
                        )
                      }
                      className="w-20 accent-blue-500"
                    />
                    <span className="font-mono tabular-nums">
                      {selectedComp.props?.humidity ?? 62}%
                    </span>
                  </label>
                </div>
              )}
              {(selectedComp.type === 'wokwi-gas-sensor' ||
                selectedComp.type === 'custom-raindrops' ||
                selectedComp.type === 'custom-soil-moisture') && (
                <label className="flex items-center gap-2 text-[11px]">
                  <span className="text-zinc-400">Level:</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={
                      selectedComp.props?.level ??
                      selectedComp.props?.wet ??
                      selectedComp.props?.moisture ??
                      30
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const propKey =
                        selectedComp.type === 'wokwi-gas-sensor'
                          ? 'level'
                          : selectedComp.type === 'custom-raindrops'
                            ? 'wet'
                            : 'moisture';
                      commitDiagram(
                        components.map((c) =>
                          c.id === selectedComp.id
                            ? { ...c, props: { ...c.props, [propKey]: val } }
                            : c
                        ),
                        wires,
                        false
                      );
                    }}
                    className="w-24 accent-blue-500"
                  />
                  <span className="font-mono tabular-nums">
                    {selectedComp.props?.level ??
                      selectedComp.props?.wet ??
                      selectedComp.props?.moisture ??
                      30}%
                  </span>
                </label>
              )}
              {(selectedComp.type === 'wokwi-flame-sensor' ||
                selectedComp.type === 'wokwi-small-sound-sensor' ||
                selectedComp.type === 'custom-line-tracking') && (
                <button
                  type="button"
                  onClick={() =>
                    commitDiagram(
                      components.map((c) =>
                        c.id === selectedComp.id
                          ? {
                              ...c,
                              props: {
                                ...c.props,
                                detected: !c.props?.detected,
                              },
                            }
                          : c
                      ),
                      wires,
                      false
                    )
                  }
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                    selectedComp.props?.detected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-700 text-zinc-200'
                  }`}
                >
                  {selectedComp.props?.detected ? 'Deteksi: ON' : 'Deteksi: OFF'}
                </button>
              )}
              {selectedComp.type === 'custom-mfrc522' && (
                <button
                  type="button"
                  onClick={() =>
                    commitDiagram(
                      components.map((c) =>
                        c.id === selectedComp.id
                          ? {
                              ...c,
                              props: {
                                ...c.props,
                                cardPresent: c.props?.cardPresent === false,
                              },
                            }
                          : c
                      ),
                      wires,
                      false
                    )
                  }
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                    selectedComp.props?.cardPresent !== false
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-700 text-zinc-200'
                  }`}
                >
                  {selectedComp.props?.cardPresent !== false
                    ? 'Kartu RFID: Terpasang'
                    : 'Kartu RFID: Dilepas'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  commitDiagram(
                    components.filter((c) => c.id !== selectedComp.id),
                    wires.filter(
                      (w) =>
                        w.from.compId !== selectedComp.id &&
                        w.to.compId !== selectedComp.id
                    )
                  );
                  setSelectedCompId(null);
                }}
                className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-rose-500"
              >
                <Trash2 className="h-3 w-3" /> Hapus
              </button>
            </>
          ) : (
            <>
              <span className="font-mono text-[11px]">
                {selectedWire.from.compId}:{selectedWire.from.pin} →{' '}
                {selectedWire.to.compId}:{selectedWire.to.pin}
              </span>
              <div className="flex items-center gap-1" title="Ubah warna kabel terpilih">
                {WIRE_COLORS.map((wc) => (
                  <button
                    key={wc.value}
                    type="button"
                    aria-label={`Ubah warna kabel terpilih ke ${wc.name}`}
                    onClick={() => handleSelectWireColor(wc.value)}
                    className={`h-3.5 w-3.5 rounded-full border border-zinc-500 transition ${
                      selectedWire.color === wc.value
                        ? 'scale-110 ring-2 ring-white'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: wc.value }}
                  />
                ))}
              </div>
              <span className="hidden md:inline text-[11px] text-zinc-400">
                Geser titik tengah kabel untuk memindah jalur
              </span>
              <button
                type="button"
                onClick={() => {
                  commitDiagram(
                    components,
                    wires.filter((w) => w.id !== selectedWire.id)
                  );
                  setSelectedWireId(null);
                }}
                className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-rose-500"
              >
                <Trash2 className="h-3 w-3" /> Hapus Kabel
              </button>
            </>
          )}
        </div>
      )}

      {/* Pin Hover Tooltip */}
      {hoveredPin && (
        <div
          className={`pointer-events-none absolute bottom-3 right-3 z-30 flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11px] shadow ${
            isDark
              ? 'border-zinc-700 bg-[#1e1e1e]/95 text-amber-300'
              : 'border-zinc-300 bg-white/95 text-zinc-900'
          }`}
        >
          <span>
            {hoveredPin.compId}:{hoveredPin.pin}
          </span>
          {hoveredPin.tags?.map((t) => (
            <span
              key={t.text}
              style={{ backgroundColor: t.bg, color: t.fg }}
              className="rounded px-1 py-0.5 text-[9px] font-bold leading-none"
            >
              {t.text}
            </span>
          ))}
        </div>
      )}

      {/* World Transform Layer (Pan + Zoom) */}
      <div
        className="absolute inset-0 origin-top-left"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {/* Components */}
        {components.map((comp) => {
          const Tag =
            comp.type === 'wokwi-lcd1602-i2c' ? 'wokwi-lcd1602' : comp.type;
          const isSelected = selectedCompId === comp.id;
          const pins = pinMap[comp.id] || [];
          const isEsp32 = comp.type === 'esp32-devkit-30pin';
          const isCustom = comp.type in CUSTOM_PART_PINS;

          return (
            <div
              key={comp.id}
              onPointerDown={(e) => handleCompPointerDown(e, comp)}
              onClick={(e) => e.stopPropagation()}
              style={{ left: comp.x, top: comp.y }}
              className={`absolute cursor-move rounded transition-shadow ${
                isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
              }`}
            >
              {isEsp32 ? (
                <Esp32BoardAsset
                  ledPower={isPowered}
                  ledBuiltin={Boolean(
                    simState?.ledOn ||
                      simState?.pins?.['2'] ||
                      simState?.pins?.['D2']
                  )}
                  showPinout={showPinout}
                />
              ) : isCustom ? (
                renderCustomHardwareAsset(comp.type, {
                  ...comp.props,
                  active: energizedComps.has(comp.id),
                })
              ) : (
                <Tag
                  ref={(el) => {
                    if (el) elemRefs.current[comp.id] = el;
                    else delete elemRefs.current[comp.id];
                  }}
                />
              )}

              {/* Pin Hotspots */}
              {pins.map((pin) => {
                const isStart =
                  wiringFrom?.compId === comp.id && wiringFrom?.pin === pin.name;
                const isHovered =
                  hoveredPin?.compId === comp.id && hoveredPin?.pin === pin.name;
                return (
                  <button
                    key={pin.name}
                    type="button"
                    aria-label={`${comp.id} pin ${pin.name}`}
                    title={`${comp.id}:${pin.name}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => handlePinClick(e, comp.id, pin)}
                    onMouseEnter={() =>
                      setHoveredPin({
                        compId: comp.id,
                        pin: pin.name,
                        tags: pin.tags,
                      })
                    }
                    onMouseLeave={() => setHoveredPin(null)}
                    style={{ left: pin.x - 5, top: pin.y - 5 }}
                    className={`absolute z-20 h-[10px] w-[10px] rounded-full border transition-transform cursor-crosshair ${
                      isStart
                        ? 'scale-125 border-white bg-emerald-500'
                        : isHovered
                          ? 'scale-125 border-white bg-amber-400'
                          : 'border-emerald-400/75 bg-emerald-500/35 hover:bg-amber-400'
                    }`}
                  />
                );
              })}
            </div>
          );
        })}

        {/* Wires SVG Layer */}
        <svg className="pointer-events-none absolute inset-0 h-[2000px] w-[2000px] overflow-visible z-10">
          {wires.map((w, idx) => {
            const p1 = getPinCoords(w.from.compId, w.from.pin);
            const p2 = getPinCoords(w.to.compId, w.to.pin);
            if (!p1 || !p2) return null;
            const pts = getWirePoints(p1, p2, w, idx);
            const d = buildRoundedPolylinePath(pts);
            const isSel = selectedWireId === w.id;

            return (
              <g key={w.id} className="pointer-events-auto cursor-pointer">
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={12}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedWireId(w.id);
                    setSelectedCompId(null);
                  }}
                />
                {isSel && (
                  <path
                    d={d}
                    fill="none"
                    stroke={isDark ? '#ffffff' : '#111827'}
                    strokeWidth={6}
                    strokeLinecap="round"
                    opacity={0.35}
                  />
                )}
                <path
                  d={d}
                  fill="none"
                  stroke={w.color}
                  strokeWidth={3}
                  strokeLinecap="round"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedWireId(w.id);
                    setSelectedCompId(null);
                  }}
                />

                {/* Orthogonal segment slide handles (1 clean handle per straight segment) */}
                {isSel &&
                  pts.slice(0, -1).map((segStart, segIdx) => {
                    const segEnd = pts[segIdx + 1];
                    const isVert = Math.abs(segEnd.x - segStart.x) < 1;
                    const isHoriz = Math.abs(segEnd.y - segStart.y) < 1;
                    const segLen = Math.hypot(
                      segEnd.x - segStart.x,
                      segEnd.y - segStart.y
                    );
                    if ((!isVert && !isHoriz) || segLen < 16) return null;
                    const mx = Math.round((segStart.x + segEnd.x) / 2);
                    const my = Math.round((segStart.y + segEnd.y) / 2);
                    return (
                      <circle
                        key={`seg-${w.id}-${segIdx}`}
                        cx={mx}
                        cy={my}
                        r={5}
                        fill={w.color}
                        stroke="#ffffff"
                        strokeWidth={2}
                        className={isVert ? 'cursor-ew-resize' : 'cursor-ns-resize'}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          let baseWps = pts.slice(1, -1).map((p) => ({ ...p }));
                          let wpA = segIdx - 1;
                          let wpB = segIdx;

                          if (pts.length === 2) {
                            baseWps = [
                              { x: p1.x, y: p1.y },
                              { x: p2.x, y: p2.y },
                            ];
                            wpA = 0;
                            wpB = 1;
                          } else if (segIdx === 0) {
                            baseWps.unshift({ x: p1.x, y: p1.y });
                            wpA = 0;
                            wpB = 1;
                          } else if (segIdx === pts.length - 2) {
                            baseWps.push({ x: p2.x, y: p2.y });
                            wpA = baseWps.length - 2;
                            wpB = baseWps.length - 1;
                          }

                          wireDragRef.current = {
                            wireId: w.id,
                            axis: isVert ? 'x' : 'y',
                            wpA,
                            wpB,
                            snapshot: { components, wires },
                            moved: false,
                          };
                          onDiagramChange(
                            components,
                            wires.map((item) =>
                              item.id === w.id
                                ? { ...item, waypoints: baseWps }
                                : item
                            )
                          );
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          commitDiagram(
                            components,
                            wires.map((item) =>
                              item.id === w.id
                                ? { ...item, waypoints: undefined }
                                : item
                            )
                          );
                        }}
                      />
                    );
                  })}
              </g>
            );
          })}

          {wiringFrom && (
            <path
              d={buildRoundedPolylinePath(
                orthogonalizePoints([
                  { x: wiringFrom.x, y: wiringFrom.y },
                  ...(wiringFrom.waypoints || []),
                  cursorWorld,
                ])
              )}
              fill="none"
              stroke={wireColor}
              strokeWidth={2.5}
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      {/* Empty State */}
      {components.length === 0 && (
        <div className="pointer-events-none flex h-full items-center justify-center px-4 text-center text-xs text-zinc-400">
          Klik tombol + biru di kiri atas untuk menambah ESP32 atau komponen rangkaian.
        </div>
      )}
    </div>
  );
}
