import { useStore } from '../state/store';
import { Segmented } from './ui';

export function HorizonPicker() {
  const { settings, setSettings, isSo } = useStore();
  return (
    <Segmented label="Kỳ dự báo" value={settings.horizon} disabled={!isSo} onChange={(horizon) => setSettings({ ...settings, horizon })}
      options={[{ value: 3, label: '3 tháng' }, { value: 6, label: '6 tháng' }, { value: 12, label: '12 tháng' }]} />
  );
}
