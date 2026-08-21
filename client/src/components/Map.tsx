import { MapPin, ExternalLink } from "lucide-react";

interface MapViewProps {
  address?: string;
  lat?: number;
  lng?: number;
  zoom?: number;
  className?: string;
}

const DEFAULT_ADDRESS = "Carapachay, Buenos Aires, Argentina";

export function MapView({ address, className = "" }: MapViewProps) {
  const displayAddress = address?.trim() || DEFAULT_ADDRESS;
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(displayAddress)}&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(displayAddress)}`;

  return (
    <div className={`overflow-hidden rounded-[28px] border border-[#102a5c]/10 bg-white shadow-xl shadow-[#102a5c]/10 ${className}`}>
      <div className="flex flex-col gap-3 border-b border-[#102a5c]/10 bg-[#102a5c] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#f6c85f]" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-bold">Dónde encontrarnos</h3>
            <p className="mt-1 break-words text-sm text-blue-50">{displayAddress}</p>
          </div>
        </div>
        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#f6c85f] underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6c85f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#102a5c]"
        >
          Abrir en Maps
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
      <iframe
        title={`Mapa de ubicación de NewSwindon: ${displayAddress}`}
        src={mapUrl}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-[300px] w-full border-0 sm:h-[360px]"
        allowFullScreen
      />
    </div>
  );
}

export default MapView;
