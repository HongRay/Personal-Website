import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ZoneId } from '@/lib/world/zones';

/** The home page section that opens each zone. */
const SECTIONS: Record<ZoneId, string> = {
  arena: 'top',
  wilds: 'about',
  tower: 'tower',
  keep: 'keep',
  academy: 'academy',
  forge: 'skills',
  village: 'projects',
  frontier: 'frontier',
  camp: 'contact',
};

/** Jumps to a zone on the home page from anywhere on the site. */
export function useTravel() {
  const navigate = useNavigate();
  return useCallback((zone: ZoneId) => navigate(zone === 'arena' ? '/' : `/#${SECTIONS[zone]}`), [navigate]);
}
