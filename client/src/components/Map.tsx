/**
 * Mapa de ubicación usando Leaflet + OpenStreetMap (100% gratuito, sin API key)
 * Reemplaza Google Maps de Manus.
 */
import { useEffect, useRef } from 'react';

interface MapViewProps {
  address?: string;
  lat?: number;
  lng?: number;
  zoom?: number;
  className?: string;
}

// Coordenadas de NewSwindon en Carapachay, Buenos Aires
const DEFAULT_LAT = -34.5167;
const DEFAULT_LNG = -58.5667;
const DEFAULT_ZOOM = 15;

export function MapView({ lat = DEFAULT_LAT, lng = DEFAULT_LNG, zoom = DEFAULT_ZOOM, className = "" }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Cargar Leaflet dinámicamente
    const loadLeaflet = async () => {
      // Cargar CSS de Leaflet
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Cargar JS de Leaflet
      if (!(window as any).L) {
        await new Promise<void>((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.onload = () => resolve();
          document.head.appendChild(script);
        });
      }

      const L = (window as any).L;
      if (!mapRef.current || mapInstanceRef.current) return;

      // Crear el mapa
      const map = L.map(mapRef.current).setView([lat, lng], zoom);
      mapInstanceRef.current = map;

      // Usar OpenStreetMap (gratuito)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Marcador personalizado
      const icon = L.divIcon({
        html: `<div style="
          background: #1e40af;
          width: 36px;
          height: 36px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="transform: rotate(45deg); color: white; font-size: 14px;">🏫</div>
        </div>`,
        className: '',
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -36],
      });

      L.marker([lat, lng], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="text-align:center; font-family: sans-serif;">
            <strong style="font-size:14px;">NewSwindon</strong><br/>
            <span style="color:#666; font-size:12px;">Instituto de Inglés</span><br/>
            <span style="font-size:12px;">Carapachay, Buenos Aires</span><br/>
            <a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" 
               style="color:#1e40af; font-size:12px; text-decoration:underline;">
              Ver en Google Maps
            </a>
          </div>
        `)
        .openPopup();
    };

    loadLeaflet().catch(console.error);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [lat, lng, zoom]);

  return (
    <div
      ref={mapRef}
      className={className}
      style={{ width: '100%', height: '100%', minHeight: '300px', borderRadius: 'inherit' }}
    />
  );
}

export default MapView;
