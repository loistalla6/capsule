import type { ReactNode } from 'react';
import { Box } from '@mui/material';

export default function CardGrid({ children, min = 280 }: { children: ReactNode; min?: number }) {
  return <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))` }}>{children}</Box>;
}
