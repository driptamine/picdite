import React, { useState, useRef, useCallback, useEffect } from 'react';
import { styled } from '@linaria/react';

import DropdownFile from './components/top/DropdownFile';
import DropdownEdit from './components/top/DropdownEdit';
import DropdownView from './components/top/DropdownView';
import SearchBar from './components/top/SearchBar';
import Toolbar from './components/left/Toolbar';
import LayersPanel from './components/right/LayersPanel';
import HistoryPanel from './components/right/HistoryPanel';
import StatusBar from './components/bottom/StatusBar';
import CanvasV10 from './components/main/CanvasV10_recent_order';

import './styles.css';

const MAX_HISTORY = 50;

function App() {
  const [selectedTool, setSelectedTool] = useState('move');
  const [layers, setLayers] = useState([]);
  const [selectedLayerIndex, setSelectedLayerIndex] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [rightPanelWidth, setRightPanelWidth] = useState(280);
  const [isResizingPanel, setIsResizingPanel] = useState(false);
  const resizeStartRef = useRef({ x: 0, width: 0 });

  const [history, setHistory] = useState([{ name: 'Open', layers: [] }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isUndoingRef = useRef(false);

  const setLayersTracked = useCallback((updater, name = 'Modify') => {
    setLayers((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (!isUndoingRef.current) {
        setHistory((h) => {
          const truncated = h.slice(0, historyIndexRef.current + 1);
          const newHistory = [...truncated, { name, layers: next }];
          if (newHistory.length > MAX_HISTORY) newHistory.shift();
          return newHistory;
        });
        setHistoryIndex((prev) => prev + 1);
      }
      return next;
    });
  }, []);

  const historyIndexRef = useRef(historyIndex);
  historyIndexRef.current = historyIndex;

  const undo = useCallback(() => {
    setHistoryIndex((prev) => {
      if (prev <= 0) return prev;
      const newIndex = prev - 1;
      const entry = history[newIndex];
      if (entry) {
        isUndoingRef.current = true;
        setLayers(entry.layers);
        setSelectedLayerIndex(null);
        requestAnimationFrame(() => { isUndoingRef.current = false; });
      }
      return newIndex;
    });
  }, [history]);

  const redo = useCallback(() => {
    setHistoryIndex((prev) => {
      if (prev >= history.length - 1) return prev;
      const newIndex = prev + 1;
      const entry = history[newIndex];
      if (entry) {
        isUndoingRef.current = true;
        setLayers(entry.layers);
        setSelectedLayerIndex(null);
        requestAnimationFrame(() => { isUndoingRef.current = false; });
      }
      return newIndex;
    });
  }, [history]);

  const jumpToHistory = useCallback((index) => {
    const entry = history[index];
    if (!entry) return;
    isUndoingRef.current = true;
    setLayers(entry.layers);
    setSelectedLayerIndex(null);
    setHistoryIndex(index);
    requestAnimationFrame(() => { isUndoingRef.current = false; });
  }, [history]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const handleResizeStart = useCallback((e) => {
    e.preventDefault();
    setIsResizingPanel(true);
    resizeStartRef.current = { x: e.clientX, width: rightPanelWidth };
  }, [rightPanelWidth]);

  useEffect(() => {
    if (!isResizingPanel) return;
    const handleMouseMove = (e) => {
      const dx = resizeStartRef.current.x - e.clientX;
      const newWidth = Math.min(500, Math.max(180, resizeStartRef.current.width + dx));
      setRightPanelWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizingPanel(false);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizingPanel]);

  const removeLayer = (index) => {
    const updated = layers.filter((_, i) => i !== index);
    setLayersTracked(updated, 'Delete Layer');
    setSelectedLayerIndex(null);
  };

  const toggleVisibility = (index) => {
    setLayersTracked((prev) =>
      prev.map((l, i) => (i === index ? { ...l, visible: !l.visible } : l))
    , 'Toggle Visibility');
  };

  const duplicateLayer = (index) => {
    if (index === null || index === undefined) return;
    const original = layers[index];
    const clone = { ...original, name: original.name + ' copy' };
    const updated = [...layers];
    updated.splice(index + 1, 0, clone);
    setLayersTracked(updated, 'Duplicate Layer');
  };

  const addLayer = () => {
    setLayersTracked((prev) => [
      ...prev,
      {
        type: 'empty',
        name: `Layer ${prev.length + 1}`,
        visible: true,
        opacity: 1,
        blendMode: 'Normal',
        x: 0,
        y: 0,
        width: canvasSize.width,
        height: canvasSize.height,
      },
    ], 'New Layer');
    setSelectedLayerIndex((prev) => prev + 1);
  };

  const handleSearchAction = useCallback((action) => {
    switch (action) {
      case 'undo': undo(); break;
      case 'redo': redo(); break;
      case 'freeTransform': setSelectedTool('move'); break;
      case 'new': {
        setLayers([], 'New File');
        setCanvasSize({ width: 800, height: 600 });
        setSelectedLayerIndex(null);
        break;
      }
      case 'exportPng': {
        const canvas = document.createElement('canvas');
        canvas.width = canvasSize.width;
        canvas.height = canvasSize.height;
        const ctx = canvas.getContext('2d');
        layers.forEach((l) => {
          if (!l.visible) return;
          ctx.globalAlpha = l.opacity ?? 1;
          if (l.type === 'rect') {
            ctx.fillStyle = l.fill || '#fff';
            ctx.fillRect(l.x, l.y, l.width, l.height);
            if (l.strokeWidth > 0) { ctx.strokeStyle = l.stroke || '#000'; ctx.lineWidth = l.strokeWidth; ctx.strokeRect(l.x, l.y, l.width, l.height); }
          } else if (l.img) {
            ctx.drawImage(l.img, l.x, l.y, l.width, l.height);
          } else if (l.type === 'text' && l.lines) {
            ctx.font = `${l.fontSize}px ${l.fontFamily || 'sans-serif'}`;
            ctx.fillStyle = l.color || '#000';
            l.lines.forEach((line, i) => { ctx.fillText(line, l.x, l.y + l.fontSize + i * l.fontSize * 1.2); });
          }
        });
        canvas.toBlob((blob) => { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'image.png'; a.click(); URL.revokeObjectURL(url); }, 'image/png');
        break;
      }
      case 'exportJpg': {
        const canvas = document.createElement('canvas');
        canvas.width = canvasSize.width;
        canvas.height = canvasSize.height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        layers.forEach((l) => {
          if (!l.visible) return;
          ctx.globalAlpha = l.opacity ?? 1;
          if (l.type === 'rect') {
            ctx.fillStyle = l.fill || '#fff';
            ctx.fillRect(l.x, l.y, l.width, l.height);
            if (l.strokeWidth > 0) { ctx.strokeStyle = l.stroke || '#000'; ctx.lineWidth = l.strokeWidth; ctx.strokeRect(l.x, l.y, l.width, l.height); }
          } else if (l.img) {
            ctx.drawImage(l.img, l.x, l.y, l.width, l.height);
          } else if (l.type === 'text' && l.lines) {
            ctx.font = `${l.fontSize}px ${l.fontFamily || 'sans-serif'}`;
            ctx.fillStyle = l.color || '#000';
            l.lines.forEach((line, i) => { ctx.fillText(line, l.x, l.y + l.fontSize + i * l.fontSize * 1.2); });
          }
        });
        canvas.toBlob((blob) => { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'image.jpg'; a.click(); URL.revokeObjectURL(url); }, 'image/jpeg', 0.95);
        break;
      }
      case 'addLayer': addLayer(); break;
      case 'deleteLayer': if (selectedLayerIndex !== null) removeLayer(selectedLayerIndex); break;
      case 'duplicateLayer': if (selectedLayerIndex !== null) duplicateLayer(selectedLayerIndex); break;
      case 'toolMove': setSelectedTool('move'); break;
      case 'toolMarquee': setSelectedTool('marquee'); break;
      case 'toolLasso': setSelectedTool('lasso'); break;
      case 'toolMagicWand': setSelectedTool('magicwand'); break;
      case 'toolCrop': setSelectedTool('crop'); break;
      case 'toolEyedropper': setSelectedTool('eyedropper'); break;
      case 'toolBrush': setSelectedTool('brush'); break;
      case 'toolEraser': setSelectedTool('eraser'); break;
      case 'toolClone': setSelectedTool('clone'); break;
      case 'toolText': setSelectedTool('text'); break;
      case 'toolRectangle': setSelectedTool('rectangle'); break;
      case 'toolHand': setSelectedTool('hand'); break;
      case 'toolZoom': setSelectedTool('zoom'); break;
      default: break;
    }
  }, [undo, redo, layers, canvasSize, selectedLayerIndex, addLayer, removeLayer, duplicateLayer]);

  return (
    <div className="app">
      <div className="menubar">
        <DropdownFile layers={layers} canvasSize={canvasSize} setLayers={setLayersTracked} setCanvasSize={setCanvasSize} setSelectedLayerIndex={setSelectedLayerIndex} />
        <DropdownEdit onSelectTool={setSelectedTool} selectedLayerIndex={selectedLayerIndex} />
        <DropdownView />
        <SearchBar onAction={handleSearchAction} />
      </div>

      <div className="workspace">
        <div className="toolbar">
          <Toolbar selectedTool={selectedTool} onSelectTool={setSelectedTool} />
        </div>

        <div className="canvas-workspace">
          <CanvasV10
            selectedTool={selectedTool}
            layers={layers}
            setLayers={setLayersTracked}
            selectedLayerIndex={selectedLayerIndex}
            setSelectedLayerIndex={setSelectedLayerIndex}
            onCursorMove={setCursorPos}
            onZoomChange={setZoom}
            onCanvasSizeChange={setCanvasSize}
          />
        </div>

        <RightPanelResizer onMouseDown={handleResizeStart} />
        <div className="right-panels" style={{ width: rightPanelWidth, flex: `0 0 ${rightPanelWidth}px` }}>
          <LayersPanel
            layers={layers}
            selectedLayerIndex={selectedLayerIndex}
            onSelectLayer={setSelectedLayerIndex}
            onReorderLayers={(reordered) => setLayersTracked(reordered, 'Reorder Layers')}
            onAddLayer={addLayer}
            onDuplicateLayer={duplicateLayer}
            onRemoveLayer={removeLayer}
            onToggleVisibility={toggleVisibility}
          />
          <HistoryPanel
            history={history}
            historyIndex={historyIndex}
            onJumpTo={jumpToHistory}
          />
        </div>
      </div>

      <StatusBar zoom={zoom} canvasSize={canvasSize} cursorPos={cursorPos} />
    </div>
  );
}

const RightPanelResizer = styled.div`
  width: 4px;
  cursor: col-resize;
  background: transparent;
  flex-shrink: 0;
  transition: background 0.15s;

  &:hover {
    background: #5a8aba;
  }

  &:active {
    background: #7ab0ef;
  }
`;

export default App;
