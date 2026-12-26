import capture from '@/data/meteor-2026-11-04-replay.json';

// These labels match the archived pass in SagapSatPassConsole.ino.
// The validated CADU count belongs to the whole capture, never a single sample.
const labels: Record<string, string> = { NOSYNC: 'Searching', SYNCED: 'Frame lock', SYNCING: 'Reacquiring' };

export function createPassReplay(): HTMLDetailsElement {
  const { samples, archived_outcome } = capture;
  const replay = document.createElement('details');
  replay.className = 'pass-replay';
  replay.innerHTML = `
    <summary>Satellite pass replay</summary>
    <div class="pass-body">
      <div class="pass-source">Meteor-M2-3 · 4 Nov 2026</div>
      <div class="pass-controls">
        <output aria-live="polite"></output>
        <button class="pass-play" type="button">Play</button>
      </div>
      <div class="pass-chart" role="group" aria-label="Select a signal-to-noise reading by elapsed time"></div>
      <div class="pass-outcome">Capture result · ${archived_outcome.validated_cadu_frames} validated CADU frames, partial image</div>
      <div class="pass-source">Source · SatDump log from my WNI ground station</div>
    </div>`;
  const chart = replay.querySelector<HTMLElement>('.pass-chart')!;
  const play = replay.querySelector<HTMLButtonElement>('.pass-play')!;
  const reading = replay.querySelector('output')!;
  const end = samples.length - 1;
  let current = 0;
  let timer: number | undefined;

  function select(index: number): void {
    current = index;
    const { elapsed_seconds, snr_db, deframer } = samples[index];
    reading.textContent = `${labels[deframer]} · ${snr_db.toFixed(2)} dB`;
    reading.setAttribute('aria-label', `At ${elapsed_seconds} seconds`);
    bars.forEach((bar, i) => bar.setAttribute('aria-pressed', String(i === index)));
  }

  function pause(): void {
    window.clearInterval(timer);
    timer = undefined;
    play.textContent = current === end ? 'Replay' : 'Play';
  }

  const bars = samples.map(({ elapsed_seconds, snr_db, deframer }, index) => {
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.textContent = elapsed_seconds + 's';
    bar.setAttribute('aria-label', `${elapsed_seconds} seconds, ${snr_db.toFixed(2)} dB, ${labels[deframer]}`);
    bar.style.setProperty('--height', (snr_db / 4 * 100) + '%');
    bar.addEventListener('click', () => {
      select(index);
      pause();
    });
    chart.append(bar);
    return bar;
  });

  play.addEventListener('click', () => {
    if (timer !== undefined) return pause();
    if (current === end) select(0);
    play.textContent = 'Pause';
    timer = window.setInterval(() => {
      if (!replay.open || !replay.isConnected) return pause();
      select(current + 1);
      if (current === end) pause();
    }, 1500);
  });
  replay.addEventListener('toggle', () => {
    if (!replay.open) pause();
  });
  select(0);
  return replay;
}
