import type { SceneVariant } from '../types';

export interface CuratedCollection {
  id: 'cliffside-sanctuaries' | 'forest-timber' | 'design-icons';
  title: string;
  subtitle: string;
  propertyCountLabel: string;
  sceneVariant: SceneVariant;
  accentColor: string;
}

export const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    id: 'cliffside-sanctuaries',
    title: 'Cliffside Sanctuaries',
    subtitle: 'Homes suspended between salt air, basalt headlands, and unbroken horizon lines.',
    propertyCountLabel: '4 stays',
    sceneVariant: 'big-sur',
    accentColor: '#3B657A',
  },
  {
    id: 'forest-timber',
    title: 'Forest & Timber',
    subtitle: 'Quiet cabins, A-frames, and larch chalets shaped around cedar, moss, and woodsmoke.',
    propertyCountLabel: '4 stays',
    sceneVariant: 'banff',
    accentColor: '#2F5247',
  },
  {
    id: 'design-icons',
    title: 'Design Icons',
    subtitle: 'Architect-led pavilions, desert monoliths, and courtyard riads crafted for slow light.',
    propertyCountLabel: '4 stays',
    sceneVariant: 'kyoto',
    accentColor: '#B84A2F',
  },
];
