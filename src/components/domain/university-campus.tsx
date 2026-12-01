import { Image } from 'expo-image';
import type { ImageStyle, StyleProp } from 'react-native';

// Local campus photos come from official Medipol, Gelişim, and Okan galleries.
const campusPhotos: Record<string, number[]> = {
  gelisim: [
    require('../../../assets/universities/campuses/gelisim.jpg'),
    require('../../../assets/universities/campuses/gelisim-gallery.jpg'),
    require('../../../assets/universities/campuses/gelisim-1.jpg'),
    require('../../../assets/universities/campuses/gelisim-2.jpg'),
    require('../../../assets/universities/campuses/gelisim-3.jpg'),
  ],
  okan: [require('../../../assets/universities/campuses/okan.jpg')],
  medipol: [require('../../../assets/universities/campuses/medipol.webp')],
};

export function universityCampusImages(logo: string) {
  return campusPhotos[logo] ?? [];
}

export function UniversityCampusPhoto({
  logo,
  index = 0,
  style,
  accessibilityLabel,
  accessible = true,
}: {
  logo: string;
  index?: number;
  style: StyleProp<ImageStyle>;
  accessibilityLabel: string;
  accessible?: boolean;
}) {
  const source = universityCampusImages(logo)[index];
  return source ? <Image source={source} contentFit="cover" style={style} accessible={accessible} accessibilityLabel={accessibilityLabel} /> : null;
}
