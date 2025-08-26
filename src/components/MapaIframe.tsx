import React from 'react';
import { MapPin } from 'lucide-react';

interface MapaIframeProps {
  linkLocalizacao: string;
  titulo: string;
}

export function MapaIframe({ linkLocalizacao, titulo }: MapaIframeProps) {
  return (
    <div className="mb-8" data-aos="fade-up" data-aos-duration="600" data-aos-delay="200">
      <div className="flex items-center space-x-2 mb-4">
        <MapPin className="text-blue-600" size={24} />
        <h2 className="text-2xl font-bold text-gray-900">Localização</h2>
      </div>
      
      <div className="relative w-full h-80 rounded-lg overflow-hidden shadow-md">
        <iframe
          src={linkLocalizacao}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`Localização do imóvel: ${titulo}`}
          className="w-full h-full"
        />
      </div>
    </div>
  );
}