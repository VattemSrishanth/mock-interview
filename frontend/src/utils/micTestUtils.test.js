import test from 'node:test';
import assert from 'node:assert/strict';
import { MicAudioTester } from './micTestUtils.js';

function withMockAudioEnv({ hasMedia = true, byteValue = 64, throwOnClose = false } = {}, fn) {
  return (async () => {
  const prevNavigator = globalThis.navigator;
  const prevWindow = globalThis.window;
  const prevRaf = globalThis.requestAnimationFrame;
  const prevCancelRaf = globalThis.cancelAnimationFrame;

  let stoppedTracks = 0;
  let closedCount = 0;
  let cancelledId = null;

  const mockAnalyser = {
    fftSize: 0,
    frequencyBinCount: 4,
    getByteFrequencyData(buf) {
      buf.fill(byteValue);
    },
  };

  class MockAudioContext {
    constructor() {
      this.state = 'running';
    }
    createMediaStreamSource() {
      return { connect() {} };
    }
    createAnalyser() {
      return mockAnalyser;
    }
    close() {
      closedCount += 1;
      this.state = 'closed';
      if (throwOnClose) {
        throw new Error('close failed');
      }
    }
  }

  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: hasMedia
      ? {
          mediaDevices: {
            async getUserMedia(constraints) {
              return {
                constraints,
                getTracks() {
                  return [
                    {
                      stop() {
                        stoppedTracks += 1;
                      },
                    },
                  ];
                },
              };
            },
          },
        }
      : {},
  });

  globalThis.window = { AudioContext: MockAudioContext };
  globalThis.requestAnimationFrame = () => 99;
  globalThis.cancelAnimationFrame = (id) => {
    cancelledId = id;
  };

  try {
    return await fn({
      getMetrics: () => ({ stoppedTracks, closedCount, cancelledId, mockAnalyser }),
    });
  } finally {
    if (prevNavigator === undefined) delete globalThis.navigator;
    else Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNavigator });

    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;

    if (prevRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = prevRaf;

    if (prevCancelRaf === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = prevCancelRaf;
  }
  })();
}

test('MicAudioTester.start rejects when Web Audio mediaDevices is unavailable', async () => {
  await withMockAudioEnv({ hasMedia: false }, async () => {
    const tester = new MicAudioTester(() => {});
    await assert.rejects(() => tester.start(), /Web Audio media devices not supported/i);
  });
});

test('MicAudioTester computes normalized mic levels, clamps to 100, and tears down cleanly on stop', async () => {
  await withMockAudioEnv({ byteValue: 64 }, async ({ getMetrics }) => {
    const levels = [];
    const tester = new MicAudioTester((lvl) => levels.push(lvl));
    await tester.start();

    assert.equal(getMetrics().mockAnalyser.fftSize, 256);
    assert.deepEqual(levels, [50]);

    tester.stop();
    const metrics = getMetrics();
    assert.equal(metrics.cancelledId, 99);
    assert.equal(metrics.stoppedTracks, 1);
    assert.equal(metrics.closedCount, 1);
    assert.deepEqual(levels, [50, 0]);
  });
});

test('MicAudioTester clamps high levels to 100 and ignores close errors during stop', async () => {
  await withMockAudioEnv({ byteValue: 255, throwOnClose: true }, async ({ getMetrics }) => {
    const levels = [];
    const tester = new MicAudioTester((lvl) => levels.push(lvl));
    await tester.start();
    assert.deepEqual(levels, [100]);

    assert.doesNotThrow(() => tester.stop());
    assert.equal(getMetrics().closedCount, 1);
    assert.equal(tester.analyser, null);
    assert.deepEqual(levels, [100, 0]);
  });
});

test('MicAudioTester rejects and cleans up stream when AudioContext throws during setup', async () => {
  await withMockAudioEnv({ byteValue: 64 }, async ({ getMetrics }) => {
    globalThis.window = {
      AudioContext: class BrokenAudioContext {
        constructor() {
          throw new Error('AudioContext init failure');
        }
      },
    };
    const levels = [];
    const tester = new MicAudioTester((lvl) => levels.push(lvl));
    await assert.rejects(() => tester.start(), /AudioContext init failure/);
    assert.equal(getMetrics().stoppedTracks, 1);
    assert.equal(tester.mediaStream, null);
    assert.deepEqual(levels, [0]);
  });
});
