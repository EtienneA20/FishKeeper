'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const swayA = keyframes`
  0% { transform: rotate(-2.2deg); }
  100% { transform: rotate(2.5deg); }
`;

const swayB = keyframes`
  0% { transform: rotate(2deg); }
  100% { transform: rotate(-2.4deg); }
`;

const floatUp = keyframes`
  0% { transform: translate(0, 25px); opacity: 0; }
  15% { opacity: 0.65; }
  50% { transform: translate(4px, -38vh); }
  85% { opacity: 0.35; }
  100% { transform: translate(-3px, -78vh); opacity: 0; }
`;

const fishSwim = keyframes`
  0% { transform: translate(0, 0) rotate(0deg); }
  50% { transform: translate(-6px, -5px) rotate(-2deg); }
  100% { transform: translate(0, 0) rotate(0deg); }
`;

const tailWag = keyframes`
  0% { transform: rotate(-10deg); }
  100% { transform: rotate(10deg); }
`;

/** Bulles : position horizontale (px), taille (px), couleur, durée et décalage (s). */
const BUBBLES = [
  { left: 14, size: 6, color: '#67e8f9', duration: 9, delay: 0 },
  { left: 34, size: 4, color: '#2dd4bf', duration: 11, delay: -3.5 },
  { left: 52, size: 8, color: '#7dd3fc', duration: 10, delay: -6.8 },
  { left: 24, size: 3, color: '#a5f3fc', duration: 8, delay: -1.8 },
  { left: 60, size: 5, color: '#2dd4bf', duration: 12, delay: -9.2 },
  { left: 92, size: 6, color: '#67e8f9', duration: 10.5, delay: -4.4 },
  { left: 128, size: 4, color: '#7dd3fc', duration: 9.5, delay: -7.6 },
  { left: 158, size: 7, color: '#2dd4bf', duration: 11.5, delay: -2.6 },
  { left: 196, size: 5, color: '#a5f3fc', duration: 8.5, delay: -5.9 },
  { left: 222, size: 3, color: '#67e8f9', duration: 10, delay: -8.3 },
];

interface SidebarDecorProps {
  open: boolean;
}

/**
 * Décor aquatique de la sidebar :
 * rayons de lumière, plantes qui ondulent, bulles qui remontent
 * et un poisson qui apparaît quand la sidebar est dépliée.
 */
export default function SidebarDecor({ open }: SidebarDecorProps) {
  return (
    <Box
      className="sidebar-decor"
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        '& .sway-a, & .sway-b': {
          transformBox: 'fill-box',
          transformOrigin: 'bottom center',
        },
        '& .sway-a': { animation: `${swayA} 6.5s ease-in-out infinite alternate` },
        '& .sway-b': { animation: `${swayB} 8s ease-in-out infinite alternate` },
        '& .fish-tail': {
          transformBox: 'fill-box',
          transformOrigin: 'left center',
          animation: `${tailWag} 0.9s ease-in-out infinite alternate`,
        },
        '@media (prefers-reduced-motion: reduce)': {
          '& .sway-a, & .sway-b, & .bubble, & .fish-body, & .fish-tail': { animation: 'none' },
        },
      }}
    >
      {/* Rayons de lumière : largeur fixe en px (identique ouvert / fermé), étirés en hauteur */}
      <svg
        width="248"
        height="100%"
        viewBox="0 0 248 100"
        preserveAspectRatio="none"
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <defs>
          <linearGradient id="sidebarRayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="-10,0 22,0 190,75 120,75" fill="url(#sidebarRayGrad)" />
        <polygon points="38,0 60,0 260,65 210,65" fill="url(#sidebarRayGrad)" />
      </svg>

      {/* Bulles : montent sur presque toute la hauteur de la sidebar */}
      {BUBBLES.map((b, i) => (
        <Box
          key={i}
          className="bubble"
          sx={{
            position: 'absolute',
            bottom: 40,
            left: b.left,
            width: b.size,
            height: b.size,
            borderRadius: '50%',
            backgroundColor: b.color,
            opacity: 0,
            animation: `${floatUp} ${b.duration}s linear infinite`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}

      {/* Poisson : caché à droite quand la sidebar est fermée, glisse en place à l'ouverture */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 250,
          left: 150,
          width: 72,
          opacity: open ? 0.9 : 0,
          transform: open ? 'translateX(0)' : 'translateX(60px)',
          transition: open
            ? 'opacity 0.5s ease 0.15s, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.15s'
            : 'opacity 0.2s ease, transform 0.3s ease',
        }}
      >
        <Box className="fish-body" sx={{ animation: `${fishSwim} 4s ease-in-out infinite` }}>
          <svg viewBox="0 0 72 40" width="72" height="40">
            <defs>
              <linearGradient id="sidebarFishBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
              <linearGradient id="sidebarFishFin" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#fdba74" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            {/* Queue */}
            <g className="fish-tail">
              <path d="M50,20 L70,6 C66,14 66,26 70,34 Z" fill="url(#sidebarFishFin)" />
            </g>
            {/* Nageoire dorsale */}
            <path d="M22,9 C28,1 40,2 44,10 Z" fill="url(#sidebarFishFin)" />
            {/* Corps (tourné vers la gauche) */}
            <path d="M4,20 C12,7 32,5 46,12 C50,14 52,17 52,20 C52,23 50,26 46,28 C32,35 12,33 4,20 Z" fill="url(#sidebarFishBody)" />
            {/* Nageoire ventrale */}
            <path d="M24,29 C28,36 34,36 36,30 Z" fill="#e8582a" fillOpacity="0.85" />
            {/* Rayures */}
            <path d="M26,10 C23,16 23,25 26,31" stroke="#fff7ed" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
            <path d="M36,10 C33,16 33,25 36,30" stroke="#fff7ed" strokeOpacity="0.3" strokeWidth="1.5" fill="none" />
            {/* Œil */}
            <circle cx="13" cy="18" r="2.6" fill="#f8fafc" />
            <circle cx="12.4" cy="18" r="1.3" fill="#1e3a5f" />
          </svg>
        </Box>
      </Box>

      {/* Plantes (ancrées en bas) */}
      <svg
        width="100%"
        height="240"
        viewBox="0 0 248 240"
        preserveAspectRatio="xMidYMax slice"
        style={{ position: 'absolute', left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="sidebarFlora1" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#0f766e" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="sidebarFlora2" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#0369a1" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        <g className="sway-a">
          <path d="M14,240 C-6,185 39,140 9,80 C32,125 19,180 29,240 Z" fill="url(#sidebarFlora1)" />
        </g>
        <g className="sway-b">
          <path d="M104,240 C89,175 139,125 109,55 C136,110 116,170 126,240 Z" fill="url(#sidebarFlora2)" />
        </g>
        <g className="sway-a">
          <path d="M139,240 C119,190 164,145 139,95 C162,135 146,185 156,240 Z" fill="url(#sidebarFlora1)" />
        </g>
        <g className="sway-b">
          <path d="M214,240 C199,185 244,140 219,85 C241,130 226,185 234,240 Z" fill="url(#sidebarFlora2)" />
        </g>
      </svg>
    </Box>
  );
}
