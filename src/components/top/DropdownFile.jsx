import React, { useState, useEffect, useRef } from 'react';
import { styled } from '@linaria/react';

const DropdownFile = ({ layers, canvasSize, setLayers, setCanvasSize, setSelectedLayerIndex }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const renderToCanvas = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;
    const ctx = canvas.getContext('2d');
    layers.forEach((layer) => {
      if (!layer.visible) return;
      ctx.globalAlpha = layer.opacity ?? 1;
      if (layer.type === 'rect') {
        ctx.fillStyle = layer.fill || '#ffffff';
        ctx.fillRect(layer.x, layer.y, layer.width, layer.height);
        if (layer.strokeWidth > 0) {
          ctx.strokeStyle = layer.stroke || '#000000';
          ctx.lineWidth = layer.strokeWidth;
          ctx.strokeRect(layer.x, layer.y, layer.width, layer.height);
        }
      } else if (layer.img) {
        ctx.drawImage(layer.img, layer.x, layer.y, layer.width, layer.height);
      } else if (layer.type === 'text' && layer.lines) {
        ctx.font = `${layer.fontSize}px ${layer.fontFamily || 'sans-serif'}`;
        ctx.fillStyle = layer.color || '#000000';
        layer.lines.forEach((line, i) => {
          ctx.fillText(line, layer.x, layer.y + layer.fontSize + i * layer.fontSize * 1.2);
        });
      }
    });
    ctx.globalAlpha = 1;
    return canvas;
  };

  const exportAs = (format) => {
    const canvas = renderToCanvas();
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `image.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    }, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95);
    setIsOpen(false);
  };

  const saveProject = () => {
    const data = {
      canvasSize,
      layers: layers.map((l) => {
        if (l.img) {
          const c = document.createElement('canvas');
          c.width = l.img.width;
          c.height = l.img.height;
          c.getContext('2d').drawImage(l.img, 0, 0);
          return { ...l, imgData: c.toDataURL(), img: undefined };
        }
        return l;
      }),
    };
    localStorage.setItem('picdite-project', JSON.stringify(data));
    setIsOpen(false);
  };

  const loadProject = () => {
    const raw = localStorage.getItem('picdite-project');
    if (!raw) return;
    const data = JSON.parse(raw);
    const loadLayers = data.layers.map((l) => {
      if (l.imgData) {
        const img = new Image();
        img.src = l.imgData;
        return { ...l, img };
      }
      return l;
    });
    setCanvasSize(data.canvasSize);
    setLayers(loadLayers);
    setSelectedLayerIndex(null);
    setIsOpen(false);
  };

  const newFile = () => {
    setLayers([], 'New File');
    setCanvasSize({ width: 800, height: 600 });
    setSelectedLayerIndex(null);
    setIsOpen(false);
  };

  return (
    <DropdownContainer ref={dropdownRef}>
      <DropdownButton onClick={() => setIsOpen(!isOpen)}>File</DropdownButton>
      {isOpen && (
        <DropdownMenu>
          <DropdownItem onClick={newFile}>New...</DropdownItem>
          <Separator />
          <DropdownItem onClick={saveProject}>Save</DropdownItem>
          <DropdownItem onClick={loadProject}>Open Saved</DropdownItem>
          <Separator />
          <DropdownItem onClick={() => exportAs('png')}>Export As PNG</DropdownItem>
          <DropdownItem onClick={() => exportAs('jpg')}>Export As JPG</DropdownItem>
          <Separator />
          <DropdownItem onClick={() => setIsOpen(false)}>Close</DropdownItem>
        </DropdownMenu>
      )}
    </DropdownContainer>
  );
};

const DropdownContainer = styled.div`
  position: relative;
`;

const DropdownButton = styled.button`
  background: transparent;
  color: #ccc;
  padding: 4px 8px;
  font-size: 12px;
  border: none;
  cursor: pointer;
  border-radius: 3px;
  &:hover { background: #444; }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  background: #333;
  border: 1px solid #555;
  min-width: 200px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  padding: 4px 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
`;

const DropdownItem = styled.button`
  padding: 6px 20px;
  text-align: left;
  background: none;
  border: none;
  width: 100%;
  cursor: pointer;
  font-size: 12px;
  color: #ccc;
  &:hover { background: #4a6a8a; color: #fff; }
`;

const Separator = styled.div`
  height: 1px;
  background: #555;
  margin: 4px 0;
`;

export default DropdownFile;
