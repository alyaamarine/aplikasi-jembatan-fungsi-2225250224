/** Memuat konten dari folder content/ (dibundel saat build, tetap offline). */
import modulesList from '../../content/modules.json';

const modFiles = import.meta.glob('../../content/modules/*.json', { eager: true, import: 'default' });
const itemFiles = import.meta.glob('../../content/items/*.json', { eager: true, import: 'default' });

export const itemsById = new Map(Object.values(itemFiles).flat().map((i) => [i.id, i]));
export const moduleContent = Object.fromEntries(Object.values(modFiles).map((m) => [m.id, m]));
export { modulesList };
