"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";
import { TILE_LAYERS } from "../map/map-icons";
import type { Coordinates } from "./location";

interface LocationPickerProps {
  center: Coordinates;
  /** Called when the person moves the map, never for programmatic moves. */
  onMove: (position: Coordinates) => void;
  isDark: boolean;
}

function Movement({ center, onMove }: Pick<LocationPickerProps, "center" | "onMove">) {
  const map = useMap();
  const isMovedByPerson = useRef(false);
  useMapEvents({
    dragstart: () => { isMovedByPerson.current = true; },
    // Fires once the map settles, after the glide that follows a quick swipe
    moveend: () => {
      if (!isMovedByPerson.current) return;
      isMovedByPerson.current = false;
      onMove(map.getCenter());
    },
    click: (e) => onMove(e.latlng),
  });

  useEffect(() => {
    const current = map.getCenter();
    if (Math.abs(current.lat - center.lat) > 1e-6 || Math.abs(current.lng - center.lng) > 1e-6) {
      map.setView([center.lat, center.lng], Math.max(map.getZoom(), 17), { animate: false });
    }
  }, [map, center]);

  return null;
}

/** The pin stays in the middle and the map moves under it: easier than hitting a point with a finger. */
export default function LocationPicker({ center, onMove, isDark }: LocationPickerProps) {
  const layer = TILE_LAYERS[isDark ? "dark" : "light"];
  return (
    <div className="relative isolate h-full w-full">
      <MapContainer center={[center.lat, center.lng]} zoom={16} touchZoom="center" scrollWheelZoom="center" doubleClickZoom="center" className="z-0 h-full w-full">
        <TileLayer attribution={layer.attribution} url={layer.url} />
        <Movement center={center} onMove={onMove} />
      </MapContainer>
      <MapPin
        className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-12 w-12 -translate-x-1/2 -translate-y-[92%] fill-red-600 text-white drop-shadow-lg"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </div>
  );
}
