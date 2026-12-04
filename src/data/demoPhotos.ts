/**
 * Portraits de démonstration : vraies photos de jeunes professionnels africains, licence Unsplash
 * (usage libre, affichage par lien direct comme le demande Unsplash). Aucune image générée par IA.
 * À remplacer par les photos réelles des étudiants dès qu'ils publient leur PorteCV.
 */
const base = "https://images.unsplash.com/photo-";

export const DEMO_WOMEN = [
  "1530785602389-07594beb8b73",
  "1561406636-b80293969660",
  "1573497491765-dccce02b29df",
  "1592520113018-180c8bc831c9",
  "1645736353780-e70a7d508088",
  "1611432579402-7037e3e2c1e4",
] as const;

export const DEMO_MEN = [
  "1605980776566-0486c3ac7617",
  "1595211877493-41a4e5f236b3",
  "1610903866883-c280999dcc0e",
  "1588178454780-441fa5b99fa5",
  "1596529257881-85dfcdc8f880",
  "1620932934121-64b011924f08",
] as const;

/** URL d'un portrait recadré sur le visage, au format carré (ou w×h) */
export const portrait = (id: string, w = 200, h = w) =>
  `${base}${id}?w=${w}&h=${h}&fit=crop&crop=faces&q=80&auto=format`;

export const womanPhoto = (i: number, w?: number, h?: number) => portrait(DEMO_WOMEN[i % DEMO_WOMEN.length], w, h);
export const manPhoto = (i: number, w?: number, h?: number) => portrait(DEMO_MEN[i % DEMO_MEN.length], w, h);
