import React, { useState } from 'react';
import { ChevronDown24Regular, Color24Regular } from '@fluentui/react-icons';
import RoundButton from './RoundButton';
import ColorPicker from './ColorPicker';

// Controls only (color picker + enter). The video/subtitle live in <SplashArt/> so they can
// blend into the global background — see App.jsx.
export default function SplashScreen({ bgColor, setBgColor, onEnter }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  return (
    <div className="h-screen w-full text-white relative">
      {/* Top-right Color Picker button + pointer callout */}
      <div className="absolute top-8 right-8 md:top-12 md:right-12 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="font-bold text-sm md:text-base tracking-wider uppercase text-white/90 drop-shadow select-none pointer-events-none whitespace-nowrap"
        >
          COLOR PICKER --&gt;
        </span>
        <RoundButton
          onClick={() => setIsPickerOpen(true)}
          accent={bgColor}
          label="Change Background Color"
          className="w-12 h-12 md:w-14 md:h-14 shrink-0"
        >
          <Color24Regular className="text-xl md:text-2xl" />
        </RoundButton>
      </div>

      {/* Bottom-right Next Page button + pointer callout */}
      <div className="absolute bottom-8 right-8 md:bottom-12 md:right-12 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="font-bold text-sm md:text-base tracking-wider uppercase text-white/90 drop-shadow select-none pointer-events-none whitespace-nowrap"
        >
          NEXT PAGE --&gt;
        </span>
        <RoundButton
          onClick={onEnter}
          accent={bgColor}
          label="Enter"
          className="w-14 h-14 md:w-16 md:h-16 group shrink-0"
        >
          <ChevronDown24Regular className="text-2xl md:text-3xl group-hover:translate-y-1 transition-transform duration-300" />
        </RoundButton>
      </div>

      <ColorPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onApplyColor={(hex) => {
          setBgColor(hex);
          setIsPickerOpen(false);
        }}
        initialColor={bgColor}
      />
    </div>
  );
}
