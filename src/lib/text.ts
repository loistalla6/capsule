/** Minuscule et sans accents, pour une recherche tolérante. */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

/** Couleur du badge selon le mode d'admission d'une école. */
export const accesColor = (acces: string): 'success' | 'default' | 'warning' =>
  acces === 'Sur dossier' ? 'success' : acces === 'Se renseigner' ? 'default' : 'warning';
