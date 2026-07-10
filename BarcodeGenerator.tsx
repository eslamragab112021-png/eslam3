import React from 'react';

interface BarcodeProps {
  value: string;
  className?: string;
}

export default function BarcodeGenerator({ value, className = '' }: BarcodeProps) {
  // Let's create a realistic pseudo-random but consistent 1D barcode pattern based on the value
  const generateBarcodePattern = (text: string) => {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // We want a sequence of lines and spaces.
    // Let's create a solid 45-character binary string of 1s (lines) and 0s (spaces)
    const patterns = [
      "101101101", "110101101", "101101011", "110110101", 
      "101011011", "110101011", "110110110", "101101101",
      "111010101", "101110101", "101011101", "101010111"
    ];
    
    let resultPattern = "1010"; // Start guard
    
    // Pick patterns based on text chars
    for (let i = 0; i < text.length; i++) {
      const idx = Math.abs(text.charCodeAt(i)) % patterns.length;
      resultPattern += patterns[idx];
    }
    
    resultPattern += "101"; // Stop guard
    return resultPattern;
  };

  const pattern = generateBarcodePattern(value);
  const barWidth = 2.5;
  const totalWidth = pattern.length * barWidth;
  const height = 48;

  return (
    <div className={`flex flex-col items-center justify-center ${className}`} id={`barcode-${value}`}>
      <svg 
        width="100%" 
        height={height} 
        viewBox={`0 0 ${totalWidth} ${height}`} 
        preserveAspectRatio="none"
        className="block"
      >
        <g fill="#000000">
          {pattern.split('').map((char, index) => {
            if (char === '1') {
              // Draw a thick or normal line depending on consecutive 1s
              return (
                <rect
                  key={index}
                  x={index * barWidth}
                  y={0}
                  width={barWidth}
                  height={height}
                />
              );
            }
            return null;
          })}
        </g>
      </svg>
      <span className="text-[10px] font-mono font-bold mt-1 tracking-[4px] text-gray-800">{value}</span>
    </div>
  );
}
