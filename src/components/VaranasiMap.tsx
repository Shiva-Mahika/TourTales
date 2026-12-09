import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';

export interface MapMarkerItem {
  id: number;
  slug: string;
  name: string;
  category: string;
  latitude: number | null;
  longitude: number | null;
  subtitle?: string;
  dayNumber?: number;
  orderIndex?: number;
}

interface VaranasiMapProps {
  markers: MapMarkerItem[];
  showRoute?: boolean;
  heightClass?: string;
  onOpenAttraction?: (slug: string) => void;
}

export function VaranasiMap({
  markers,
  showRoute = false,
  heightClass = 'h-[420px]',
  onOpenAttraction,
}: VaranasiMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onOpenRef = useRef(onOpenAttraction);
  onOpenRef.current = onOpenAttraction;

  const validMarkers = useMemo(
    () =>
      markers.filter(
        (m): m is MapMarkerItem & { latitude: number; longitude: number } =>
          typeof m.latitude === 'number' &&
          typeof m.longitude === 'number' &&
          !Number.isNaN(m.latitude) &&
          !Number.isNaN(m.longitude)
      ),
    [markers]
  );

  const hasMarkers = validMarkers.length > 0;

  // Initialize Leaflet map instance once when container is mounted
  useEffect(() => {
    if (!hasMarkers || !containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [25.3176, 82.9739],
      zoom: 13,
      scrollWheelZoom: false,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      try {
        map.stop();
        map.off();
        group.clearLayers();
        map.remove();
      } catch {
        // Ignore teardown errors if DOM node already detached
      }
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [hasMarkers]);

  // Sync markers and polyline cleanly without destroying map instance
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (validMarkers.length === 0) return;

    const bounds: L.LatLngTuple[] = [];
    const routeCoords: L.LatLngTuple[] = [];

    validMarkers.forEach((item, idx) => {
      const latLng: L.LatLngTuple = [item.latitude, item.longitude];
      bounds.push(latLng);
      routeCoords.push(latLng);

      const badgeLabel = item.dayNumber
        ? `D${item.dayNumber}.${item.orderIndex || idx + 1}`
        : `${idx + 1}`;

      const markerIcon = L.divIcon({
        className: 'tourtales-marker',
        html: `<div style="background:${
          item.dayNumber && item.dayNumber % 2 === 0 ? '#11223A' : '#B85328'
        };color:#FAF8F4;border:2px solid #FAF8F4;border-radius:9999px;min-width:28px;height:28px;padding:0 6px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 3px 10px rgba(17,34,58,0.28);font-family:JetBrains Mono,monospace;">${badgeLabel}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(latLng, { icon: markerIcon }).addTo(group);

      const popupContainer = document.createElement('div');
      popupContainer.style.minWidth = '190px';
      popupContainer.style.fontFamily = 'Plus Jakarta Sans, sans-serif';

      const titleEl = document.createElement('div');
      titleEl.style.fontWeight = '700';
      titleEl.style.color = '#11223A';
      titleEl.style.fontSize = '14px';
      titleEl.textContent = item.name;

      const metaEl = document.createElement('div');
      metaEl.style.color = '#5E6D82';
      metaEl.style.fontSize = '12px';
      metaEl.style.marginTop = '2px';
      metaEl.textContent = item.subtitle ? `${item.category} · ${item.subtitle}` : item.category;

      const actionsEl = document.createElement('div');
      actionsEl.style.display = 'flex';
      actionsEl.style.gap = '10px';
      actionsEl.style.marginTop = '8px';
      actionsEl.style.fontSize = '12px';

      if (onOpenRef.current) {
        const detailBtn = document.createElement('button');
        detailBtn.type = 'button';
        detailBtn.textContent = 'View guide';
        detailBtn.style.color = '#B85328';
        detailBtn.style.fontWeight = '600';
        detailBtn.style.cursor = 'pointer';
        detailBtn.style.background = 'none';
        detailBtn.style.border = 'none';
        detailBtn.style.padding = '0';
        detailBtn.onclick = () => onOpenRef.current?.(item.slug);
        actionsEl.appendChild(detailBtn);
      }

      const dirLink = document.createElement('a');
      dirLink.href = `https://www.openstreetmap.org/directions?to=${item.latitude}%2C${item.longitude}`;
      dirLink.target = '_blank';
      dirLink.rel = 'noopener noreferrer';
      dirLink.textContent = 'Directions';
      dirLink.style.color = '#11223A';
      dirLink.style.fontWeight = '600';
      dirLink.style.textDecoration = 'underline';
      actionsEl.appendChild(dirLink);

      popupContainer.appendChild(titleEl);
      popupContainer.appendChild(metaEl);
      popupContainer.appendChild(actionsEl);

      marker.bindPopup(popupContainer);
    });

    if (showRoute && routeCoords.length > 1) {
      L.polyline(routeCoords, {
        color: '#B85328',
        weight: 2.5,
        opacity: 0.75,
        dashArray: '6, 6',
      }).addTo(group);
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 15, { animate: false });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15, animate: false });
    }
  }, [validMarkers, showRoute]);

  if (!hasMarkers) {
    return (
      <div
        className={`${heightClass} w-full rounded-xl border border-[#DDD5C7] bg-[#F2EDE3] flex items-center justify-center p-6 text-center text-sm text-[#3A4D66]`}
      >
        Verified map coordinates are not yet recorded for this selection.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className={`${heightClass} w-full rounded-xl border border-[#DDD5C7] overflow-hidden bg-[#EBE5D9]`}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E6D82]">
        <span>
          Showing {validMarkers.length} {validMarkers.length === 1 ? 'location' : 'locations'} with
          verified database coordinates
        </span>
        {validMarkers.length > 0 && (
          <a
            href={`https://www.openstreetmap.org/?mlat=${validMarkers[0].latitude}&mlon=${validMarkers[0].longitude}#map=14/${validMarkers[0].latitude}/${validMarkers[0].longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#B85328] hover:underline font-medium"
          >
            Open full OpenStreetMap view
          </a>
        )}
      </div>
    </div>
  );
}
