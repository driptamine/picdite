import React from 'react';
import { styled } from '@linaria/react';

import cross from './assets/cross.png';
import move from './assets/move.png';
import selection from './assets/selection.png';
import crop from './assets/crop.png';
import brush from './assets/brush.png';
import text from './assets/text.png';
import rectangle from './assets/rectangle.png';
import stamp from './assets/stamp.png';
import eraser from './assets/eraser.png';
import hand from './assets/hand.png';
import magic from './assets/magic.png';
import lasso from './assets/lasso.png';
import zoom from './assets/mag.png';

const TOOLS = [
  { id: 'move', icon: move, label: 'Move Tool', shortcut: 'V' },
  { id: 'rectSelect', icon: selection, label: 'Rectangular Marquee', shortcut: 'M' },
  { id: 'lasso', icon: lasso, label: 'Lasso Tool', shortcut: 'L' },
  { id: 'magic', icon: magic, label: 'Magic Wand', shortcut: 'W' },
  { id: 'crop', icon: crop, label: 'Crop Tool', shortcut: 'C' },
  { id: 'eyedropper', icon: cross, label: 'Eyedropper', shortcut: 'I' },
  { id: 'brush', icon: brush, label: 'Brush Tool', shortcut: 'B' },
  { id: 'eraser', icon: eraser, label: 'Eraser', shortcut: 'E' },
  { id: 'clone', icon: stamp, label: 'Clone Stamp', shortcut: 'S' },
  { id: 'text', icon: text, label: 'Type Tool', shortcut: 'T' },
  { id: 'rectangle', icon: rectangle, label: 'Rectangle', shortcut: 'U' },
  { id: 'hand', icon: hand, label: 'Hand Tool', shortcut: 'H' },
  { id: 'zoom', icon: zoom, label: 'Zoom Tool', shortcut: 'Z' },
];

function Toolbar({ selectedTool, onSelectTool }) {
  return (
    <>
      {TOOLS.map((tool) => (
        <ToolButton
          key={tool.id}
          className={selectedTool === tool.id ? 'active' : ''}
          onClick={() => onSelectTool(tool.id)}
          title={`${tool.label} (${tool.shortcut})`}
        >
          <img src={tool.icon} alt={tool.label} />
        </ToolButton>
      ))}
    </>
  );
}

const ToolButton = styled.button`
  width: 38px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 3px;
  cursor: pointer;
  padding: 4px;

  &:hover {
    background: #4a4a4a;
  }

  &.active {
    background: #4a6a8a;
    border-color: #5a8aba;
  }

  img {
    width: 20px;
    height: 20px;
    filter: brightness(0.9);
  }

  &.active img {
    filter: brightness(1.2) saturate(1.2);
  }
`;

export default Toolbar;
