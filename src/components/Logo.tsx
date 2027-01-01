import { Box, Typography } from '@mui/material';

export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box
        component="svg"
        viewBox="0 0 64 64"
        sx={{ width: size, height: size, flexShrink: 0 }}
        aria-hidden
      >
        <rect width="64" height="64" rx="16" fill="#0b1120" />
        <rect x="14" y="22" width="36" height="20" rx="10" fill="none" stroke="#0fbf85" strokeWidth="5" />
        <path d="M32 22h8a10 10 0 0 1 0 20h-8z" fill="#0fbf85" />
      </Box>
      <Typography component="span" sx={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: size * 0.7, letterSpacing: '0.04em' }}>
        CAPSULE
      </Typography>
    </Box>
  );
}
