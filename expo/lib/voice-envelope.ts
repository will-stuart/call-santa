/** Audio-only shaping: no random or time-driven pretend speech. */
export function speechLevel(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0.008) return 0;
  // Lift quiet speech without flattening normal speech into maximum brightness.
  return Math.min(1, Math.pow(Math.max(0, (raw - 0.008) / 0.65), 0.58));
}
export function followLevel(previous: number, target: number, elapsedMs: number): number {
  const old = Number.isFinite(previous) ? Math.max(0, Math.min(1, previous)) : 0;
  const next = Number.isFinite(target) ? Math.max(0, Math.min(1, target)) : 0;
  const tau = next > old ? 24 : 140;
  return old + (next - old) * (1 - Math.exp(-Math.max(0, Math.min(100, elapsedMs)) / tau));
}
export function frequencyBands(data: Uint8Array): [number, number, number] {
  if (!data.length) return [0, 0, 0];
  const result: [number, number, number] = [0, 0, 0];
  for (let band = 0; band < 3; band++) {
    const start = Math.floor(data.length * band / 3);
    const end = Math.floor(data.length * (band + 1) / 3);
    let sum = 0;
    for (let i = start; i < end; i++) sum += (data[i] ?? 0) / 255;
    result[band] = sum / Math.max(1, end - start);
  }
  return result;
}
