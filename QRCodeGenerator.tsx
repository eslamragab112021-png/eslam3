import React from 'react';

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export default function QRCodeGenerator({ value, size = 64, className = '' }: QRCodeProps) {
  // Let's generate a stable deterministic 2D grid resembling a real QR code based on value hash
  const generateQRMatrix = (text: string) => {
    const dimension = 21; // Standard Version 1 QR code is 21x21 modules
    const matrix: number[][] = Array(dimension).fill(0).map(() => Array(dimension).fill(0));

    // Place the 3 corner position detection patterns (7x7 squares)
    // Top-Left
    drawPositionPattern(matrix, 0, 0);
    // Top-Right
    drawPositionPattern(matrix, dimension - 7, 0);
    // Bottom-Left
    drawPositionPattern(matrix, 0, dimension - 7);

    // Fill timing patterns (dashed lines connecting anchors)
    for (let i = 8; i < dimension - 8; i++) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
    }

    // Hash-based randomized fill for data modules, ensuring we do not overwrite anchors
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }

    for (let r = 0; r < dimension; r++) {
      for (let c = 0; c < dimension; c++) {
        // Skip position patterns
        if (
          (r < 8 && c < 8) || 
          (r < 8 && c >= dimension - 8) || 
          (r >= dimension - 8 && c < 8)
        ) {
          continue;
        }
        // Deterministic pseudo-randomness based on cell location and text hash
        const cellHash = Math.sin(r * 12.9898 + c * 78.233 + hash) * 43758.5453;
        matrix[r][c] = (cellHash - Math.floor(cellHash)) > 0.48 ? 1 : 0;
      }
    }

    return matrix;
  };

  const drawPositionPattern = (matrix: number[][], startRow: number, startCol: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[startRow + r][startCol + c] = (isBorder || isCenter) ? 1 : 0;
      }
    }
  };

  const matrix = generateQRMatrix(value);
  const dim = matrix.length;
  const cellSize = 10;
  const totalDim = dim * cellSize;

  return (
    <div className={`inline-block p-1 bg-white border border-gray-200 rounded-sm ${className}`} id={`qrcode-${value}`}>
      <svg 
        width={size} 
        height={size} 
        viewBox={`0 0 ${totalDim} ${totalDim}`}
        className="block"
      >
        <g fill="#000000">
          {matrix.map((row, rIdx) => 
            row.map((cell, cIdx) => {
              if (cell === 1) {
                return (
                  <rect
                    key={`${rIdx}-${cIdx}`}
                    x={cIdx * cellSize}
                    y={rIdx * cellSize}
                    width={cellSize}
                    height={cellSize}
                  />
                );
              }
              return null;
            })
          )}
        </g>
      </svg>
    </div>
  );
}
