'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sun,
  Terminal,
  Trash2,
} from 'lucide-react';
import WokwiCircuitCanvas, {
  INITIAL_COMPONENTS,
  INITIAL_WIRES,
} from './WokwiCircuitCanvas';
import { SUPPORTED_LIBRARIES } from '../lib/arduinoLibraries';

const PRESETS = [
  {
    id: 'esp32-hello',
    label: 'ESP32 Serial & Blink (Arduino)',
    stdin: '',
    code: `void setup() {
  // put your setup code here, to run once:
  Serial.begin(115200);
  Serial.println("Hello, ESP32!");
  pinMode(2, OUTPUT);
}

void loop() {
  // put your main code here, to run repeatedly:
  digitalWrite(2, HIGH);
  delay(400);
  digitalWrite(2, LOW);
  delay(400);
}
`,
  },
  {
    id: 'hello',
    label: 'Hello World (C++)',
    stdin: '',
    code: `#include <iostream>
using namespace std;

int main() {
    cout << "Halo dari Virtual Lab MAN Sidoarjo!" << endl;
    cout << "Siap menjalankan kode C++ via Jobe Server." << endl;
    return 0;
}
`,
  },
  {
    id: 'stdin',
    label: 'Input & Output (std::cin)',
    stdin: 'Budi\n17',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string nama;
    int umur;

    getline(cin, nama);
    cin >> umur;

    cout << "Nama: " << nama << endl;
    cout << "Umur: " << umur << " tahun" << endl;
    return 0;
}
`,
  },
  {
    id: 'pattern',
    label: 'Perulangan & Pola',
    stdin: '5',
    code: `#include <iostream>
using namespace std;

int main() {
    int n = 5;
    if (!(cin >> n)) n = 5;

    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) {
            cout << "* ";
        }
        cout << endl;
    }
    return 0;
}
`,
  },
];

function serializeDiagram(components, wires) {
  return JSON.stringify(
    {
      version: 1,
      author: 'MANSDA VLab',
      editor: 'wokwi',
      parts: components.map((c) => ({
        type: c.type,
        id: c.id,
        top: c.y,
        left: c.x,
        attrs: c.props || {},
      })),
      connections: wires.map((w) =>
        Array.isArray(w.waypoints) && w.waypoints.length > 0
          ? [
              `${w.from.compId}:${w.from.pin}`,
              `${w.to.compId}:${w.to.pin}`,
              w.color,
              w.waypoints,
            ]
          : [
              `${w.from.compId}:${w.from.pin}`,
              `${w.to.compId}:${w.to.pin}`,
              w.color,
            ]
      ),
    },
    null,
    2
  );
}

function parseDiagramJson(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || !Array.isArray(parsed.parts) || !Array.isArray(parsed.connections)) {
    throw new Error('Struktur diagram.json harus memiliki array "parts" dan "connections".');
  }
  const nextComponents = parsed.parts.map((p, idx) => ({
    id: String(p.id || `part-${idx + 1}`),
    type: String(p.type || 'wokwi-led'),
    x: Number.isFinite(Number(p.left)) ? Number(p.left) : 80,
    y: Number.isFinite(Number(p.top)) ? Number(p.top) : 80,
    props: p.attrs && typeof p.attrs === 'object' ? p.attrs : {},
  }));
  const nextWires = parsed.connections
    .filter((conn) => Array.isArray(conn) && conn.length >= 2)
    .map((conn, idx) => {
      const [fromStr, toStr, color = '#22c55e', waypoints] = conn;
      const [fromComp, ...fromPinParts] = String(fromStr).split(':');
      const [toComp, ...toPinParts] = String(toStr).split(':');
      const validWaypoints = Array.isArray(waypoints)
        ? waypoints.filter(
            (pt) => pt && Number.isFinite(Number(pt.x)) && Number.isFinite(Number(pt.y))
          )
        : [];
      return {
        id: `w-json-${idx + 1}`,
        from: { compId: fromComp, pin: fromPinParts.join(':') },
        to: { compId: toComp, pin: toPinParts.join(':') },
        color: String(color || '#22c55e'),
        ...(validWaypoints.length > 0 ? { waypoints: validWaypoints } : {}),
      };
    });
  return { nextComponents, nextWires };
}

export default function VLabWorkspace() {
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('sketch'); // 'sketch' | 'diagram' | 'libraries' | 'stdin'
  const [libSearch, setLibSearch] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState(PRESETS[0].id);
  const [code, setCode] = useState(PRESETS[0].code);
  const [stdin, setStdin] = useState(PRESETS[0].stdin);

  const [components, setComponents] = useState(INITIAL_COMPONENTS);
  const [wires, setWires] = useState(INITIAL_WIRES);
  const [diagramDraft, setDiagramDraft] = useState(() =>
    serializeDiagram(INITIAL_COMPONENTS, INITIAL_WIRES)
  );
  const [diagramError, setDiagramError] = useState('');

  const [splitPercent, setSplitPercent] = useState(48);
  const [serialOpen, setSerialOpen] = useState(true);
  const [serialHeight, setSerialHeight] = useState(195);
  const [serialInput, setSerialInput] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);

  const [compiledSig, setCompiledSig] = useState('');
  const [output, setOutput] = useState(
    'Klik tombol Start hijau di kanvas (atau Ctrl+Enter) untuk compile dan menjalankan simulasi.'
  );
  // 'idle' | 'compiling' | 'running' | 'paused' | 'success' | 'error'
  const [simStatus, setSimStatus] = useState('idle');
  const [statusLabel, setStatusLabel] = useState('Siap');
  const [executionTimeMs, setExecutionTimeMs] = useState(null);
  const [simElapsedMs, setSimElapsedMs] = useState(0);
  const [copied, setCopied] = useState(false);
  const [simState, setSimState] = useState({
    ledOn: false,
    pins: {},
    servoPins: {},
    servoAngle: 0,
    lcdText: '',
  });

  const mainSplitRef = useRef(null);
  const rightPaneRef = useRef(null);
  const runRef = useRef(null);
  const outputEndRef = useRef(null);
  const simStatusRef = useRef('idle');
  const engineRef = useRef({
    phase: 'setup',
    index: 0,
    setupEvents: [],
    loopEvents: [],
    timerId: null,
    clockId: null,
    cycleHasDelay: false,
    runToken: 0,
  });

  const isDark = theme === 'dark';

  useEffect(() => {
    simStatusRef.current = simStatus;
  }, [simStatus]);

  useEffect(() => {
    if (autoScroll) {
      outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [output, autoScroll]);

  const handleDiagramChange = useCallback((nextComponents, nextWires) => {
    setComponents(nextComponents);
    setWires(nextWires);
    setDiagramDraft(serializeDiagram(nextComponents, nextWires));
    setDiagramError('');
  }, []);

  const handleDiagramEditorChange = (val) => {
    const nextText = val ?? '';
    setDiagramDraft(nextText);
    try {
      const { nextComponents, nextWires } = parseDiagramJson(nextText);
      setComponents(nextComponents);
      setWires(nextWires);
      setDiagramError('');
    } catch (err) {
      setDiagramError(err.message || 'JSON tidak valid');
    }
  };

  const sensorValues = useMemo(() => {
    const out = {
      dhtTemp: 28,
      dhtHum: 62,
      distanceCm: 42,
      analogVal: 2048,
      rfidPresent: true,
      rfidUid: 'DE AD BE EF',
      digitalPins: {},
    };

    const controllerIds = new Set(
      components
        .filter(
          (c) =>
            c.type === 'esp32-devkit-30pin' || c.type === 'wokwi-arduino-uno'
        )
        .map((c) => c.id)
    );

    const resolveBoardPinNum = (pinName) => {
      const m = String(pinName || '').match(/^D?(\d+)$/i);
      return m ? m[1] : null;
    };

    const setConnectedPin = (compId, val) => {
      for (const w of wires) {
        if (w.from.compId === compId && controllerIds.has(w.to.compId)) {
          const p = resolveBoardPinNum(w.to.pin);
          if (p !== null) out.digitalPins[p] = val ? 1 : 0;
        } else if (w.to.compId === compId && controllerIds.has(w.from.compId)) {
          const p = resolveBoardPinNum(w.from.pin);
          if (p !== null) out.digitalPins[p] = val ? 1 : 0;
        }
      }
    };

    for (const c of components) {
      if (c.type === 'wokwi-dht22') {
        out.dhtTemp = c.props?.temperature ?? 28;
        out.dhtHum = c.props?.humidity ?? 62;
      } else if (c.type === 'wokwi-hc-sr04') {
        out.distanceCm = c.props?.distanceCm ?? 42;
      } else if (c.type === 'wokwi-potentiometer') {
        out.analogVal = Math.round(((c.props?.value ?? 50) / 100) * 4095);
      } else if (c.type === 'wokwi-gas-sensor') {
        const lvl = c.props?.level ?? 25;
        out.analogVal = Math.round((lvl / 100) * 4095);
        setConnectedPin(c.id, lvl >= 50);
      } else if (c.type === 'custom-raindrops') {
        const wet = c.props?.wet ?? 0;
        out.analogVal = Math.round((wet / 100) * 4095);
        setConnectedPin(c.id, wet >= 50);
      } else if (c.type === 'custom-soil-moisture') {
        const moist = c.props?.moisture ?? 40;
        out.analogVal = Math.round((moist / 100) * 4095);
        setConnectedPin(c.id, moist >= 50);
      } else if (c.type === 'custom-mfrc522') {
        out.rfidPresent = c.props?.cardPresent !== false;
        out.rfidUid = c.props?.uid || 'DE AD BE EF';
      } else if (c.type === 'wokwi-pushbutton') {
        setConnectedPin(c.id, Boolean(c.props?.pressed));
      } else if (c.type === 'wokwi-slide-switch') {
        setConnectedPin(c.id, Number(c.props?.value) > 0);
      } else if (
        c.type === 'wokwi-flame-sensor' ||
        c.type === 'wokwi-small-sound-sensor' ||
        c.type === 'custom-line-tracking'
      ) {
        setConnectedPin(c.id, Boolean(c.props?.detected));
      }
    }

    return out;
  }, [components, wires]);

  const circuitSig = useMemo(() => {
    const compSig = components
      .map((c) => `${c.id}:${c.type}:${c.props?.color || ''}`)
      .sort()
      .join('|');
    const wireSig = wires
      .map((w) => `${w.from.compId}.${w.from.pin}->${w.to.compId}.${w.to.pin}`)
      .sort()
      .join('|');
    return `${compSig}__${wireSig}__${JSON.stringify(sensorValues)}`;
  }, [components, wires, sensorValues]);

  const currentSig = `${code}\n__STDIN__\n${stdin}\n__CIRCUIT__\n${circuitSig}`;
  const needsRecompile = Boolean(compiledSig && currentSig !== compiledSig);

  const stopEngineTimers = useCallback(() => {
    const eng = engineRef.current;
    if (eng.timerId) {
      clearTimeout(eng.timerId);
      eng.timerId = null;
    }
    if (eng.clockId) {
      clearInterval(eng.clockId);
      eng.clockId = null;
    }
  }, []);

  useEffect(() => {
    return () => stopEngineTimers();
  }, [stopEngineTimers]);

  const startClock = useCallback(() => {
    if (engineRef.current.clockId) {
      clearInterval(engineRef.current.clockId);
    }
    engineRef.current.clockId = setInterval(() => {
      if (simStatusRef.current === 'running') {
        setSimElapsedMs((prev) => prev + 100);
      }
    }, 100);
  }, []);

  const stepSimulationRef = useRef(null);

  const stepSimulation = useCallback(() => {
    if (simStatusRef.current !== 'running') return;
    const eng = engineRef.current;

    let safety = 0;
    while (safety < 500) {
      safety += 1;
      const list = eng.phase === 'setup' ? eng.setupEvents : eng.loopEvents;

      if (eng.index >= list.length) {
        if (eng.phase === 'setup') {
          eng.phase = 'loop';
          eng.index = 0;
          eng.cycleHasDelay = false;
          if (eng.loopEvents.length === 0) {
            return;
          }
          continue;
        }

        const hadDelay = eng.cycleHasDelay;
        eng.index = 0;
        eng.cycleHasDelay = false;
        if (!hadDelay) {
          eng.timerId = setTimeout(() => stepSimulationRef.current?.(), 300);
          return;
        }
        continue;
      }

      const ev = list[eng.index];
      eng.index += 1;

      if (ev.type === 'serial') {
        setOutput((prev) => {
          const next = prev + ev.text;
          return next.length > 12000 ? next.slice(-12000) : next;
        });
        const upper = ev.text.toUpperCase();
        const servoMatch = upper.match(/SERVO\s+(\d+)/);
        const lcdMatch = ev.text.match(/LCD:\s*(.+)/i);
        if (servoMatch || lcdMatch) {
          setSimState((prev) => ({
            ...prev,
            servoAngle: servoMatch ? Number(servoMatch[1]) : prev.servoAngle,
            lcdText: lcdMatch ? lcdMatch[1].trim() : prev.lcdText,
          }));
        }
      } else if (ev.type === 'pin') {
        setSimState((prev) => ({
          ...prev,
          ledOn: ev.pin === '2' || ev.pin === '13' ? ev.value : prev.ledOn,
          pins: { ...prev.pins, [ev.pin]: ev.value },
        }));
      } else if (ev.type === 'servo') {
        setSimState((prev) => ({
          ...prev,
          servoAngle: ev.angle,
          servoPins: { ...prev.servoPins, [ev.pin]: ev.angle },
        }));
      } else if (ev.type === 'lcd') {
        setSimState((prev) => ({
          ...prev,
          lcdText: ev.text,
        }));
      } else if (ev.type === 'delay') {
        eng.cycleHasDelay = true;
        const waitMs = Math.max(10, Math.min(ev.ms, 5000));
        eng.timerId = setTimeout(() => stepSimulationRef.current?.(), waitMs);
        return;
      }
    }

    eng.timerId = setTimeout(() => stepSimulationRef.current?.(), 50);
  }, []);

  useEffect(() => {
    stepSimulationRef.current = stepSimulation;
  }, [stepSimulation]);

  const handleStop = useCallback(() => {
    engineRef.current.runToken += 1;
    stopEngineTimers();
    simStatusRef.current = 'idle';
    setSimStatus('idle');
    setStatusLabel('Stopped');
    setSimElapsedMs(0);
    setSimState({ ledOn: false, pins: {}, servoPins: {}, servoAngle: 0, lcdText: '' });
  }, [stopEngineTimers]);

  const handleStartOrCompile = useCallback(async () => {
    if (!code.trim()) {
      stopEngineTimers();
      simStatusRef.current = 'error';
      setSimStatus('error');
      setStatusLabel('Kode Kosong');
      setSerialOpen(true);
      setOutput('[Error]\nKode tidak boleh kosong.');
      setSimState({ ledOn: false, pins: {}, servoPins: {}, servoAngle: 0, lcdText: '' });
      return;
    }

    stopEngineTimers();
    const myToken = ++engineRef.current.runToken;
    const targetSig = `${code}\n__STDIN__\n${stdin}\n__CIRCUIT__\n${circuitSig}`;

    simStatusRef.current = 'compiling';
    setSimStatus('compiling');
    setStatusLabel('Compiling...');
    setExecutionTimeMs(null);
    setSimElapsedMs(0);
    setSerialOpen(true);
    setSimState({ ledOn: false, pins: {}, servoPins: {}, servoAngle: 0, lcdText: '' });

    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, stdin, sensorValues }),
      });

      if (engineRef.current.runToken !== myToken) return;

      const data = await res.json();

      if (!res.ok) {
        simStatusRef.current = 'error';
        setSimStatus('error');
        setStatusLabel('Gagal');
        setOutput(`[Error ${res.status}]\n${data.error || 'Terjadi kesalahan pada server.'}`);
        return;
      }

      const textOutput = data.output ?? '';
      const hasError =
        Boolean(data.cmpinfo) ||
        Boolean(data.stderr) ||
        (typeof data.outcome === 'number' && data.outcome !== 15);

      setExecutionTimeMs(data.executionTimeMs ?? null);
      setCompiledSig(targetSig);

      if (hasError) {
        simStatusRef.current = 'error';
        setSimStatus('error');
        setStatusLabel(data.statusLabel || 'Compile Error');
        setOutput(textOutput);
        setSimState({ ledOn: false, pins: {}, servoPins: {}, servoAngle: 0, lcdText: '' });
        return;
      }

      if (data.arduinoMode) {
        const eng = engineRef.current;
        eng.phase = 'setup';
        eng.index = 0;
        eng.cycleHasDelay = false;
        eng.setupEvents = Array.isArray(data.setupEvents) ? data.setupEvents : [];
        eng.loopEvents = Array.isArray(data.loopEvents) ? data.loopEvents : [];

        setOutput('');
        simStatusRef.current = 'running';
        setSimStatus('running');
        setStatusLabel('Running');
        startClock();
        stepSimulation();
        return;
      }

      const upperOut = textOutput.toUpperCase();
      const nextPins = { ...(data.pins || {}) };
      for (const m of upperOut.matchAll(/(?:PIN\s*|GPIO\s*|D)(\d+)\s+(HIGH|ON|LOW|OFF)/g)) {
        nextPins[m[1]] = m[2] === 'HIGH' || m[2] === 'ON';
      }
      const ledDetected =
        upperOut.includes('LED ON') ||
        upperOut.includes('HIGH') ||
        upperOut.includes('NYALA');
      const ledOff =
        upperOut.includes('LED OFF') ||
        upperOut.includes('LOW') ||
        upperOut.includes('MATI');
      const servoMatch = upperOut.match(/SERVO\s+(\d+)/);
      const lcdMatch = textOutput.match(/LCD:\s*(.+)/i);

      setOutput(textOutput);
      setSimState((prev) => ({
        ledOn: ledDetected ? true : ledOff ? false : prev.ledOn,
        pins: { ...prev.pins, ...nextPins },
        servoAngle: servoMatch ? Number(servoMatch[1]) : prev.servoAngle,
        lcdText: lcdMatch ? lcdMatch[1].trim() : prev.lcdText,
      }));
      simStatusRef.current = 'success';
      setSimStatus('success');
      setStatusLabel(data.statusLabel || 'Sukses');
    } catch (err) {
      if (engineRef.current.runToken !== myToken) return;
      simStatusRef.current = 'error';
      setSimStatus('error');
      setStatusLabel('Koneksi Gagal');
      setOutput(`[Network Error]\nTidak dapat terhubung ke /api/run: ${err.message}`);
      setSimState({ ledOn: false, pins: {}, servoPins: {}, servoAngle: 0, lcdText: '' });
    }
  }, [code, stdin, sensorValues, circuitSig, stopEngineTimers, startClock, stepSimulation]);

  const handlePause = useCallback(() => {
    if (simStatusRef.current !== 'running') return;
    stopEngineTimers();
    simStatusRef.current = 'paused';
    setSimStatus('paused');
    setStatusLabel('Paused');
  }, [stopEngineTimers]);

  const handleResume = useCallback(() => {
    if (simStatusRef.current !== 'paused') return;
    if (needsRecompile) {
      handleStartOrCompile();
      return;
    }
    simStatusRef.current = 'running';
    setSimStatus('running');
    setStatusLabel('Running');
    startClock();
    stepSimulation();
  }, [needsRecompile, handleStartOrCompile, startClock, stepSimulation]);

  useEffect(() => {
    if (simStatus !== 'running') return;
    if (!compiledSig || currentSig === compiledSig) return;

    const debounce = setTimeout(() => {
      handleStartOrCompile();
    }, 650);

    return () => clearTimeout(debounce);
  }, [simStatus, currentSig, compiledSig, handleStartOrCompile]);

  useEffect(() => {
    runRef.current = handleStartOrCompile;
  }, [handleStartOrCompile]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Resizable vertical split between Editor (left) and Simulation (right)
  const startVerticalResize = (e) => {
    e.preventDefault();
    const container = mainSplitRef.current;
    if (!container) return;

    const onMove = (ev) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.max(24, Math.min(76, Math.round(pct * 10) / 10)));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.cursor = '';
    };
    document.body.style.cursor = 'col-resize';
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Resizable horizontal split for Serial Monitor drawer inside right pane
  const startSerialResize = (e) => {
    e.preventDefault();
    const pane = rightPaneRef.current;
    if (!pane) return;

    const onMove = (ev) => {
      const rect = pane.getBoundingClientRect();
      const nextH = rect.bottom - ev.clientY;
      setSerialHeight(Math.max(96, Math.min(rect.height - 160, Math.round(nextH))));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.cursor = '';
    };
    document.body.style.cursor = 'row-resize';
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handlePresetChange = (e) => {
    handleStop();
    const nextId = e.target.value;
    const preset = PRESETS.find((item) => item.id === nextId);
    if (!preset) return;
    setSelectedPresetId(nextId);
    setCode(preset.code);
    setStdin(preset.stdin);
    setCompiledSig('');
    setOutput('Klik tombol Start hijau di kanvas (atau Ctrl+Enter) untuk compile dan menjalankan simulasi.');
    setStatusLabel('Siap');
  };

  const handleReset = () => {
    handleStop();
    const preset = PRESETS.find((item) => item.id === selectedPresetId) || PRESETS[0];
    setCode(preset.code);
    setStdin(preset.stdin);
    setCompiledSig('');
    setOutput('Kode dikembalikan ke template awal.');
    setStatusLabel('Siap');
    setExecutionTimeMs(null);
  };

  const handleCopy = async () => {
    try {
      const textToCopy =
        activeTab === 'diagram'
          ? diagramDraft
          : activeTab === 'libraries'
            ? includedLibsText
            : activeTab === 'stdin'
              ? stdin
              : code;
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const activeLibraryHeaders = useMemo(() => {
    const found = new Set();
    const regex = /^\s*#\s*include\s*[<"]([^>"]+)[>"]\s*$/gm;
    let m;
    while ((m = regex.exec(code)) !== null) {
      found.add(m[1].trim().toLowerCase());
    }
    return found;
  }, [code]);

  const includedLibNames = SUPPORTED_LIBRARIES.filter((lib) =>
    lib.aliases.some((a) => activeLibraryHeaders.has(a.toLowerCase()))
  ).map((lib) => lib.id);
  const includedLibsText = `# Wokwi Library List\n${includedLibNames.join('\n')}`;

  const filteredLibraries = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    if (!q) return SUPPORTED_LIBRARIES;
    return SUPPORTED_LIBRARIES.filter(
      (lib) =>
        lib.name.toLowerCase().includes(q) ||
        lib.header.toLowerCase().includes(q) ||
        lib.category.toLowerCase().includes(q) ||
        lib.description.toLowerCase().includes(q)
    );
  }, [libSearch]);

  const toggleLibraryInclude = (lib) => {
    const isIncluded = lib.aliases.some((a) =>
      activeLibraryHeaders.has(a.toLowerCase())
    );
    if (isIncluded) {
      const escaped = lib.aliases
        .map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('|');
      const removeRegex = new RegExp(
        `^\\s*#\\s*include\\s*[<"](?:${escaped})[>"]\\s*\\n?`,
        'gmi'
      );
      setCode((prev) => prev.replace(removeRegex, ''));
    } else {
      setCode((prev) => `${lib.sampleInclude}\n${prev}`);
    }
  };

  const handleKeypadPress = useCallback((key) => {
    setStdin((prev) => `${prev}${key}`);
    setOutput((prev) => `${prev}${prev && !prev.endsWith('\n') ? '\n' : ''}[Keypad] ${key}\n`);
  }, []);

  const handleSendSerialInput = (e) => {
    e.preventDefault();
    if (!serialInput.trim()) return;
    const line = serialInput;
    setStdin((prev) => (prev ? `${prev}\n${line}` : line));
    setOutput((prev) => `${prev}${prev && !prev.endsWith('\n') ? '\n' : ''}> ${line}\n`);
    setSerialInput('');
  };

  const handleEditorMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runRef.current?.();
    });
  };

  const statusColorClass =
    simStatus === 'running' || simStatus === 'success'
      ? isDark
        ? 'text-emerald-400'
        : 'text-emerald-700'
      : simStatus === 'error'
        ? isDark
          ? 'text-rose-400'
          : 'text-rose-700'
        : simStatus === 'compiling' || simStatus === 'paused'
          ? isDark
            ? 'text-amber-400'
            : 'text-amber-700'
          : isDark
            ? 'text-zinc-400'
            : 'text-zinc-600';

  const tabClass = (isActive) =>
    isActive
      ? isDark
        ? 'rounded-t-md bg-[#1e1e1e] text-white border-t border-x border-zinc-700/80 font-semibold'
        : 'rounded-t-md bg-white text-zinc-900 border-t border-x border-zinc-300 font-semibold'
      : isDark
        ? 'text-zinc-400 hover:text-zinc-200'
        : 'text-zinc-600 hover:text-zinc-900';

  return (
    <div
      className={`flex min-h-screen lg:h-screen flex-col lg:overflow-hidden ${
        isDark ? 'bg-[#121212] text-zinc-100' : 'bg-[#ececec] text-zinc-900'
      }`}
    >
      {/* Wokwi-style 44px Top Header */}
      <header
        className={`flex h-11 shrink-0 items-center justify-between gap-3 border-b px-3 ${
          isDark
            ? 'border-zinc-800 bg-[#121212]'
            : 'border-zinc-300 bg-[#1a1a1a] text-zinc-100'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-sm font-bold tracking-tight text-white whitespace-nowrap">
            MANSDA VLab
          </h1>

          <select
            aria-label="Pilih contoh program"
            value={selectedPresetId}
            onChange={handlePresetChange}
            className="h-7 max-w-[210px] truncate rounded bg-[#2a2a2a] px-2.5 text-xs font-medium text-zinc-100 border border-zinc-700 outline-none focus:border-blue-500"
          >
            {PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleReset}
            disabled={simStatus === 'compiling'}
            title="Reset kode ke template"
            className="hidden sm:inline-flex h-7 items-center gap-1.5 rounded bg-[#2a2a2a] px-2.5 text-xs font-medium text-zinc-200 border border-zinc-700 transition hover:bg-[#353535] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Salin isi tab aktif"
            className="hidden md:inline-flex h-7 items-center gap-1.5 rounded bg-[#2a2a2a] px-2.5 text-xs font-medium text-zinc-200 border border-zinc-700 transition hover:bg-[#353535]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Salin</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className={`hidden sm:inline text-xs font-medium ${statusColorClass}`}>
            {statusLabel}
            {needsRecompile && simStatus === 'paused' ? ' (Perlu compile ulang)' : ''}
          </span>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-200 transition hover:bg-zinc-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Resizable Split Workspace */}
      <main
        ref={mainSplitRef}
        className="flex flex-1 flex-col lg:flex-row min-h-0 lg:overflow-hidden"
      >
        {/* Left Pane: Code / diagram.json / stdin Tabs */}
        <section
          style={{ ['--left-pane-width']: `${splitPercent}%` }}
          className={`flex flex-col h-[320px] lg:h-auto lg:w-[var(--left-pane-width)] lg:shrink-0 overflow-hidden ${
            isDark ? 'bg-[#1e1e1e]' : 'bg-white'
          }`}
        >
          {/* Wokwi-style Folder Tab Bar */}
          <div
            role="tablist"
            aria-label="File proyek"
            className={`flex h-9 shrink-0 items-end gap-1 border-b px-2 pt-1 ${
              isDark
                ? 'border-zinc-800 bg-[#181818]'
                : 'border-zinc-300 bg-[#f0f0f0]'
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sketch'}
              onClick={() => setActiveTab('sketch')}
              className={`h-8 px-3 text-xs transition ${tabClass(activeTab === 'sketch')}`}
            >
              sketch.ino
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'diagram'}
              onClick={() => setActiveTab('diagram')}
              className={`h-8 px-3 text-xs transition ${tabClass(activeTab === 'diagram')}`}
            >
              diagram.json
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'libraries'}
              onClick={() => setActiveTab('libraries')}
              className={`h-8 px-3 text-xs transition ${tabClass(activeTab === 'libraries')}`}
            >
              Library Manager
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stdin'}
              onClick={() => setActiveTab('stdin')}
              className={`h-8 px-3 text-xs transition ${tabClass(activeTab === 'stdin')}`}
            >
              stdin.txt
            </button>
          </div>

          {/* Active Editor Content */}
          <div className="relative flex-1 min-h-0">
            {activeTab === 'sketch' && (
              <Editor
                height="100%"
                defaultLanguage="cpp"
                language="cpp"
                theme={isDark ? 'vs-dark' : 'vs'}
                value={code}
                onChange={(val) => setCode(val ?? '')}
                onMount={handleEditorMount}
                options={{
                  fontSize: 13.5,
                  fontFamily: 'var(--font-geist-mono), monospace',
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  padding: { top: 12, bottom: 12 },
                  smoothScrolling: true,
                }}
              />
            )}

            {activeTab === 'diagram' && (
              <div className="flex h-full flex-col">
                {diagramError && (
                  <div className="border-b border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-400">
                    {diagramError}
                  </div>
                )}
                <div className="flex-1 min-h-0">
                  <Editor
                    height="100%"
                    defaultLanguage="json"
                    language="json"
                    theme={isDark ? 'vs-dark' : 'vs'}
                    value={diagramDraft}
                    onChange={handleDiagramEditorChange}
                    options={{
                      fontSize: 13,
                      fontFamily: 'var(--font-geist-mono), monospace',
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      padding: { top: 12, bottom: 12 },
                    }}
                  />
                </div>
              </div>
            )}

            {activeTab === 'libraries' && (
              <div className="vlab-scroll flex h-full flex-col overflow-auto p-3">
                <div className="mb-3 flex flex-col gap-2">
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
                    <input
                      type="text"
                      value={libSearch}
                      onChange={(e) => setLibSearch(e.target.value)}
                      placeholder="Cari library ESP32 (Keypad, DHT, Servo, MFRC522, LCD)..."
                      aria-label="Cari library ESP32"
                      className={`w-full rounded border py-1.5 pl-8 pr-3 text-xs outline-none ${
                        isDark
                          ? 'border-zinc-700 bg-[#141414] text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500'
                          : 'border-zinc-300 bg-zinc-50 text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600'
                      }`}
                    />
                  </div>
                  <p className={`text-[11px] ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Klik + Include untuk menambahkan header library ke sketch.ino dan libraries.txt.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  {filteredLibraries.map((lib) => {
                    const isIncluded = lib.aliases.some((a) =>
                      activeLibraryHeaders.has(a.toLowerCase())
                    );
                    return (
                      <div
                        key={lib.id}
                        className={`flex items-start justify-between gap-3 rounded border p-2.5 ${
                          isDark
                            ? 'border-zinc-800 bg-[#161616]'
                            : 'border-zinc-200 bg-zinc-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold">{lib.name}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                                isDark
                                  ? 'bg-zinc-800 text-zinc-300'
                                  : 'bg-zinc-200 text-zinc-700'
                              }`}
                            >
                              {lib.header}
                            </span>
                            <span className="text-[10px] text-zinc-400">
                              {lib.category}
                            </span>
                          </div>
                          <p
                            className={`mt-1 text-[11px] ${
                              isDark ? 'text-zinc-400' : 'text-zinc-600'
                            }`}
                          >
                            {lib.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleLibraryInclude(lib)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition ${
                            isIncluded
                              ? 'bg-emerald-600 text-white hover:bg-rose-600'
                              : isDark
                                ? 'border border-zinc-700 bg-[#252525] text-zinc-100 hover:bg-zinc-700'
                                : 'border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100'
                          }`}
                        >
                          {isIncluded ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Terpasang</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3 w-3" />
                              <span>Include</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'stdin' && (
              <div className="flex h-full flex-col p-3">
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="vlab-stdin-tab"
                    className={`text-xs font-medium ${
                      isDark ? 'text-zinc-300' : 'text-zinc-700'
                    }`}
                  >
                    Input Standar (dibaca oleh std::cin dan Serial.read)
                  </label>
                  {stdin && (
                    <button
                      type="button"
                      onClick={() => setStdin('')}
                      className="text-xs text-zinc-400 hover:text-zinc-200"
                    >
                      Kosongkan
                    </button>
                  )}
                </div>
                <textarea
                  id="vlab-stdin-tab"
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Masukkan data input per baris..."
                  className={`flex-1 w-full resize-none rounded border p-3 font-mono text-xs outline-none ${
                    isDark
                      ? 'border-zinc-700 bg-[#141414] text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500'
                      : 'border-zinc-300 bg-zinc-50 text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600'
                  }`}
                />
              </div>
            )}
          </div>
        </section>

        {/* Draggable Vertical Splitter (Desktop) */}
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Geser kanan kiri untuk mengubah lebar editor dan simulasi"
          aria-valuemin={24}
          aria-valuemax={76}
          aria-valuenow={Math.round(splitPercent)}
          onPointerDown={startVerticalResize}
          onDoubleClick={() => setSplitPercent(50)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setSplitPercent((p) => Math.max(24, p - 2));
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              setSplitPercent((p) => Math.min(76, p + 2));
            }
          }}
          title="Geser kanan/kiri untuk ubah ukuran (klik ganda untuk 50/50)"
          className={`hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center transition-colors ${
            isDark
              ? 'bg-[#2a2a2a] hover:bg-blue-600'
              : 'bg-zinc-300 hover:bg-blue-600'
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-8 w-0.5 rounded-full ${
              isDark ? 'bg-zinc-500' : 'bg-zinc-500'
            }`}
          />
        </div>

        {/* Right Pane: Simulation Canvas + Resizable Serial Monitor */}
        <section
          ref={rightPaneRef}
          className="flex flex-1 flex-col min-h-[520px] lg:min-h-0 min-w-0 overflow-hidden"
        >
          {/* Simulation Tab Header */}
          <div
            className={`flex h-9 shrink-0 items-center justify-between border-b px-2 pt-1 ${
              isDark
                ? 'border-zinc-800 bg-[#181818]'
                : 'border-zinc-300 bg-[#f0f0f0]'
            }`}
          >
            <div className="flex items-end gap-2">
              <div
                className={`flex h-8 items-center rounded-t-md border-t border-x px-3 text-xs font-semibold ${
                  isDark
                    ? 'border-zinc-700/80 bg-[#2c2c2c] text-white'
                    : 'border-zinc-300 bg-[#d8d8d8] text-zinc-900'
                }`}
              >
                Simulation
              </div>
            </div>

            {executionTimeMs !== null && (
              <span
                className={`pr-2 font-mono text-[11px] tabular-nums ${
                  isDark ? 'text-zinc-400' : 'text-zinc-600'
                }`}
              >
                compile {executionTimeMs} ms
              </span>
            )}
          </div>

          {/* Wokwi Circuit Canvas */}
          <WokwiCircuitCanvas
            theme={theme}
            components={components}
            wires={wires}
            onDiagramChange={handleDiagramChange}
            simState={simState}
            simStatus={simStatus}
            simElapsedMs={simElapsedMs}
            needsRecompile={needsRecompile}
            onStartOrCompile={handleStartOrCompile}
            onPause={handlePause}
            onResume={handleResume}
            onStop={handleStop}
            onKeypadPress={handleKeypadPress}
          />

          {/* Resizable Serial Monitor Drawer */}
          {serialOpen ? (
            <div
              style={{ height: serialHeight }}
              className={`flex shrink-0 flex-col border-t ${
                isDark
                  ? 'border-zinc-700 bg-[#1e1e1e] text-zinc-100'
                  : 'border-zinc-300 bg-[#f4f4f4] text-zinc-900'
              }`}
            >
              {/* Horizontal Resize Handle */}
              <div
                role="separator"
                tabIndex={0}
                aria-orientation="horizontal"
                aria-label="Geser atas bawah untuk mengubah tinggi Serial Monitor"
                aria-valuemin={96}
                aria-valuemax={420}
                aria-valuenow={serialHeight}
                onPointerDown={startSerialResize}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSerialHeight((h) => Math.min(420, h + 16));
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSerialHeight((h) => Math.max(96, h - 16));
                  }
                }}
                title="Geser atas/bawah untuk ubah tinggi Serial Monitor"
                className={`h-1.5 w-full shrink-0 cursor-row-resize transition-colors ${
                  isDark ? 'hover:bg-blue-600' : 'hover:bg-blue-600'
                }`}
              />

              {/* Serial Output Area */}
              <div className="vlab-scroll flex-1 overflow-auto px-3 py-2 font-mono text-xs leading-relaxed">
                <pre
                  className={`whitespace-pre-wrap break-words ${
                    simStatus === 'error'
                      ? isDark
                        ? 'text-rose-400'
                        : 'text-rose-700'
                      : isDark
                        ? 'text-zinc-100'
                        : 'text-zinc-900'
                  }`}
                >
                  {output ||
                    (simStatus === 'running'
                      ? 'Simulasi berjalan...'
                      : 'Serial Monitor siap.')}
                </pre>
                <div ref={outputEndRef} />
              </div>

              {/* Wokwi-style Serial Input & Bottom Controls Bar */}
              <div
                className={`flex h-9 shrink-0 items-center gap-1.5 border-t px-2 ${
                  isDark
                    ? 'border-zinc-700 bg-[#181818]'
                    : 'border-zinc-300 bg-white'
                }`}
              >
                <form
                  onSubmit={handleSendSerialInput}
                  className="flex flex-1 items-center gap-1.5 min-w-0"
                >
                  <input
                    type="text"
                    value={serialInput}
                    onChange={(e) => setSerialInput(e.target.value)}
                    placeholder="Kirim teks ke Serial / stdin (Enter)..."
                    aria-label="Kirim input ke Serial Monitor"
                    className={`h-7 flex-1 min-w-0 rounded border px-2 font-mono text-xs outline-none ${
                      isDark
                        ? 'border-zinc-700 bg-[#121212] text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500'
                        : 'border-zinc-300 bg-zinc-50 text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600'
                    }`}
                  />
                  <button
                    type="submit"
                    aria-label="Kirim input"
                    title="Kirim ke stdin"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border transition ${
                      isDark
                        ? 'border-zinc-700 bg-[#252525] text-zinc-200 hover:bg-zinc-700'
                        : 'border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => setAutoScroll((v) => !v)}
                  aria-label={autoScroll ? 'Jeda auto-scroll' : 'Aktifkan auto-scroll'}
                  title={autoScroll ? 'Jeda auto-scroll' : 'Lanjutkan auto-scroll'}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border transition ${
                    !autoScroll
                      ? 'border-amber-500/60 bg-amber-500/20 text-amber-400'
                      : isDark
                        ? 'border-zinc-700 bg-[#252525] text-zinc-200 hover:bg-zinc-700'
                        : 'border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {autoScroll ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setOutput('')}
                  aria-label="Bersihkan Serial Monitor"
                  title="Bersihkan output"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border transition ${
                    isDark
                      ? 'border-zinc-700 bg-[#252525] text-zinc-200 hover:bg-zinc-700'
                      : 'border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setSerialOpen(false)}
                  aria-label="Tutup panel Serial Monitor"
                  title="Sembunyikan Serial Monitor"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border transition ${
                    isDark
                      ? 'border-zinc-700 bg-[#252525] text-zinc-200 hover:bg-zinc-700'
                      : 'border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div
              className={`flex h-9 shrink-0 items-center justify-between border-t px-3 ${
                isDark
                  ? 'border-zinc-700 bg-[#181818] text-zinc-300'
                  : 'border-zinc-300 bg-[#f0f0f0] text-zinc-700'
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-medium">
                <Terminal className="h-3.5 w-3.5" />
                Serial Monitor
              </span>
              <button
                type="button"
                onClick={() => setSerialOpen(true)}
                aria-label="Buka panel Serial Monitor"
                className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-xs ${
                  isDark
                    ? 'border-zinc-700 bg-[#252525] hover:bg-zinc-700'
                    : 'border-zinc-300 bg-white hover:bg-zinc-100'
                }`}
              >
                <ChevronUp className="h-3.5 w-3.5" />
                Buka
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
