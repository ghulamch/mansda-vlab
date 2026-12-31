import { resolveLibraryPrelude } from '../../lib/arduinoLibraries';

const JOBE_OUTCOME_LABELS = {
  11: 'Compile Error',
  12: 'Runtime Error',
  13: 'Time Limit Exceeded',
  15: 'Sukses',
  17: 'Memory Limit Exceeded',
  19: 'Illegal System Call',
  20: 'Internal Error',
};

function isArduinoSketch(code) {
  const withoutComments = code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
  const hasMain = /\b(?:int|void|signed)\s+main\s*\(/.test(withoutComments);
  if (hasMain) return false;
  return (
    /\bvoid\s+setup\s*\(/.test(withoutComments) ||
    /\bvoid\s+loop\s*\(/.test(withoutComments)
  );
}

function wrapArduinoSketch(code, sensorValues = {}) {
  const withoutComments = code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
  const hasSetup = /\bvoid\s+setup\s*\(/.test(withoutComments);
  const hasLoop = /\bvoid\s+loop\s*\(/.test(withoutComments);

  const { prelude, sanitizedUserCode, pinInitStmt } = resolveLibraryPrelude(
    code,
    sensorValues
  );

  const epilogue = `
int main() {
  ${pinInitStmt}
  std::cout << "[[VLAB_PHASE:SETUP]]";
  ${hasSetup ? 'setup();' : ''}
  std::cout << "[[VLAB_PHASE:LOOP]]";
  ${
    hasLoop
      ? `for (int _vlab_iter = 0; _vlab_iter < 2; _vlab_iter++) {
    loop();
  }`
      : ''
  }
  return 0;
}
`;

  return `${prelude}\n#line 1 "main.cpp"\n${sanitizedUserCode}\n${epilogue}`;
}

function parsePhaseEvents(segment) {
  const events = [];
  const pins = {};
  const tokenRegex = /\[\[VLAB_(PIN|DELAY|SERVO|LCD):([^\]]+)\]\]/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      const text = segment.slice(lastIndex, match.index);
      if (text) {
        events.push({ type: 'serial', text });
      }
    }
    const kind = match[1];
    const payload = match[2];
    if (kind === 'PIN') {
      const [pinStr, valStr] = payload.split(':');
      const val = valStr === '1';
      pins[pinStr] = val;
      events.push({ type: 'pin', pin: pinStr, value: val });
    } else if (kind === 'DELAY') {
      const ms = Number(payload);
      if (Number.isFinite(ms) && ms > 0) {
        events.push({ type: 'delay', ms });
      }
    } else if (kind === 'SERVO') {
      const [pinStr, angleStr] = payload.split(':');
      const angle = Number(angleStr);
      if (Number.isFinite(angle)) {
        events.push({ type: 'servo', pin: pinStr, angle });
      }
    } else if (kind === 'LCD') {
      events.push({ type: 'lcd', text: payload.replace(/\\n/g, '\n') });
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < segment.length) {
    const tail = segment.slice(lastIndex);
    if (tail) {
      events.push({ type: 'serial', text: tail });
    }
  }

  const cleanText = segment.replace(tokenRegex, '');
  return { events, pins, cleanText };
}

function extractVLabMarkers(rawStdout) {
  const setupMarker = '[[VLAB_PHASE:SETUP]]';
  const loopMarker = '[[VLAB_PHASE:LOOP]]';

  if (rawStdout.includes(setupMarker) || rawStdout.includes(loopMarker)) {
    const afterSetup = rawStdout.includes(setupMarker)
      ? rawStdout.split(setupMarker).slice(1).join(setupMarker)
      : rawStdout;
    const [setupRaw, loopRaw = ''] = afterSetup.split(loopMarker);

    const setupParsed = parsePhaseEvents(setupRaw || '');
    const loopParsed = parsePhaseEvents(loopRaw || '');

    return {
      cleanStdout: setupParsed.cleanText + loopParsed.cleanText,
      setupEvents: setupParsed.events,
      loopEvents: loopParsed.events,
      pinEvents: [...setupParsed.events, ...loopParsed.events].filter(
        (e) => e.type === 'pin' || e.type === 'delay'
      ),
      pins: { ...setupParsed.pins, ...loopParsed.pins },
    };
  }

  const parsed = parsePhaseEvents(rawStdout);
  return {
    cleanStdout: parsed.cleanText,
    setupEvents: parsed.events,
    loopEvents: [],
    pinEvents: parsed.events.filter((e) => e.type === 'pin' || e.type === 'delay'),
    pins: parsed.pins,
  };
}

export async function POST(request) {
  const startedAt = Date.now();

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: 'Format request JSON tidak valid.' },
        { status: 400 }
      );
    }

    const { code, stdin = '', sensorValues = {} } = body ?? {};

    if (!code || typeof code !== 'string' || !code.trim()) {
      return Response.json(
        { error: 'Kode tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const jobeUrl = process.env.JOBE_SERVER_URL?.trim();
    if (!jobeUrl) {
      return Response.json(
        { error: 'JOBE_SERVER_URL belum dikonfigurasi di .env.local.' },
        { status: 500 }
      );
    }

    const arduinoMode = isArduinoSketch(code);
    const sourceCode = arduinoMode
      ? wrapArduinoSketch(code, sensorValues)
      : code;

    const endpoint = `${jobeUrl.replace(/\/+$/, '')}/jobe/index.php/restapi/runs`;
    const headers = {
      'Content-Type': 'application/json',
      ...(process.env.JOBE_API_KEY
        ? { 'X-API-KEY': process.env.JOBE_API_KEY }
        : {}),
    };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        run_spec: {
          language_id: 'cpp',
          sourcefilename: 'main.cpp',
          sourcecode: sourceCode,
          input: typeof stdin === 'string' ? stdin : '',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return Response.json(
        { error: `Jobe server error (${res.status}): ${errText}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const executionTimeMs = Date.now() - startedAt;
    const statusLabel =
      JOBE_OUTCOME_LABELS[data.outcome] || `Outcome ${data.outcome ?? '-'}`;

    if (data.cmpinfo) {
      return Response.json({
        output: `[Compile Error]\n${data.cmpinfo}`,
        stdout: '',
        stderr: '',
        cmpinfo: data.cmpinfo,
        outcome: data.outcome,
        statusLabel: 'Compile Error',
        executionTimeMs,
        arduinoMode,
        pins: {},
        pinEvents: [],
        setupEvents: [],
        loopEvents: [],
      });
    }

    const { cleanStdout, pinEvents, setupEvents, loopEvents, pins } =
      extractVLabMarkers(data.stdout || '');

    let result = cleanStdout;
    if (data.stderr) {
      result += (result ? '\n' : '') + `[Runtime Error]\n${data.stderr}`;
    }

    return Response.json({
      output: result || 'Program selesai dijalankan (tanpa output).',
      stdout: cleanStdout,
      stderr: data.stderr || '',
      cmpinfo: '',
      outcome: data.outcome,
      statusLabel,
      executionTimeMs,
      arduinoMode,
      pins,
      pinEvents,
      setupEvents,
      loopEvents,
    });
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      return Response.json(
        { error: 'Waktu tunggu ke Jobe Server habis (timeout 15 detik).' },
        { status: 504 }
      );
    }

    return Response.json(
      { error: `Gagal menghubungi Jobe Server: ${err.message}` },
      { status: 500 }
    );
  }
}
