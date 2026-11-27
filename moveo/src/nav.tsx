import { createContext, useContext } from 'react';
import type { Side } from './lib/tests';

export type Route =
  | { name: 'clients' }
  | { name: 'clientForm'; clientId?: string }
  | { name: 'client'; clientId: string }
  | { name: 'visit'; visitId: string }
  | { name: 'pick'; visitId: string; testId?: string; side?: Side }
  | { name: 'camera'; visitId: string; testId: string; side: Side }
  | { name: 'review'; measurementId: string }
  | { name: 'settings' };

export interface Nav {
  push: (r: Route) => void;
  replace: (r: Route) => void;
  back: () => void;
}

export const NavCtx = createContext<Nav>(null as unknown as Nav);
export const useNav = () => useContext(NavCtx);
