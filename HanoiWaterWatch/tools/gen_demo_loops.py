"""Write the 30-minute demo recordings that keep all three stations running.

Each station repeats its own recording: mostly normal water with small, steady
variation, and one pollution event per loop at a different time on each river,
so the network shows roughly one event every ten minutes rather than one every
few minutes. Simulated data only; never environmental evidence.

    python tools/gen_demo_loops.py
"""
import datetime as dt
import json
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'shared/fixtures/replays'
UNITS = {'ph': 'pH', 'do': 'mg/L', 'turbidity': 'NTU', 'temp': 'degC'}
DECIMALS = {'ph': 2, 'do': 2, 'turbidity': 1, 'temp': 2}
START = dt.datetime(2026, 11, 18, tzinfo=dt.timezone.utc)
STEP_S = 5          # one reading every 5 seconds
LENGTH_S = 30 * 60  # loop length

# baseline, noise, and the pollution event: channel, start s, length s, level, frame mode
STATIONS = {
    'tlh-demo': dict(seed=11, base={'ph': 7.21, 'do': 6.40, 'turbidity': 18.4, 'temp': 27.25},
                     event=('turbidity', 240, 90, 176.0, 'spike_turb')),
    'kng-demo': dict(seed=23, base={'ph': 7.05, 'do': 5.90, 'turbidity': 24.0, 'temp': 27.80},
                     event=('do', 840, 110, 2.1, 'do_drop')),
    'nhu-demo': dict(seed=37, base={'ph': 7.38, 'do': 6.10, 'turbidity': 21.0, 'temp': 26.90},
                     event=('ph', 1440, 100, 5.55, 'gradual_ph')),
}
NOISE = {'ph': 0.04, 'do': 0.12, 'turbidity': 1.6, 'temp': 0.05}


def frames(seed, base, event):
    rng = random.Random(seed)
    channel, start, length, level, mode = event
    for seq in range(LENGTH_S // STEP_S + 1):
        t = seq * STEP_S
        readings = {}
        for key, value in base.items():
            v = value + rng.gauss(0, NOISE[key])
            if key == 'temp':  # slow warming and cooling across the loop
                v += 0.35 * math.sin(2 * math.pi * t / LENGTH_S)
            readings[key] = {'v': round(v, DECIMALS[key]), 'u': UNITS[key], 'q': 'ok', 'raw': None, 'gen': 'input'}
        frame_mode = 'manual'
        if start <= t < start + length:
            # 15 s ramp into and out of the event, so it looks like water changing, not a switch
            share = min(1, (t - start + STEP_S) / 15, (start + length - t) / 15)
            v = base[channel] + (level - base[channel]) * share + rng.gauss(0, abs(level) * 0.02)
            readings[channel].update(v=round(v, DECIMALS[channel]), gen='profile')
            frame_mode = mode
        stamp = (START + dt.timedelta(seconds=t)).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
        yield {'seq': seq, 'measured_at': stamp, 'time_source': 'server', 'uptime_ms': t * 1000,
               'buffered': False, 'mode': frame_mode, 'readings': readings}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, spec in STATIONS.items():
        with (OUT / (name + '.jsonl')).open('w', encoding='utf-8', newline='\n') as out:
            for f in frames(spec['seed'], spec['base'], spec['event']):
                out.write(json.dumps({'t_offset_ms': f['uptime_ms'], 'frames': [f]}, separators=(',', ':')) + '\n')
        print('wrote', name)


if __name__ == '__main__':
    main()
