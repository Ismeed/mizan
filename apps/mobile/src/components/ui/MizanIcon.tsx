import React from 'react';
import Svg, { Path, Circle, Rect, G, Polygon, Line } from 'react-native-svg';
import { colors } from '../../constants/colors';

export type MizanIconName =
  | 'mizan-mark'
  | 'home'
  | 'history'
  | 'ai-star'
  | 'scripture'
  | 'profile'
  | 'quran'
  | 'hadith'
  | 'adhkar'
  | 'tasbih'
  | 'zakat-vault'
  | 'cash'
  | 'gold'
  | 'business'
  | 'investments'
  | 'agriculture'
  | 'livestock'
  | 'others'
  | 'crypto'
  | 'bell'
  | 'arrow-left'
  | 'arrow-right'
  | 'chevron-right'
  | 'check'
  | 'check-circle'
  | 'close-circle'
  | 'send'
  | 'search'
  | 'globe'
  | 'madhhab-book'
  | 'currency'
  | 'shield'
  | 'help'
  | 'logout'
  | 'lock'
  | 'star'
  | 'sliders'
  | 'eye'
  | 'eye-off'
  | 'copy'
  | 'share'
  | 'pdf'
  | 'trash'
  | 'info'
  | 'clock'
  | 'plus'
  | 'refresh'
  | 'mail'
  | 'google'
  | 'edit'
  | 'scale'
  | 'heritage'
  | 'moon'
  | 'flash';

export interface MizanIconProps {
  name: MizanIconName;
  size?: number;
  color?: string;
  accentColor?: string;
  duotone?: boolean;
}

export const MizanIcon: React.FC<MizanIconProps> = ({
  name,
  size = 22,
  color = colors.primary,
  accentColor = colors.secondary,
  duotone = false,
}) => {
  const sw = 1.8;
  const fillWash = duotone ? accentColor : 'none';
  const washOpacity = duotone ? 0.18 : 0;

  switch (name) {
    // ── Architectural Balance Scales + Khatam Crest ─────────────────────────
    case 'mizan-mark':
    case 'scale':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3V20M8 20H16M5 7H19"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="12" cy="4.2" r="1.4" fill={accentColor} />
          <Path
            d="M5 7L2.8 13.2C2.8 14.5 3.8 15.5 5 15.5C6.2 15.5 7.2 14.5 7.2 13.2L5 7Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M19 7L16.8 13.2C16.8 14.5 17.8 15.5 19 15.5C20.2 15.5 21.2 14.5 21.2 13.2L19 7Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      );

    // ── Navigation Dock Icons ───────────────────────────────────────────────
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 10.8C4 9.7 4.5 8.7 5.4 8L12 3L18.6 8C19.5 8.7 20 9.7 20 10.8V19C20 20.1 19.1 21 18 21H6C4.9 21 4 20.1 4 19V10.8Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Path
            d="M9.5 21V14.5C9.5 12.8 12 11.2 12 11.2C12 11.2 14.5 12.8 14.5 14.5V21"
            stroke={duotone ? accentColor : color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'history':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="4"
            y="3.5"
            width="16"
            height="17"
            rx="3.5"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
          />
          <Path
            d="M8.5 8.5H15.5M8.5 12.2H15.5M8.5 15.9H12.5"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          <Circle cx="15.5" cy="15.8" r="1.2" fill={accentColor} />
        </Svg>
      );

    // ── Signature 8-Point Islamic Rub-el-Hizb AI Star ───────────────────────
    case 'ai-star':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="5.3"
            y="5.3"
            width="13.4"
            height="13.4"
            rx="1.8"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={1.7}
          />
          <Rect
            x="5.3"
            y="5.3"
            width="13.4"
            height="13.4"
            rx="1.8"
            transform="rotate(45 12 12)"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={1.7}
          />
          <Circle cx="12" cy="12" r="2.2" fill={accentColor} />
        </Svg>
      );

    case 'scripture':
    case 'quran':
    case 'madhhab-book':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 6.5C10.2 4.9 7.2 4.3 4 4.8C3.4 4.9 3 5.4 3 6V17.4C3 18.1 3.6 18.6 4.3 18.5C7.3 18 10.1 18.6 12 20.1C13.9 18.6 16.7 18 19.7 18.5C20.4 18.6 21 18.1 21 17.4V6C21 5.4 20.6 4.9 20 4.8C16.8 4.3 13.8 4.9 12 6.5Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Path
            d="M12 6.5V20M6.5 9.2H9.3M6.5 12.5H9.3M14.7 9.2H17.5M14.7 12.5H17.5"
            stroke={duotone ? accentColor : color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'profile':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="8.3"
            r="3.8"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
          />
          <Path
            d="M5 19.5C5.6 16.2 8.4 14.3 12 14.3C15.6 14.3 18.4 16.2 19 19.5"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
          />
        </Svg>
      );

    // ── Islamic Worship & Scripture Icons ───────────────────────────────────
    case 'hadith':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="9.5"
            r="5.8"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
          />
          <Path
            d="M9 14.6L7.8 21L12 18.9L16.2 21L15 14.6"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9.8 9.5L11.3 11L14.4 7.9"
            stroke={accentColor}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'adhkar':
    case 'moon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M19.2 14.6C17.9 15.2 16.5 15.5 15 15.4C10.9 15.1 7.8 11.7 8 7.5C8.1 6.1 8.5 4.8 9.3 3.7C6 4.7 3.7 7.8 3.7 11.4C3.7 15.9 7.4 19.6 11.9 19.6C15.1 19.6 17.9 17.6 19.2 14.6Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Polygon
            points="17,4.2 17.7,5.8 19.4,6.4 17.7,7.1 17,8.7 16.3,7.1 14.6,6.4 16.3,5.8"
            fill={accentColor}
          />
        </Svg>
      );

    case 'tasbih':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="11" r="6.8" stroke={color} strokeWidth={1.6} strokeDasharray="0.1 4.2" strokeLinecap="round" />
          <Circle cx="12" cy="4.2" r="1.4" fill={accentColor} />
          <Circle cx="17.5" cy="7.2" r="1.2" fill={color} />
          <Circle cx="17.5" cy="14.8" r="1.2" fill={color} />
          <Circle cx="6.5" cy="14.8" r="1.2" fill={color} />
          <Circle cx="6.5" cy="7.2" r="1.2" fill={color} />
          <Path d="M12 17.8V21.5M10.4 20.8L12 19L13.6 20.8" stroke={accentColor} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'zakat-vault':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3.5"
            y="4.5"
            width="17"
            height="15"
            rx="3.5"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
          />
          <Circle cx="12" cy="12" r="3.4" stroke={accentColor} strokeWidth={sw} />
          <Path d="M12 10.3V13.7M10.3 12H13.7" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
        </Svg>
      );

    // ── Wealth Category Duotone Icons ───────────────────────────────────────
    case 'cash':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="3" y="6.5" width="18" height="11" rx="2.5" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Circle cx="12" cy="12" r="2.6" stroke={accentColor} strokeWidth={sw} />
          <Circle cx="6.5" cy="12" r="0.9" fill={color} />
          <Circle cx="17.5" cy="12" r="0.9" fill={color} />
        </Svg>
      );

    case 'gold':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6.5 5H17.5L21 9.8L12 20L3 9.8L6.5 5Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Path d="M3 9.8H21M8.5 5L10.5 9.8L12 20L13.5 9.8L15.5 5" stroke={accentColor} strokeWidth={1.4} strokeLinejoin="round" />
        </Svg>
      );

    case 'business':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="3.5" y="7.5" width="17" height="12" rx="2.5" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Path d="M8.5 7.5V5.5C8.5 4.7 9.2 4 10 4H14C14.8 4 15.5 4.7 15.5 5.5V7.5" stroke={color} strokeWidth={sw} />
          <Path d="M3.5 12.2H20.5" stroke={accentColor} strokeWidth={1.5} />
        </Svg>
      );

    case 'investments':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M4 19.5H20" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <Path
            d="M4.5 15.2L9.5 10.4L13.2 13.6L19.5 6.8"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path d="M15.8 6.8H19.5V10.5" stroke={accentColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'agriculture':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 20V7M12 10C12 6.8 14.6 4.2 18 4.2C18 7.5 15.4 10 12 10ZM12 13.5C12 10.3 9.4 7.7 6 7.7C6 11 8.6 13.5 12 13.5Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'livestock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6.5 16.5C5.2 16.5 4.2 15.4 4.4 14.1L5.2 9.6C5.5 7.9 7 6.8 8.8 6.8H15.2C17 6.8 18.5 7.9 18.8 9.6L19.6 14.1C19.8 15.4 18.8 16.5 17.5 16.5H6.5Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Path d="M7.8 6.8L6.2 4.2M16.2 6.8L17.8 4.2M8.5 16.5V19.5M15.5 16.5V19.5" stroke={accentColor} strokeWidth={1.7} strokeLinecap="round" />
        </Svg>
      );

    case 'others':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="4" y="4" width="6.8" height="6.8" rx="1.6" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Rect x="13.2" y="4" width="6.8" height="6.8" rx="1.6" stroke={accentColor} strokeWidth={sw} />
          <Rect x="4" y="13.2" width="6.8" height="6.8" rx="1.6" stroke={accentColor} strokeWidth={sw} />
          <Rect x="13.2" y="13.2" width="6.8" height="6.8" rx="1.6" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
        </Svg>
      );

    case 'crypto':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Polygon
            points="12,3 19.5,7.4 19.5,16.6 12,21 4.5,16.6 4.5,7.4"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Circle cx="12" cy="12" r="2.8" stroke={accentColor} strokeWidth={sw} />
        </Svg>
      );

    // ── Navigation & Controls ───────────────────────────────────────────────
    case 'bell':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M17.5 15.8V10.5C17.5 7.4 15.1 5 12 5C8.9 5 6.5 7.4 6.5 10.5V15.8L4.8 17.5H19.2L17.5 15.8Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Path d="M10.2 19.2C10.7 20 11.3 20.3 12 20.3C12.7 20.3 13.3 20 13.8 19.2" stroke={accentColor} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );

    case 'arrow-left':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M19 12H5M5 12L11 6M5 12L11 18" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M5 12H19M19 12L13 6M19 12L13 18" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M9.5 6.5L15 12L9.5 17.5" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M5 12.5L9.8 17.2L19 7.8" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'check-circle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Path d="M8.5 12.3L10.9 14.7L15.8 9.5" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'close-circle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Path d="M9.5 9.5L14.5 14.5M14.5 9.5L9.5 14.5" stroke={color} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );

    case 'send':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4.2 11.4L19.8 4.4L13.2 19.8L10.8 13.4L4.2 11.4Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Line x1="10.8" y1="13.4" x2="19.8" y2="4.4" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
        </Svg>
      );

    case 'search':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="10.8" cy="10.8" r="6.3" stroke={color} strokeWidth={sw} />
          <Path d="M15.6 15.6L20 20" stroke={accentColor} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );

    case 'globe':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8.8" stroke={color} strokeWidth={sw} />
          <Path d="M3.5 12H20.5M12 3.2C14.4 6 14.4 18 12 20.8C9.6 18 9.6 6 12 3.2Z" stroke={color} strokeWidth={1.5} />
        </Svg>
      );

    case 'currency':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8.8" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Path d="M14.5 9.2C13.8 8.3 12.8 8 11.8 8C10.2 8 9.2 8.8 9.2 10C9.2 12.2 14.8 11.3 14.8 14C14.8 15.2 13.6 16 12 16C10.7 16 9.6 15.5 9 14.7M12 6.5V17.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
        </Svg>
      );

    case 'shield':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.2L19 6.2V11.8C19 16.4 16 19.6 12 21C8 19.6 5 16.4 5 11.8V6.2L12 3.2Z"
            fill={fillWash}
            fillOpacity={washOpacity}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <Path d="M9.4 12.2L11.2 14L14.8 10.2" stroke={accentColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'help':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={sw} />
          <Path d="M9.6 9.3C9.9 8.1 10.9 7.4 12.1 7.4C13.5 7.4 14.5 8.2 14.5 9.4C14.5 10.8 12.3 11.2 12.1 13" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <Circle cx="12" cy="16.2" r="1" fill={accentColor} />
        </Svg>
      );

    case 'logout':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M14.5 4.5H7.2C5.7 4.5 4.5 5.7 4.5 7.2V16.8C4.5 18.3 5.7 19.5 7.2 19.5H14.5" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <Path d="M10.5 12H19.5M19.5 12L16.5 9M19.5 12L16.5 15" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'lock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="5" y="10.5" width="14" height="9.5" rx="2.5" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Path d="M8.5 10.5V7.8C8.5 5.8 10 4.2 12 4.2C14 4.2 15.5 5.8 15.5 7.8V10.5" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <Circle cx="12" cy="15.2" r="1.2" fill={accentColor} />
        </Svg>
      );

    case 'star':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5L14.6 8.8L20.4 9.6L16.2 13.7L17.2 19.5L12 16.7L6.8 19.5L7.8 13.7L3.6 9.6L9.4 8.8L12 3.5Z"
            fill={accentColor}
            fillOpacity={0.22}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'sliders':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M4 7H20M4 12H20M4 17H20" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <Circle cx="9" cy="7" r="2" fill={colors.surface} stroke={accentColor} strokeWidth={sw} />
          <Circle cx="15" cy="12" r="2" fill={colors.surface} stroke={accentColor} strokeWidth={sw} />
          <Circle cx="10" cy="17" r="2" fill={colors.surface} stroke={accentColor} strokeWidth={sw} />
        </Svg>
      );

    case 'eye':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M2.5 12C4.5 7.8 8 5.8 12 5.8C16 5.8 19.5 7.8 21.5 12C19.5 16.2 16 18.2 12 18.2C8 18.2 4.5 16.2 2.5 12Z" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
          <Circle cx="12" cy="12" r="2.6" stroke={accentColor} strokeWidth={sw} />
        </Svg>
      );

    case 'eye-off':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M4 4L20 20M9.8 6.2C10.5 5.9 11.2 5.8 12 5.8C16 5.8 19.5 7.8 21.5 12C20.7 13.7 19.5 15.2 18.1 16.2M6.2 7.8C4.6 9 3.4 10.4 2.5 12C4.5 16.2 8 18.2 12 18.2C13.3 18.2 14.5 18 15.6 17.5" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'copy':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="8.5" y="8.5" width="11" height="11.5" rx="2" stroke={color} strokeWidth={sw} />
          <Path d="M15.5 8.5V6.2C15.5 5 14.5 4 13.3 4H6.2C5 4 4 5 4 6.2V13.3C4 14.5 5 15.5 6.2 15.5H8.5" stroke={accentColor} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );

    case 'share':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="17.5" cy="6" r="2.3" stroke={color} strokeWidth={sw} />
          <Circle cx="6.5" cy="12" r="2.3" stroke={color} strokeWidth={sw} />
          <Circle cx="17.5" cy="18" r="2.3" stroke={color} strokeWidth={sw} />
          <Path d="M8.6 10.9L15.4 7.1M8.6 13.1L15.4 16.9" stroke={accentColor} strokeWidth={sw} />
        </Svg>
      );

    case 'pdf':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M6.5 3.5H14L18.5 8V19.5C18.5 20.1 18 20.5 17.5 20.5H6.5C5.9 20.5 5.5 20.1 5.5 19.5V4.5C5.5 3.9 5.9 3.5 6.5 3.5Z" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} strokeLinejoin="round" />
          <Path d="M14 3.5V8H18.5M8.5 12.5H15.5M8.5 16H13" stroke={accentColor} strokeWidth={1.6} strokeLinecap="round" />
        </Svg>
      );

    case 'trash':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M4.5 7H19.5M9.5 7V4.5H14.5V7M7 7L8 19.5H16L17 7" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'info':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8.8" stroke={color} strokeWidth={sw} />
          <Path d="M12 11.2V16" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <Circle cx="12" cy="8.2" r="1" fill={accentColor} />
        </Svg>
      );

    case 'clock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8.8" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} />
          <Path d="M12 7.5V12.2L15 14.2" stroke={accentColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'plus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 5.5V18.5M5.5 12H18.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );

    case 'refresh':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M19.2 12A7.2 7.2 0 1 1 17.1 6.9M19.2 4.5V8.5H15.2" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'mail':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="3.5" y="5.5" width="17" height="13" rx="2.5" stroke={color} strokeWidth={sw} />
          <Path d="M4.2 6.8L12 12.6L19.8 6.8" stroke={accentColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'google':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 12.2C21 11.5 20.9 10.9 20.8 10.3H12V14H17.1C16.9 15.2 16.2 16.2 15.1 16.9V19.3H18.2C20 17.6 21 15.1 21 12.2Z"
            fill="#4285F4"
          />
          <Path
            d="M12 21.3C14.5 21.3 16.7 20.5 18.2 19.3L15.1 16.9C14.3 17.4 13.2 17.8 12 17.8C9.6 17.8 7.5 16.2 6.8 14H3.6V16.5C5.1 19.4 8.3 21.3 12 21.3Z"
            fill="#34A853"
          />
          <Path
            d="M6.8 14C6.6 13.4 6.5 12.7 6.5 12C6.5 11.3 6.6 10.6 6.8 10V7.5H3.6C2.9 8.9 2.5 10.4 2.5 12C2.5 13.6 2.9 15.1 3.6 16.5L6.8 14Z"
            fill="#FBBC05"
          />
          <Path
            d="M12 6.2C13.4 6.2 14.6 6.7 15.6 7.6L18.3 4.9C16.7 3.4 14.5 2.5 12 2.5C8.3 2.5 5.1 4.4 3.6 7.5L6.8 10C7.5 7.8 9.6 6.2 12 6.2Z"
            fill="#EA4335"
          />
        </Svg>
      );

    case 'edit':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M15.8 5.2L18.8 8.2L8.8 18.2H5.8V15.2L15.8 5.2Z" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
        </Svg>
      );

    case 'heritage':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="6.2" r="2.4" stroke={color} strokeWidth={sw} />
          <Circle cx="6.2" cy="17.2" r="2.4" stroke={accentColor} strokeWidth={sw} />
          <Circle cx="17.8" cy="17.2" r="2.4" stroke={accentColor} strokeWidth={sw} />
          <Path d="M12 8.6V12.5M12 12.5L7.6 15.4M12 12.5L16.4 15.4" stroke={color} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );

    case 'flash':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M13 3L5.5 13.5H11.5L10.5 21L18.5 10.5H12.5L13 3Z" fill={fillWash} fillOpacity={washOpacity} stroke={color} strokeWidth={sw} strokeLinejoin="round" />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8" stroke={color} strokeWidth={sw} />
        </Svg>
      );
  }
};
