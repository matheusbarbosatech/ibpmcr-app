import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type AppIconName =
  | 'home'
  | 'home-outline'
  | 'calendar'
  | 'calendar-outline'
  | 'heart'
  | 'heart-outline'
  | 'people'
  | 'people-outline'
  | 'person'
  | 'person-outline'
  | 'person-circle'
  | 'person-circle-outline'
  | 'location'
  | 'location-outline'
  | 'time-outline'
  | 'search'
  | 'send'
  | 'copy-outline'
  | 'qr-code'
  | 'qr-code-outline'
  | 'logo-youtube'
  | 'logo-instagram'
  | 'logo-whatsapp'
  | 'hand-left'
  | 'share-social-outline'
  | 'checkmark-circle'
  | 'checkmark-circle-outline'
  | 'checkmark-done'
  | 'alert-circle'
  | 'information-circle'
  | 'cloud-offline-outline'
  | 'refresh'
  | 'close'
  | 'checkbox'
  | 'square-outline'
  | 'shield-checkmark-outline'
  | 'sparkles-outline'
  | 'megaphone-outline'
  | 'flame'
  | 'book-outline'
  | 'arrow-forward'
  | 'phone-portrait-outline'
  | 'globe-outline'
  | 'lock-closed-outline'
  | 'log-out-outline'
  | 'trash-outline'
  | 'add-circle-outline'
  | 'settings-outline'
  | 'restaurant-outline'
  | 'gift-outline'
  | 'stats-chart-outline'
  | 'document-text-outline'
  | 'help-circle-outline'
  | 'moon-outline'
  | 'briefcase-outline'
  | 'medkit-outline'
  | 'ticket-outline'
  | 'star-outline'
  | 'play-circle'
  | 'play-circle-outline'
  | 'game-controller'
  | 'game-controller-outline'
  | 'musical-notes-outline'
  | 'happy-outline'
  | 'trophy-outline'
  | 'color-palette-outline'
  | 'school-outline'
  | 'clipboard-outline'
  | 'videocam-outline'
  | 'bulb-outline'
  | 'volume-high-outline'
  | 'bag-handle-outline'
  | 'book'
  | 'grid'
  | 'grid-outline'
  | 'water-outline'
  | 'earth-outline'
  | 'storefront-outline'
  | 'fast-food-outline'
  | 'compass'
  | 'compass-outline'
  | 'heart-circle'
  | 'heart-circle-outline'
  | 'arrow-back'
  | 'notifications-outline'
  | 'paper-plane-outline'
  | 'layers-outline'
  | 'checkmark-done-outline';

type SvgSpec = {
  filled?: boolean;
  paths: string[];
  circles?: Array<{ cx: number; cy: number; r: number }>;
};

// Caminhos SVG limpos (viewBox 0 0 24 24) — zero dependência de fonte .ttf na Web!
const SVG_ICONS: Record<AppIconName, SvgSpec> = {
  home: {
    filled: true,
    paths: ['M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z'],
  },
  'home-outline': {
    paths: ['M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5z'],
  },
  calendar: {
    filled: true,
    paths: [
      'M7 2v2H5a2 2 0 0 0-2 2v2h18V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm14 8H3v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V10z',
    ],
  },
  'calendar-outline': {
    paths: [
      'M8 2v4',
      'M16 2v4',
      'M3 10h18',
      'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    ],
  },
  heart: {
    filled: true,
    paths: [
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    ],
  },
  'heart-outline': {
    paths: [
      'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
    ],
  },
  people: {
    filled: true,
    paths: [
      'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    ],
  },
  'people-outline': {
    paths: [
      'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
      'M23 21v-2a4 4 0 0 0-3-3.87',
      'M16 3.13a4 4 0 0 1 0 7.75',
    ],
    circles: [{ cx: 9, cy: 7, r: 4 }],
  },
  person: {
    filled: true,
    paths: ['M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5z'],
  },
  'person-outline': {
    paths: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'],
    circles: [{ cx: 12, cy: 7, r: 4 }],
  },
  'person-circle': {
    filled: true,
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3.2 3.2 0 1 1 0 6.4A3.2 3.2 0 0 1 12 6zm0 13.4a7.2 7.2 0 0 1-5.8-3c.03-1.92 3.87-2.97 5.8-2.97 1.92 0 5.77 1.05 5.8 2.97a7.2 7.2 0 0 1-5.8 3z',
    ],
  },
  'person-circle-outline': {
    paths: ['M18 18.7a7 7 0 0 0-12 0'],
    circles: [
      { cx: 12, cy: 12, r: 10 },
      { cx: 12, cy: 10, r: 3 },
    ],
  },
  location: {
    filled: true,
    paths: ['M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z'],
  },
  'location-outline': {
    paths: ['M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'],
    circles: [{ cx: 12, cy: 10, r: 3 }],
  },
  'time-outline': {
    paths: ['M12 6v6l4 2'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  search: {
    paths: ['M21 21l-4.35-4.35'],
    circles: [{ cx: 11, cy: 11, r: 7 }],
  },
  send: {
    paths: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4 20-7z'],
  },
  'copy-outline': {
    paths: [
      'M9 9h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2z',
      'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
    ],
  },
  'qr-code': {
    paths: [
      'M3 3h7v7H3z',
      'M14 3h7v7h-7z',
      'M3 14h7v7H3z',
      'M14 14h3v3h-3z',
      'M19 14h2v2h-2z',
      'M14 19h2v2h-2z',
      'M18 18h3v3h-3z',
    ],
  },
  'qr-code-outline': {
    paths: [
      'M3 3h7v7H3z',
      'M14 3h7v7h-7z',
      'M3 14h7v7H3z',
      'M14 14h3v3h-3z',
      'M19 14h2v2h-2z',
      'M14 19h2v2h-2z',
      'M18 18h3v3h-3z',
    ],
  },
  'logo-youtube': {
    filled: true,
    paths: [
      'M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02V8.48l5.75 3.27-5.75 3.27z',
    ],
  },
  'logo-instagram': {
    paths: [
      'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z',
      'M17.5 6.5h.01',
    ],
    circles: [{ cx: 12, cy: 12, r: 4 }],
  },
  'logo-whatsapp': {
    paths: [
      'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
    ],
  },
  'hand-left': {
    paths: [
      'M18 11V6a2 2 0 0 0-4 0v4',
      'M14 10V4a2 2 0 0 0-4 0v6',
      'M10 10.5V6a2 2 0 0 0-4 0v8',
      'M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
    ],
  },
  'share-social-outline': {
    paths: ['M8.59 13.51l6.83 3.98', 'M15.41 6.51l-6.82 3.98'],
    circles: [
      { cx: 18, cy: 5, r: 3 },
      { cx: 6, cy: 12, r: 3 },
      { cx: 18, cy: 19, r: 3 },
    ],
  },
  'checkmark-circle': {
    filled: true,
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2L6.6 12l1.4-1.4 2.8 2.8 5.6-5.6 1.4 1.4-7 7z',
    ],
  },
  'checkmark-circle-outline': {
    paths: ['M9 12l2 2 4-4'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'checkmark-done': {
    paths: ['M2 12l5 5L18 6', 'M7 12l5 5L22 6'],
  },
  'alert-circle': {
    paths: ['M12 8v4', 'M12 16h.01'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'information-circle': {
    paths: ['M12 16v-4', 'M12 8h.01'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'cloud-offline-outline': {
    paths: ['M2 2l20 20', 'M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z'],
  },
  refresh: {
    paths: ['M23 4v6h-6', 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10'],
  },
  close: {
    paths: ['M18 6L6 18', 'M6 6l12 12'],
  },
  checkbox: {
    filled: true,
    paths: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5.2 13.2L17 9.4l-1.4-1.4-5.4 5.4-2.2-2.2-1.4 1.4 3.6 3.6z'],
  },
  'square-outline': {
    paths: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'],
  },
  'shield-checkmark-outline': {
    paths: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
  },
  'sparkles-outline': {
    paths: [
      'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z',
      'M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z',
    ],
  },
  'megaphone-outline': {
    paths: ['M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z', 'M15 9.5a4 4 0 0 1 0 5'],
  },
  flame: {
    filled: true,
    paths: [
      'M12 2c.7 3.2-1.5 5.1-2.5 6.8-.9 1.5-.8 3.2.2 4.3.6.7 1.5 1 2.4.9 1.6-.2 2.9-1.7 2.9-3.4 0-.7-.2-1.4-.5-2 2.7 1.6 4.5 4.5 4.5 7.7A7 7 0 0 1 5 16.3C5 11.4 8.4 7.2 12 2z',
    ],
  },
  'book-outline': {
    paths: [
      'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z',
      'M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
    ],
  },
  'arrow-forward': {
    paths: ['M5 12h14', 'M13 5l7 7-7 7'],
  },
  'phone-portrait-outline': {
    paths: [
      'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z',
      'M12 18h.01',
    ],
  },
  'globe-outline': {
    paths: ['M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'lock-closed-outline': {
    paths: [
      'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z',
      'M7 11V7a5 5 0 0 1 10 0v4',
    ],
  },
  'log-out-outline': {
    paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  },
  'trash-outline': {
    paths: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
  },
  'add-circle-outline': {
    paths: ['M12 8v8', 'M8 12h8'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'settings-outline': {
    paths: [
      'M12 2v2',
      'M12 20v2',
      'M4.93 4.93l1.41 1.41',
      'M17.66 17.66l1.41 1.41',
      'M2 12h2',
      'M20 12h2',
      'M6.34 17.66l-1.41 1.41',
      'M19.07 4.93l-1.41 1.41',
    ],
    circles: [{ cx: 12, cy: 12, r: 4 }],
  },
  'restaurant-outline': {
    paths: [
      'M4 3v7a3 3 0 0 0 6 0V3',
      'M7 3v18',
      'M18 3v18',
      'M18 3a4 4 0 0 0-4 4v5h4',
    ],
  },
  'gift-outline': {
    paths: [
      'M20 12v10H4V12',
      'M2 7h20v5H2z',
      'M12 22V7',
      'M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7z',
      'M12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z',
    ],
  },
  'stats-chart-outline': {
    paths: ['M4 20h16', 'M7 16v-5', 'M12 16V7', 'M17 16v-8'],
  },
  'document-text-outline': {
    paths: [
      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z',
      'M14 2v6h6',
      'M8 13h8',
      'M8 17h6',
    ],
  },
  'help-circle-outline': {
    paths: ['M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3', 'M12 17h.01'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'moon-outline': {
    paths: ['M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'],
  },
  'briefcase-outline': {
    paths: [
      'M3 7h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z',
      'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    ],
  },
  'medkit-outline': {
    paths: [
      'M3 7h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z',
      'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
      'M12 11v6',
      'M9 14h6',
    ],
  },
  'ticket-outline': {
    paths: [
      'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7z',
      'M13 5v14',
    ],
  },
  'star-outline': {
    paths: ['M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1L12 2z'],
  },
  'play-circle': {
    filled: true,
    paths: [
      'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z',
    ],
  },
  'play-circle-outline': {
    paths: ['M10 8l6 4-6 4V8z'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'game-controller': {
    filled: true,
    paths: [
      'M6 7h12a4 4 0 0 1 3.9 4.8l-.8 3.6A3 3 0 0 1 18.2 18c-1.1 0-2.1-.6-2.6-1.5L14.8 15H9.2l-.8 1.5A3 3 0 0 1 5.8 18a3 3 0 0 1-2.9-2.6l-.8-3.6A4 4 0 0 1 6 7zm1 3v1.5H5.5V13H7v1.5h1.5V13H10v-1.5H8.5V10H7zm9.5 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm2 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    ],
  },
  'game-controller-outline': {
    paths: [
      'M6 7h12a4 4 0 0 1 3.9 4.8l-.8 3.6A3 3 0 0 1 18.2 18a3 3 0 0 1-2.6-1.5L14.8 15H9.2l-.8 1.5A3 3 0 0 1 5.8 18a3 3 0 0 1-2.9-2.6l-.8-3.6A4 4 0 0 1 6 7z',
      'M7.5 10.5v3',
      'M6 12h3',
    ],
    circles: [
      { cx: 16, cy: 11.5, r: 0.9 },
      { cx: 18, cy: 13.5, r: 0.9 },
    ],
  },
  'musical-notes-outline': {
    paths: ['M9 18V5l12-2v13', 'M9 9l12-2'],
    circles: [
      { cx: 6, cy: 18, r: 3 },
      { cx: 18, cy: 16, r: 3 },
    ],
  },
  'happy-outline': {
    paths: ['M8 14s1.5 2 4 2 4-2 4-2', 'M9 9h.01', 'M15 9h.01'],
    circles: [{ cx: 12, cy: 12, r: 10 }],
  },
  'trophy-outline': {
    paths: [
      'M8 21h8',
      'M12 17v4',
      'M7 4h10v5a5 5 0 0 1-10 0V4z',
      'M7 6H4v2a3 3 0 0 0 3 3',
      'M17 6h3v2a3 3 0 0 1-3 3',
    ],
  },
  'color-palette-outline': {
    paths: [
      'M12 2a10 10 0 0 0 0 20h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h4a6 6 0 0 0 6-6c0-2.76-4.48-5-10-5z',
    ],
    circles: [
      { cx: 7.5, cy: 10.5, r: 1 },
      { cx: 10.5, cy: 7.5, r: 1 },
      { cx: 14.5, cy: 7.5, r: 1 },
    ],
  },
  'school-outline': {
    paths: ['M2 9l10-5 10 5-10 5-10-5z', 'M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5', 'M22 9v6'],
  },
  'clipboard-outline': {
    paths: [
      'M9 4h6a1 1 0 0 1 1 1v2H8V5a1 1 0 0 1 1-1z',
      'M16 5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2',
      'M9 12h6',
      'M9 16h6',
    ],
  },
  'videocam-outline': {
    paths: ['M23 7l-7 5 7 5V7z', 'M3 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'],
  },
  'bulb-outline': {
    paths: [
      'M9 18h6',
      'M10 22h4',
      'M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2z',
    ],
  },
  'volume-high-outline': {
    paths: ['M11 5L6 9H2v6h4l5 4V5z', 'M15.54 8.46a5 5 0 0 1 0 7.07', 'M19.07 4.93a10 10 0 0 1 0 14.14'],
  },
  'bag-handle-outline': {
    paths: [
      'M6 8h12l1 12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L6 8z',
      'M9 8V6a3 3 0 0 1 6 0v2',
    ],
  },
  book: {
    filled: true,
    paths: [
      'M2 5.5A2.5 2.5 0 0 1 4.5 3H9a3.5 3.5 0 0 1 3 1.7A3.5 3.5 0 0 1 15 3h4.5A2.5 2.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15a2.5 2.5 0 0 0-2.1 1.15.95.95 0 0 1-1.8 0A2.5 2.5 0 0 0 9 20H3.5A1.5 1.5 0 0 1 2 18.5v-13z',
    ],
  },
  grid: {
    filled: true,
    paths: [
      'M3 5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z',
      'M13 5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V5z',
      'M3 15a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4z',
      'M13 15a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4z',
    ],
  },
  'grid-outline': {
    paths: [
      'M4 5.5A1.5 1.5 0 0 1 5.5 4h3A1.5 1.5 0 0 1 10 5.5v3A1.5 1.5 0 0 1 8.5 10h-3A1.5 1.5 0 0 1 4 8.5v-3z',
      'M14 5.5A1.5 1.5 0 0 1 15.5 4h3A1.5 1.5 0 0 1 20 5.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 14 8.5v-3z',
      'M4 15.5A1.5 1.5 0 0 1 5.5 14h3a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 8.5 20h-3A1.5 1.5 0 0 1 4 18.5v-3z',
      'M14 15.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3a1.5 1.5 0 0 1-1.5-1.5v-3z',
    ],
  },
  'water-outline': {
    paths: [
      'M12 2.7C12 2.7 5.5 9.6 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 9.6 12 2.7 12 2.7z',
      'M9.5 15a2.8 2.8 0 0 0 2.5 2.5',
    ],
  },
  'earth-outline': {
    paths: [
      'M3.5 9h17',
      'M3.5 15h17',
      'M12 2.5c2.6 2.8 4 6.1 4 9.5s-1.4 6.7-4 9.5c-2.6-2.8-4-6.1-4-9.5s1.4-6.7 4-9.5z',
    ],
    circles: [{ cx: 12, cy: 12, r: 9.5 }],
  },
  'storefront-outline': {
    paths: [
      'M3 9l1.5-5h15L21 9',
      'M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0',
      'M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8',
      'M10 21v-5a2 2 0 0 1 4 0v5',
    ],
  },
  'fast-food-outline': {
    paths: [
      'M4 13a6 6 0 0 1 12 0H4z',
      'M3 16h14',
      'M4 19h12a1 1 0 0 0 1-1v-2H3v2a1 1 0 0 0 1 1z',
      'M17 7h4l-1 12h-2',
      'M19 4v3',
    ],
  },
  compass: {
    filled: true,
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.6 6.4l-1.9 5.3-5.3 1.9 1.9-5.3 5.3-1.9z',
    ],
  },
  'compass-outline': {
    paths: ['M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3 6.3-2.1z'],
    circles: [{ cx: 12, cy: 12, r: 9.5 }],
  },
  'heart-circle': {
    filled: true,
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 15.2l-1-.9C7.6 13.4 6 11.9 6 9.8 6 8.2 7.2 7 8.8 7c1 0 2 .5 2.6 1.3h1.2C13.2 7.5 14.2 7 15.2 7 16.8 7 18 8.2 18 9.8c0 2.1-1.6 3.6-5 6.5l-1 .9z',
    ],
  },
  'heart-circle-outline': {
    paths: [
      'M12 16.4l-.7-.6C8.4 13.3 7 11.9 7 10.1A2.4 2.4 0 0 1 9.4 7.7c.9 0 1.9.5 2.6 1.3.7-.8 1.7-1.3 2.6-1.3A2.4 2.4 0 0 1 17 10.1c0 1.8-1.4 3.2-4.3 5.7l-.7.6z',
    ],
    circles: [{ cx: 12, cy: 12, r: 9.5 }],
  },
  'arrow-back': {
    paths: ['M19 12H5', 'M12 19l-7-7 7-7'],
  },
  'notifications-outline': {
    paths: [
      'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9',
      'M13.73 21a2 2 0 0 1-3.46 0',
    ],
  },
  'paper-plane-outline': {
    paths: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4 20-7z'],
  },
  'layers-outline': {
    paths: ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
  },
  'checkmark-done-outline': {
    paths: ['M18 6L7 17l-5-5', 'M22 10l-7.5 7.5L13 16'],
  },
};

export function AppIcon({
  name,
  size = 20,
  color = '#0F172A',
}: {
  name: AppIconName;
  size?: number;
  color?: string;
}) {
  if (Platform.OS === 'web') {
    const spec = SVG_ICONS[name] || SVG_ICONS['sparkles-outline'];
    const isFilled = !!spec.filled;

    return React.createElement(
      'svg',
      {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: isFilled ? color : 'none',
        stroke: isFilled ? 'none' : color,
        strokeWidth: isFilled ? 0 : 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        style: { display: 'block', flexShrink: 0 },
        'aria-hidden': true,
      },
      [
        ...spec.paths.map((d, i) => React.createElement('path', { key: `p-${i}`, d })),
        ...(spec.circles || []).map((c, i) =>
          React.createElement('circle', { key: `c-${i}`, cx: c.cx, cy: c.cy, r: c.r })
        ),
      ]
    );
  }

  return <Ionicons name={name as keyof typeof Ionicons.glyphMap} size={size} color={color} />;
}
