"use client";

import L from "leaflet";
import { useEffect, useRef, useState } from "react";

export type Pin = {
  id: string;
  lat: number;
  lng: number;
  title: string;
  caption?: string;
  href?: string;
};

const tileURL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const mapCredit =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const indonesia: L.LatLngExpression = [-2.4, 116.4];

export default function JobMap({
  pins,
  focus,
  onPick,
  onMarkerSelect,
}: {
  pins: Pin[];
  focus?: { id: string };
  onPick?: (lat: number, lng: number) => void;
  onMarkerSelect?: (ids: string[]) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<Map<string, L.Marker>>(new Map());
  const [tileIssue, setTileIssue] = useState(false);

  useEffect(() => {
    if (!host.current) return;
    const instance = L.map(host.current, {
      scrollWheelZoom: false,
      minZoom: 3,
      worldCopyJump: true,
    }).setView(indonesia, 5);
    const tiles = L.tileLayer(tileURL, {
      maxZoom: 19,
      attribution: mapCredit,
      keepBuffer: 1,
    });
    tiles.on("tileerror", () => setTileIssue(true));
    tiles.on("tileload", () => setTileIssue(false));
    tiles.addTo(instance);
    instance.attributionControl.setPrefix(false);
    map.current = instance;
    const observer = new ResizeObserver(() => instance.invalidateSize());
    observer.observe(host.current);
    return () => {
      observer.disconnect();
      instance.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current;
    if (!instance || !onPick) return;
    const handle = ({ latlng }: L.LeafletMouseEvent) =>
      onPick(Number(latlng.lat.toFixed(6)), Number(latlng.wrap().lng.toFixed(6)));
    instance.on("click", handle);
    return () => {
      instance.off("click", handle);
    };
  }, [onPick]);

  const picking = Boolean(onPick);
  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    const points = new Map<string, L.Marker>();
    markers.current = points;
    const layer = L.layerGroup().addTo(instance);
    const icon = L.divIcon({
      className: "job-pin-frame",
      html: '<span class="job-pin"></span>',
      iconSize: [44, 44],
      iconAnchor: [22, 40],
      popupAnchor: [0, -31],
    });
    const byLocation = new Map<string, Pin[]>();
    for (const pin of pins) {
      const coordinate = pin.lat.toFixed(6) + "," + pin.lng.toFixed(6);
      const atPoint = byLocation.get(coordinate);
      if (atPoint) atPoint.push(pin);
      else byLocation.set(coordinate, [pin]);
    }
    for (const group of byLocation.values()) {
      const first = group[0];
      const label = group.length === 1 ? first.title : group.length + " lowongan di titik ini";
      const marker = L.marker([first.lat, first.lng], {
        icon,
        title: label,
        alt: label,
        keyboard: true,
      }).addTo(layer);
      const popup = document.createElement("div");
      popup.className = "job-popup";
      for (const pin of group) {
        const entry = document.createElement("div");
        entry.className = "job-popup-entry";
        const title = document.createElement("strong");
        title.textContent = pin.title;
        entry.append(title);
        if (pin.caption) {
          const details = document.createElement("div");
          details.textContent = pin.caption;
          entry.append(details);
        }
        if (pin.href) {
          const link = document.createElement("a");
          link.href = pin.href;
          link.textContent = "Lihat detail lowongan";
          entry.append(link);
        }
        popup.append(entry);
        points.set(pin.id, marker);
      }
      marker.bindPopup(popup, { maxHeight: 230 });
      if (onMarkerSelect) {
        const ids = group.map((pin) => pin.id);
        marker.on("click", () => onMarkerSelect(ids));
      }
    }
    if (!picking && byLocation.size === 1) {
      instance.setView([pins[0].lat, pins[0].lng], 12);
    } else if (!picking && pins.length > 1) {
      instance.fitBounds(
        pins.map((pin) => [pin.lat, pin.lng]),
        { padding: [38, 38], maxZoom: 13 },
      );
    }
    return () => {
      layer.remove();
    };
  }, [onMarkerSelect, pins, picking]);

  useEffect(() => {
    if (!focus) return;
    const instance = map.current;
    const marker = markers.current.get(focus.id);
    if (instance && marker) {
      instance.setView(marker.getLatLng(), Math.max(instance.getZoom(), 12));
      marker.openPopup();
    }
  }, [focus, pins]);

  return (
    <div className={picking ? "job-map picker-map" : "job-map"}>
      <div
        ref={host}
        className="job-map-canvas"
        role="region"
        aria-label={picking ? "Pilih lokasi pekerjaan di peta" : "Peta lowongan kerja"}
      />
      {tileIssue ? (
        <div className="map-message">
          Peta dasar belum termuat. Pin dan daftar tetap bisa digunakan.
        </div>
      ) : null}
    </div>
  );
}
