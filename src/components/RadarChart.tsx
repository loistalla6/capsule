import { Box, useTheme } from '@mui/material';
import { DIMENSION_INFO } from '../data/questions';
import { DIMENSIONS, type Scores } from '../data/types';

/** Graphique radar SVG des 6 dimensions RIASEC (0–100). */
export default function RadarChart({ scores, size = 300 }: { scores: Scores; size?: number }) {
  const theme = useTheme();
  const c = size / 2;
  const r = size / 2 - 44;
  const angle = (i: number) => (Math.PI * 2 * i) / DIMENSIONS.length - Math.PI / 2;
  const point = (i: number, v: number) => [c + Math.cos(angle(i)) * r * v, c + Math.sin(angle(i)) * r * v] as const;
  const poly = DIMENSIONS.map((d, i) => point(i, scores[d] / 100).join(',')).join(' ');
  const grid = theme.palette.divider;

  return (
    <Box
      component="svg"
      viewBox={`0 0 ${size} ${size}`}
      sx={{ width: '100%', maxWidth: size, height: 'auto', display: 'block', mx: 'auto' }}
      role="img"
      aria-label={`Profil : ${DIMENSIONS.map((d) => `${DIMENSION_INFO[d].nom} ${scores[d]}%`).join(', ')}`}
    >
      {[0.25, 0.5, 0.75, 1].map((lvl) => (
        <polygon key={lvl} points={DIMENSIONS.map((_, i) => point(i, lvl).join(',')).join(' ')} fill="none" stroke={grid} />
      ))}
      {DIMENSIONS.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke={grid} />;
      })}
      <polygon points={poly} fill={theme.palette.primary.main} fillOpacity={0.25} stroke={theme.palette.primary.main} strokeWidth={2.5} strokeLinejoin="round" />
      {DIMENSIONS.map((d, i) => {
        const [x, y] = point(i, scores[d] / 100);
        return <circle key={d} cx={x} cy={y} r={4} fill={DIMENSION_INFO[d].color} />;
      })}
      {DIMENSIONS.map((d, i) => {
        const [x, y] = point(i, 1.22);
        return (
          <text key={d} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight={700} fill={theme.palette.text.primary}>
            {DIMENSION_INFO[d].nom}
          </text>
        );
      })}
    </Box>
  );
}
