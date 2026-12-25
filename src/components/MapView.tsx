import maplibregl, { type Map as GlMap, type Marker } from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import boundary from '../data/boundary.json';
import type { Level, Project, Source } from '../core/types';

export type Pick = { type: 'source' | 'project'; id: string } | null;
export interface Route { from: [number, number]; to: [number, number]; volume: number }
const HCM: [[number, number], [number, number]] = [[106.05, 10.3], [107.45, 11.45]];
const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const SHAPE: Record<Level, string> = { xanh: '✓', vang: '!', do: '✕' };

const LABELS: [string, number, number, boolean][] = [
  ['TP. Hồ Chí Minh', 106.86, 10.52, false], ['Đồng Nai', 107.32, 11.12, false], ['Tây Ninh', 106.14, 11.3, false],
  ['Lâm Đồng', 107.9, 11.6, false], ['Quần đảo Hoàng Sa (Việt Nam)', 112, 15.5, true], ['Quần đảo Trường Sa (Việt Nam)', 114.4, 9.4, true],
];

/** Bản đồ chỉ dùng ranh giới có sẵn trong phần mềm, không tải nền từ bên ngoài. */
export function MapView({ sources, projects, levels, routes, picked, onPick, theme }: {
  sources: Source[]; projects: Project[]; levels: Record<string, Level>; routes: Route[]; picked: Pick; onPick: (p: Pick) => void; theme: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<GlMap | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let m: GlMap;
    try {
      m = new maplibregl.Map({
        container: box.current!, bounds: HCM, fitBoundsOptions: { padding: 16 }, attributionControl: false, dragRotate: false, minZoom: 3.5, maxZoom: 13,
        style: {
          version: 8,
          sources: {
            land: { type: 'geojson', data: boundary as GeoJSON.FeatureCollection },
            routes: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
          },
          layers: [
            { id: 'sea', type: 'background', paint: { 'background-color': css('--sea') } },
            { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': ['case', ['==', ['get', 'id'], 'p_79'], css('--land-hcm'), css('--land')] } },
            { id: 'edge', type: 'line', source: 'land', paint: { 'line-color': css('--border'), 'line-width': ['case', ['==', ['get', 'id'], 'p_79'], 1.6, 0.7] } },
            { id: 'routes', type: 'line', source: 'routes', layout: { 'line-cap': 'round' }, paint: { 'line-color': css('--supply'), 'line-width': ['get', 'w'], 'line-opacity': 0.75 } },
          ],
        },
      });
    } catch {
      setFailed(true); // máy không hỗ trợ đồ họa 3D
      return;
    }
    m.touchZoomRotate.disableRotation();
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    m.on('load', () => setReady(true));
    for (const [text, lng, lat, island] of LABELS) {
      const el = document.createElement('div');
      el.textContent = text;
      el.style.cssText = `pointer-events:none;color:var(--ink2);font-size:${island ? 11 : 12}px;font-weight:600;white-space:nowrap`;
      if (!island) el.className = 'near-label';
      new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(m);
    }
    const zoomed = () => box.current?.classList.toggle('far', m.getZoom() < 7);
    m.on('zoom', zoomed);
    map.current = m;
    return () => { m.remove(); map.current = null; setReady(false); };
  }, [theme]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const made: Marker[] = [];
    const add = (type: 'source' | 'project', id: string, name: string, lng: number, lat: number, style: string, text: string) => {
      const on = picked?.type === type && picked.id === id;
      const el = document.createElement('button');
      el.type = 'button';
      el.title = name;
      el.setAttribute('aria-label', name);
      el.textContent = text;
      el.style.cssText = `width:26px;height:26px;border:2px solid ${on ? 'var(--ink)' : 'var(--card)'};color:#fff;font-weight:700;font-size:12px;line-height:1;display:grid;place-items:center;box-shadow:0 1px 3px rgb(0 0 0/.4);z-index:${on ? 3 : type === 'project' ? 2 : 1};${style}`;
      el.onclick = (e) => { e.stopPropagation(); onPick({ type, id }); };
      made.push(new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(m));
    };
    for (const s of sources) add('source', s.id, s.name, s.lng, s.lat, 'background:var(--src);border-radius:5px;font-size:10px', s.id);
    for (const p of projects) {
      const l = levels[p.id];
      add('project', p.id, p.name, p.lng, p.lat, `border-radius:50%;background:${{ xanh: '#087d1a', vang: 'var(--warn)', do: 'var(--bad)' }[l]};${l === 'vang' ? 'color:#191919' : ''}`, SHAPE[l]);
    }
    return () => made.forEach((x) => x.remove());
  }, [sources, projects, levels, picked, onPick, theme]);

  useEffect(() => {
    if (!ready) return;
    const max = Math.max(1, ...routes.map((r) => r.volume));
    (map.current?.getSource('routes') as maplibregl.GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: routes.map((r) => ({ type: 'Feature', properties: { w: 1.5 + (4.5 * r.volume) / max }, geometry: { type: 'LineString', coordinates: [r.from, r.to] } })),
    });
  }, [routes, ready]);

  if (failed) return <div className="grid h-full place-items-center p-6 text-center text-ink2">Trình duyệt này không hiển thị được bản đồ. Danh sách bên cạnh vẫn dùng bình thường.</div>;
  return (
    <div className="relative h-full">
      <div ref={box} className="h-full" />
      <div className="absolute top-2 left-2 flex gap-1.5">
        <button type="button" className="btn text-xs" onClick={() => map.current?.fitBounds(HCM, { padding: 16 })}>TP.HCM</button>
        <button type="button" className="btn text-xs" onClick={() => map.current?.fitBounds([[102, 8], [116.5, 23.5]], { padding: 8 })}>Cả nước</button>
      </div>
    </div>
  );
}
