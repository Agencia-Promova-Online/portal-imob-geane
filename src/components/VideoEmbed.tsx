import React from 'react';
import { Play } from 'lucide-react';

interface VideoEmbedProps {
  linkVideo: string;
  titulo: string;
}

export function VideoEmbed({ linkVideo, titulo }: VideoEmbedProps) {
  return (
    <div className="mb-8" data-aos="fade-up" data-aos-duration="600" data-aos-delay="400">
      <div className="flex items-center space-x-2 mb-4">
        <Play className="text-blue-600" size={24} />
        <h2 className="text-2xl font-bold text-gray-900">Vídeo do Imóvel</h2>
      </div>
      
      <div className="relative w-full h-80 rounded-lg overflow-hidden shadow-md">
        <iframe
          src={linkVideo}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          title={`Vídeo do imóvel: ${titulo}`}
          className="w-full h-full"
        />
      </div>
    </div>
  );
}