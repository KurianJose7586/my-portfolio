import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kurian Jose Portfolio',
    short_name: 'Kurian.AI',
    description: 'AI engineer: smart glasses, office software, retrieval, speech and legal tech',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F2EC',
    theme_color: '#F7D046',
    icons: [
      {
        src: '/icon.png',
        sizes: '408x612',
        type: 'image/png',
      },
    ],
  };
}
