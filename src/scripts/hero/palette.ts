export interface HeroPalette {
  skyTop: number;
  skyBottom: number;
  fog: number;
  sun: number;
  sunOpacity: number;
  hemiSky: number;
  hemiGround: number;
  light: number;
  lightIntensity: number;
  terrainLow: number;
  terrainMid: number;
  terrainHigh: number;
  terrainRock: number;
  terrainSnow: number;
  contour: number;
  contourOpacity: number;
  waterDeep: number;
  waterShallow: number;
  waterHighlight: number;
  bird: number;
  starOpacity: number;
}

export const heroPalettes: Record<'light' | 'dark', HeroPalette> = {
  light: {
    skyTop: 0x9dc4e4,
    skyBottom: 0xf3f7fa,
    fog: 0xe4eef4,
    sun: 0xfff3d6,
    sunOpacity: 0.85,
    hemiSky: 0xe7f2f8,
    hemiGround: 0x58706d,
    light: 0xfff4dd,
    lightIntensity: 2.6,
    terrainLow: 0x2d4550,
    terrainMid: 0x5a7080,
    terrainHigh: 0xf7fbff,
    terrainRock: 0x445a68,
    terrainSnow: 0xf9fdff,
    contour: 0x1d4ed8,
    contourOpacity: 0.2,
    waterDeep: 0x14556b,
    waterShallow: 0x38a9c4,
    waterHighlight: 0xe7fbff,
    bird: 0x26363d,
    starOpacity: 0,
  },
  dark: {
    skyTop: 0x02050a,
    skyBottom: 0x0a1526,
    fog: 0x0a1520,
    sun: 0xdbeafe,
    sunOpacity: 0.7,
    hemiSky: 0x11283d,
    hemiGround: 0x05090f,
    light: 0xcfe7ff,
    lightIntensity: 2.2,
    terrainLow: 0x0a1420,
    terrainMid: 0x1c2b3d,
    terrainHigh: 0xdbeafe,
    terrainRock: 0x263449,
    terrainSnow: 0xe8f4ff,
    contour: 0x38bdf8,
    contourOpacity: 0.22,
    waterDeep: 0x0b2f4a,
    waterShallow: 0x0e7490,
    waterHighlight: 0x67e8f9,
    bird: 0xbfdbfe,
    starOpacity: 0.85,
  },
};
