import { useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { historyOptions } from './api';
import { Empty, QueryState, useText } from './common';
import { formatHistoryTick, formatTime, formatValue, historyInterval, mergeHistorySeries, mergeHistoryTail, withGaps } from './domain';
import { demoMode } from './features';
import type { Sensor } from './types';
import sensorTypes from '../../shared/registry/sensor_types.json';

const channels = [
  { channel: 'ph', color: '#007982', orientation: 'left' },
  { channel: 'do', color: '#245bbb', orientation: 'right', dash: '6 3' },
  { channel: 'turbidity', color: '#985300', orientation: 'left', dash: '2 3' },
  { channel: 'temp', color: '#7648a9', orientation: 'right', dash: '8 3 2 3' },
] as const;

export default function CombinedHistoryChart({ code, sensors, window, bucket, disconnected }: {
  code: string;
  sensors: Sensor[];
  window: { from: string; to: string };
  bucket: string;
  disconnected: boolean;
}) {
  const { t, i18n } = useTranslation(), text = useText();
  const [hidden, setHidden] = useState<string[]>([]);
  const [axisWidth, setAxisWidth] = useState(40);
  const { from, to } = window;
  const series = channels.flatMap(item => {
    const sensor = sensors.find(sensor => sensor.channel === item.channel);
    if (!sensor) return [];
    const spec = sensorTypes.types[item.channel];
    return [{ ...item, sensor, label: text(spec.label), unit: spec.unit_display }];
  });
  const histories = useQueries({ queries: series.map(item => historyOptions(code, item.channel, from, to, bucket)) });
  const data = mergeHistorySeries(series.map(({ channel, sensor }, index) => {
    const history = histories[index].data;
    const points = history?.points ?? [];
    const withinRange = sensor.measured_at && Date.parse(sensor.measured_at) <= Date.parse(to);
    return { channel, points: withGaps(disconnected || !withinRange ? points : mergeHistoryTail(points, sensor, from), historyInterval(history?.bucket)) };
  }));
  const loading = histories.some(query => query.isLoading);
  const error = histories.find(query => query.isError)?.error;
  const gridAxis = series.find(item => !hidden.includes(item.channel))?.channel;
  const label = t('combinedHistory');
  const compact = new Intl.NumberFormat(i18n.language, { notation: 'compact', maximumFractionDigits: 1 });
  return <section className="dashboard-chart" aria-label={label}>
    <div className="section-heading"><div><h3>{label}</h3>
      <p>{demoMode ? t('demoSource') : t('historicalSource')} · {t('combinedHistoryScales')}</p></div></div>
    <QueryState loading={loading} error={error}/>
    {!data.some(row => series.some(item => row[item.channel] != null)) ? !loading && <Empty>{t('noHistory')}</Empty> : <>
      <div className="chart-series" role="group" aria-label={t('chartSeries')}>
        {series.map(item => <button key={item.channel} type="button" aria-pressed={!hidden.includes(item.channel)}
          onClick={() => setHidden(previous => previous.includes(item.channel) ? previous.filter(channel => channel !== item.channel) : [...previous, item.channel])}>
          <span style={{ background: item.color }} aria-hidden="true"/>{item.label}{item.unit !== item.label && ' · ' + item.unit}
        </button>)}
      </div>
      <ResponsiveContainer width="100%" height={285} minWidth={0} onResize={width => setAxisWidth(width < 450 ? 30 : 42)}>
        <LineChart data={data} margin={{ left: 4, right: 4, top: 10, bottom: 4 }}>
          {gridAxis && <CartesianGrid yAxisId={gridAxis} vertical={false} stroke="#dce8e5" strokeDasharray="3 4"/>}
          <XAxis dataKey="time" type="number" scale="time" domain={['dataMin', 'dataMax']} minTickGap={35}
            tickFormatter={time => formatHistoryTick(time, from, to, i18n.language)} tick={{ fontSize: 10 }}/>
          {series.map(item => <YAxis key={item.channel} yAxisId={item.channel} orientation={item.orientation}
            hide={hidden.includes(item.channel)} width={axisWidth} stroke={item.color} domain={['auto', 'auto']}
            tickFormatter={value => compact.format(value)} tick={{ fontSize: 10 }}/>) }
          <Tooltip labelFormatter={time => formatTime(new Date(Number(time)).toISOString(), i18n.language)}
            formatter={(value, name, entry) => {
              const item = series.find(item => item.channel === entry.dataKey);
              return [item && typeof value === 'number' ? formatValue(value, item.sensor.decimals, i18n.language) + ' ' + item.unit : '—', name];
            }}/>
          {series.map(item => <Line key={item.channel} dataKey={item.channel} yAxisId={item.channel} name={item.label}
            stroke={item.color} strokeWidth={2} strokeDasharray={'dash' in item ? item.dash : undefined}
            hide={hidden.includes(item.channel)} dot={false} activeDot={{ r: 4 }} connectNulls={false} isAnimationActive={false}/>) }
        </LineChart>
      </ResponsiveContainer>
    </>}
  </section>;
}
