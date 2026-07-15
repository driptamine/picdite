import React, { useRef, useEffect, useState, useCallback } from 'react';
import { styled } from '@linaria/react';

const CanvasV10 = ({
  selectedTool,
  layers,
  setLayers,
  selectedLayerIndex,
  setSelectedLayerIndex,
  onCursorMove,
  onZoomChange,
  onCanvasSizeChange,
}) => {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const textInputRef = useRef(null);
  const [context, setContext] = useState(null);
  const contextRef = useRef(null);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const [resizing, setResizing] = useState(false);
  const [currentHandle, setCurrentHandle] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [textInput, setTextInput] = useState(null);
  const [textDragging, setTextDragging] = useState(false);
  const [textDragStart, setTextDragStart] = useState(null);
  const [textDragEnd, setTextDragEnd] = useState(null);
  const [rectDragging, setRectDragging] = useState(false);
  const [rectDragStart, setRectDragStart] = useState(null);
  const [rectDragEnd, setRectDragEnd] = useState(null);
  const [rectFill, setRectFill] = useState('#ffffff');
  const [rectStroke, setRectStroke] = useState('#000000');
  const [rectStrokeWidth, setRectStrokeWidth] = useState(2);
  const [snapLines, setSnapLines] = useState([]);
  const aspectRatioRef = useRef(null);
  const shiftRef = useRef(false);
  const canvasSizeRef = useRef(canvasSize);
  canvasSizeRef.current = canvasSize;
  const HANDLE_SIZE = 16;

  const PRESETS = [
    { label: '1000 × 1000', width: 1000, height: 1000 },
    { label: '1920 × 1080', width: 1920, height: 1080 },
    { label: '1080 × 1920', width: 1080, height: 1920 },
  ];

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      contextRef.current = ctx;
      setContext(ctx);
    }
  }, [canvasSize]);

  useEffect(() => {
    if (onCanvasSizeChange) onCanvasSizeChange(canvasSize);
  }, [canvasSize]);

  useEffect(() => {
    if (textInput && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [textInput]);

  const fitToView = useCallback(() => {
    if (!containerRef.current || !canvasSize.width || !canvasSize.height) return;
    const rect = containerRef.current.getBoundingClientRect();
    const padding = 60;
    const availW = rect.width - padding;
    const availH = rect.height - padding;
    const fitScale = Math.min(availW / canvasSize.width, availH / canvasSize.height, 1);
    setZoom(fitScale);
    setPan({ x: 0, y: 0 });
    if (onZoomChange) onZoomChange(fitScale * 100);
  }, [canvasSize, onZoomChange]);

  useEffect(() => {
    fitToView();
  }, [canvasSize]);

  const drawAllLayers = useCallback((layersToDraw) => {
    const ctx = contextRef.current;
    if (!ctx || !canvasRef.current) return;
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    layersToDraw.forEach((layer, i) => {
      if (!layer.visible) return;
      ctx.globalAlpha = layer.opacity;

      if (layer.type === 'text') {
        ctx.font = `${layer.fontSize}px ${layer.fontFamily}`;
        ctx.fillStyle = layer.color;
        ctx.textBaseline = 'top';
        const lines = layer.text.split('\n');
        lines.forEach((line, li) => {
          ctx.fillText(line, layer.x, layer.y + li * layer.fontSize * 1.2);
        });
      } else if (layer.type === 'rect') {
        ctx.fillStyle = layer.fill;
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.strokeWidth;
        ctx.fillRect(layer.x, layer.y, layer.width, layer.height);
        if (layer.strokeWidth > 0) {
          ctx.strokeRect(layer.x, layer.y, layer.width, layer.height);
        }
      } else if (layer.img) {
        ctx.drawImage(layer.img, layer.x, layer.y, layer.width, layer.height);
      }

      if (i === selectedLayerIndex) {
        drawHandles(layer);
      }
    });
    ctx.globalAlpha = 1;
  }, [selectedLayerIndex]);

  useEffect(() => {
    if (context && canvasRef.current && canvasSize.width && canvasSize.height) {
      drawAllLayers(layers);
      const ctx = contextRef.current;
      if (ctx) {
        if (textDragging && textDragStart && textDragEnd) {
          ctx.save();
          ctx.strokeStyle = '#4a90d9';
          ctx.lineWidth = 1;
          ctx.setLineDash([6, 3]);
          ctx.strokeRect(
            Math.min(textDragStart.x, textDragEnd.x),
            Math.min(textDragStart.y, textDragEnd.y),
            Math.abs(textDragEnd.x - textDragStart.x),
            Math.abs(textDragEnd.y - textDragStart.y)
          );
          ctx.restore();
        }
        if (rectDragging && rectDragStart && rectDragEnd) {
          const rx = Math.min(rectDragStart.x, rectDragEnd.x);
          const ry = Math.min(rectDragStart.y, rectDragEnd.y);
          const rw = Math.abs(rectDragEnd.x - rectDragStart.x);
          const rh = Math.abs(rectDragEnd.y - rectDragStart.y);
          ctx.save();
          ctx.fillStyle = rectFill;
          ctx.globalAlpha = 0.5;
          ctx.fillRect(rx, ry, rw, rh);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = rectStroke;
          ctx.lineWidth = rectStrokeWidth;
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.restore();
        }
        if (snapLines.length > 0) {
          ctx.save();
          ctx.strokeStyle = '#ff3333';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          snapLines.forEach((line) => {
            ctx.beginPath();
            if (line.type === 'v') {
              ctx.moveTo(line.pos + 0.5, 0);
              ctx.lineTo(line.pos + 0.5, canvasSize.height);
            } else {
              ctx.moveTo(0, line.pos + 0.5);
              ctx.lineTo(canvasSize.width, line.pos + 0.5);
            }
            ctx.stroke();
          });
          ctx.restore();
        }
      }
    }
  }, [layers, context, selectedLayerIndex, canvasSize, snapLines, textDragging, textDragStart, textDragEnd, rectDragging, rectDragStart, rectDragEnd]);

  const drawHandles = (layer) => {
    if (!layer.width && !layer.height) return;
    const ctx = contextRef.current;
    if (!ctx) return;
    const { x, y, width, height } = layer;

    ctx.strokeStyle = '#2196F3';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    const hw = HANDLE_SIZE / 2;
    const cx = x + width / 2;
    const cy = y + height / 2;
    [
      { x: x - hw, y: y - hw },
      { x: x + width - hw, y: y - hw },
      { x: x - hw, y: y + height - hw },
      { x: x + width - hw, y: y + height - hw },
      { x: cx - hw, y: y - hw },
      { x: x + width - hw, y: cy - hw },
      { x: cx - hw, y: y + height - hw },
      { x: x - hw, y: cy - hw },
    ].forEach((handle) => {
      ctx.fillRect(handle.x, handle.y, HANDLE_SIZE, HANDLE_SIZE);
      ctx.strokeRect(handle.x, handle.y, HANDLE_SIZE, HANDLE_SIZE);
    });
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files && files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
          const layerName = files[0].name.split('.').slice(0, -1).join('.') || `Layer ${layers.length + 1}`;
          const isFirst = !canvasSizeRef.current.width || !canvasSizeRef.current.height;
          const cw = isFirst ? img.width : canvasSizeRef.current.width;
          const ch = isFirst ? img.height : canvasSizeRef.current.height;
          const fitScale = isFirst ? 1 : Math.min(cw / img.width, ch / img.height, 1);
          const newLayer = {
            img,
            x: 0,
            y: 0,
            width: img.width * fitScale,
            height: img.height * fitScale,
            opacity: 1,
            name: layerName,
            visible: true,
          };
          if (isFirst) {
            setCanvasSize({ width: img.width, height: img.height });
          }
          setLayers((prev) => [...prev, newLayer], 'Drop Image');
        };
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const isInHandle = (x, y, layer) => {
    const { x: layerX, y: layerY, width, height } = layer;
    if (!width || !height) return false;
    const hw = HANDLE_SIZE / 2;
    const cx = layerX + width / 2;
    const cy = layerY + height / 2;
    return [
      { x: layerX - hw, y: layerY - hw },
      { x: layerX + width - hw, y: layerY - hw },
      { x: layerX - hw, y: layerY + height - hw },
      { x: layerX + width - hw, y: layerY + height - hw },
      { x: cx - hw, y: layerY - hw },
      { x: layerX + width - hw, y: cy - hw },
      { x: cx - hw, y: layerY + height - hw },
      { x: layerX - hw, y: cy - hw },
    ].find((handle, index) => {
      if (x >= handle.x && x <= handle.x + HANDLE_SIZE && y >= handle.y && y <= handle.y + HANDLE_SIZE) {
        setCurrentHandle(index);
        return true;
      }
      return false;
    });
  };

  const isOnEdge = (mx, my, layer) => {
    const { x: lx, y: ly, width: w, height: h } = layer;
    if (!w || !h) return false;
    const t = 6;
    const onTop = my >= ly - t && my <= ly + t && mx >= lx && mx <= lx + w;
    const onBottom = my >= ly + h - t && my <= ly + h + t && mx >= lx && mx <= lx + w;
    const onLeft = mx >= lx - t && mx <= lx + t && my >= ly && my <= ly + h;
    const onRight = mx >= lx + w - t && mx <= lx + w + t && my >= ly && my <= ly + h;
    if (onTop) return 4;
    if (onBottom) return 6;
    if (onLeft) return 7;
    if (onRight) return 5;
    return false;
  };

  const getCanvasCoords = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (event) => {
    shiftRef.current = event.shiftKey;
    if (textInput) return;

    if (selectedTool === 'hand') {
      setIsPanning(true);
      setPanStart({ x: event.clientX - pan.x, y: event.clientY - pan.y });
      return;
    }

    const { x, y } = getCanvasCoords(event);

    if (selectedTool === 'text') {
      setTextDragging(true);
      setTextDragStart({ x, y });
      setTextDragEnd({ x, y });
      return;
    }

    if (selectedTool === 'rectangle') {
      setRectDragging(true);
      setRectDragStart({ x, y });
      setRectDragEnd({ x, y });
      return;
    }

    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      if (!layer.visible || layer.type === 'empty') continue;
      if (isInHandle(x, y, layer)) {
        setResizing(true);
        setDraggingIndex(i);
        aspectRatioRef.current = layer.width / layer.height;
        return;
      }
      const edge = isOnEdge(x, y, layer);
      if (edge !== false) {
        setCurrentHandle(edge);
        setResizing(true);
        setDraggingIndex(i);
        aspectRatioRef.current = layer.width / layer.height;
        return;
      }
    }

    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      if (!layer.visible || layer.type === 'empty') continue;
      if (layer.width && layer.height && x >= layer.x && x <= layer.x + layer.width && y >= layer.y && y <= layer.y + layer.height) {
        setDraggingIndex(i);
        setOffset({ x: x - layer.x, y: y - layer.y });
        setSelectedLayerIndex(i);
        return;
      }
    }

    setSelectedLayerIndex(null);
  };

  const commitText = () => {
    if (textInput && textInput.value.trim()) {
      const fontSize = 32;
      const fontFamily = 'Arial';
      const lines = textInput.value.split('\n');
      const ctx = contextRef.current;
      let maxWidth = 0;
      if (ctx) {
        ctx.font = `${fontSize}px ${fontFamily}`;
        lines.forEach((line) => {
          const m = ctx.measureText(line);
          if (m.width > maxWidth) maxWidth = m.width;
        });
      }
      const newLayer = {
        type: 'text',
        text: textInput.value,
        x: textInput.x,
        y: textInput.y,
        width: Math.max(textInput.width, maxWidth || 0),
        height: Math.max(textInput.height, lines.length * fontSize * 1.2),
        fontSize,
        fontFamily,
        color: '#000000',
        opacity: 1,
        name: lines[0].slice(0, 20) || `Text ${layers.length + 1}`,
        visible: true,
      };
      setLayers((prev) => [...prev, newLayer], 'Type Text');
      setSelectedLayerIndex((prev) => prev + 1);
    }
    setTextInput(null);
  };

  const HANDLE_CURSORS = ['nwse-resize', 'nesw-resize', 'nesw-resize', 'nwse-resize', 'ns-resize', 'ew-resize', 'ns-resize', 'ew-resize'];

  const handleMouseMove = (event) => {
    shiftRef.current = event.shiftKey;
    const { x, y } = getCanvasCoords(event);
    if (onCursorMove) onCursorMove({ x, y });

    if (isPanning) {
      setPan({ x: event.clientX - panStart.x, y: event.clientY - panStart.y });
      return;
    }

    if (textDragging) {
      setTextDragEnd({ x, y });
      return;
    }

    if (rectDragging) {
      setRectDragEnd({ x, y });
      return;
    }

    if (draggingIndex !== null) {
      const updatedLayers = [...layers];
      const layer = updatedLayers[draggingIndex];

      if (resizing) {
        const ar = aspectRatioRef.current;
        switch (currentHandle) {
          case 0: {
            const dx = layer.x - x;
            const dy = layer.y - y;
            if (shiftRef.current) {
              layer.width += dx;
              layer.height += dy;
            } else {
              const absDx = Math.abs(dx);
              const absDy = Math.abs(dy);
              if (absDx / ar > absDy) {
                layer.width += dx;
                layer.height += dx / ar;
              } else {
                layer.height += dy;
                layer.width += dy * ar;
              }
            }
            layer.x = x;
            layer.y = y;
            break;
          }
          case 1: {
            const dx = x - layer.x;
            const dy = layer.y - y;
            if (shiftRef.current) {
              layer.width = dx;
              layer.height = -dy;
            } else {
              if (dx / ar > Math.abs(dy)) {
                layer.width = dx;
                layer.height = dx / ar;
              } else {
                layer.height = -dy;
                layer.width = -dy * ar;
              }
            }
            layer.y = y;
            break;
          }
          case 2: {
            const dx = layer.x - x;
            const dy = y - layer.y;
            if (shiftRef.current) {
              layer.width += dx;
              layer.height = dy;
            } else {
              if (dx / ar > dy) {
                layer.width += dx;
                layer.height += dx / ar;
              } else {
                layer.height = dy;
                layer.width = dy * ar;
              }
            }
            layer.x = x;
            break;
          }
          case 3: {
            const dx = x - layer.x;
            const dy = y - layer.y;
            if (shiftRef.current) {
              layer.width = dx;
              layer.height = dy;
            } else {
              if (dx / ar > dy) {
                layer.width = dx;
                layer.height = dx / ar;
              } else {
                layer.height = dy;
                layer.width = dy * ar;
              }
            }
            break;
          }
          case 4: {
            if (shiftRef.current) {
              const dy = layer.y - y;
              layer.height += dy;
              layer.y = y;
            } else {
              const dy = layer.y - y;
              layer.height += dy;
              layer.width += dy / ar;
              layer.y = y;
              layer.x -= (dy / ar) / 2;
            }
            break;
          }
          case 5: {
            if (shiftRef.current) {
              const dx = x - layer.x;
              layer.width = dx;
            } else {
              const dx = x - layer.x;
              layer.width = dx;
              layer.height = dx / ar;
            }
            break;
          }
          case 6: {
            if (shiftRef.current) {
              const dy = y - layer.y;
              layer.height = dy;
            } else {
              const dy = y - layer.y;
              layer.height = dy;
              layer.width = dy * ar;
            }
            break;
          }
          case 7: {
            if (shiftRef.current) {
              const dx = layer.x - x;
              layer.width += dx;
              layer.x = x;
            } else {
              const dx = layer.x - x;
              layer.width += dx;
              layer.height += dx / ar;
              layer.x = x;
              layer.y -= (dx / ar) / 2;
            }
            break;
          }
          default:
            break;
        }
      } else {
        const SNAP_THRESHOLD = 8;
        let newX = x - offset.x;
        let newY = y - offset.y;
        const newLines = [];
        const cx = canvasSize.width / 2;
        const cy = canvasSize.height / 2;
        const lcX = newX + layer.width / 2;
        const lcY = newY + layer.height / 2;

        if (Math.abs(newX) < SNAP_THRESHOLD) { newX = 0; newLines.push({ type: 'v', pos: 0 }); }
        if (Math.abs(newX + layer.width - canvasSize.width) < SNAP_THRESHOLD) { newX = canvasSize.width - layer.width; newLines.push({ type: 'v', pos: canvasSize.width }); }
        if (Math.abs(lcX - cx) < SNAP_THRESHOLD) { newX = cx - layer.width / 2; newLines.push({ type: 'v', pos: cx }); }
        if (Math.abs(newY) < SNAP_THRESHOLD) { newY = 0; newLines.push({ type: 'h', pos: 0 }); }
        if (Math.abs(newY + layer.height - canvasSize.height) < SNAP_THRESHOLD) { newY = canvasSize.height - layer.height; newLines.push({ type: 'h', pos: canvasSize.height }); }
        if (Math.abs(lcY - cy) < SNAP_THRESHOLD) { newY = cy - layer.height / 2; newLines.push({ type: 'h', pos: cy }); }

        layer.x = newX;
        layer.y = newY;
        setSnapLines(newLines);
      }

      setLayers(updatedLayers, 'Move Layer');
    } else {
      let cursor = 'default';
      if (selectedTool === 'hand') {
        cursor = isPanning ? 'grabbing' : 'grab';
      } else if (selectedTool === 'zoom') {
        cursor = 'zoom-in';
      } else if (selectedTool === 'text') {
        cursor = 'text';
      } else if (selectedTool === 'rectangle') {
        cursor = 'crosshair';
      } else {
        for (let i = layers.length - 1; i >= 0; i--) {
          if (!layers[i].visible) continue;
          if (isInHandle(x, y, layers[i])) {
            cursor = HANDLE_CURSORS[currentHandle];
            break;
          }
          const edge = isOnEdge(x, y, layers[i]);
          if (edge !== false) {
            setCurrentHandle(edge);
            cursor = HANDLE_CURSORS[edge];
            break;
          }
        }
        if (cursor === 'default') {
          for (let i = layers.length - 1; i >= 0; i--) {
            const layer = layers[i];
            if (!layer.visible || !layer.width || !layer.height) continue;
            if (x >= layer.x && x <= layer.x + layer.width && y >= layer.y && y <= layer.y + layer.height) {
              cursor = 'move';
              break;
            }
          }
        }
      }
      canvasRef.current.style.cursor = cursor;
    }
  };

  const handleMouseUp = () => {
    if (textDragging && textDragStart && textDragEnd) {
      const x1 = Math.min(textDragStart.x, textDragEnd.x);
      const y1 = Math.min(textDragStart.y, textDragEnd.y);
      const x2 = Math.max(textDragStart.x, textDragEnd.x);
      const y2 = Math.max(textDragStart.y, textDragEnd.y);
      const w = Math.max(x2 - x1, 200);
      const h = Math.max(y2 - y1, 50);

      const containerRect = containerRef.current?.getBoundingClientRect();
      const wrapperRect = wrapperRef.current?.getBoundingClientRect();
      if (containerRect && wrapperRect) {
        setTextInput({
          x: x1,
          y: y1,
          width: w,
          height: h,
          screenX: containerRect.left - wrapperRect.left + x1 * zoom,
          screenY: containerRect.top - wrapperRect.top + y1 * zoom,
          screenW: w * zoom,
          screenH: h * zoom,
          value: '',
        });
      }
      setTextDragging(false);
      setTextDragStart(null);
      setTextDragEnd(null);
      return;
    }

    if (rectDragging && rectDragStart && rectDragEnd) {
      const x1 = Math.min(rectDragStart.x, rectDragEnd.x);
      const y1 = Math.min(rectDragStart.y, rectDragEnd.y);
      const w = Math.abs(rectDragEnd.x - rectDragStart.x);
      const h = Math.abs(rectDragEnd.y - rectDragStart.y);
      if (w > 2 && h > 2) {
        const newLayer = {
          type: 'rect',
          x: x1,
          y: y1,
          width: w,
          height: h,
          fill: rectFill,
          stroke: rectStroke,
          strokeWidth: rectStrokeWidth,
          opacity: 1,
          name: `Rectangle ${layers.length + 1}`,
          visible: true,
        };
        setLayers((prev) => [...prev, newLayer], 'Rectangle');
        setSelectedLayerIndex((prev) => prev + 1);
      }
      setRectDragging(false);
      setRectDragStart(null);
      setRectDragEnd(null);
      return;
    }

    setDraggingIndex(null);
    setResizing(false);
    setCurrentHandle(null);
    setIsPanning(false);
    setSnapLines([]);
    setTextDragging(false);
    setTextDragStart(null);
    setTextDragEnd(null);
  };

  const handleWheel = useCallback((event) => {
    event.preventDefault();

    if (event.ctrlKey) {
      // Pinch-to-zoom: ctrlKey + two fingers diagonal
      const delta = -event.deltaY * 0.01;
      setZoom((prev) => {
        const next = Math.min(10, Math.max(0.05, prev + delta));
        if (onZoomChange) onZoomChange(next * 100);
        return next;
      });
    } else {
      // Two-finger scroll → pan
      setPan((prev) => ({
        x: prev.x - event.deltaX,
        y: prev.y - event.deltaY,
      }));
    }
  }, [onZoomChange]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (wrapper) {
      wrapper.addEventListener('wheel', handleWheel, { passive: false });
      return () => wrapper.removeEventListener('wheel', handleWheel);
    }
  }, [handleWheel]);

  const handleNewFile = (width, height) => {
    setCanvasSize({ width, height });
    setLayers([], 'New File');
    setSelectedLayerIndex(null);
    setShowNewFileModal(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setTextInput(null);
    if (context) {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const handleKeyDown = (event) => {
    if (textInput) {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        commitText();
      }
      if (event.key === 'Escape') {
        setTextInput(null);
      }
      return;
    }

    if (event.key === 'Backspace' && selectedLayerIndex !== null && selectedTool !== 'text') {
      setLayers((prev) => prev.filter((_, i) => i !== selectedLayerIndex), 'Delete Layer');
      setSelectedLayerIndex(null);
    }
    if (event.key === 'Enter' && resizing) {
      setResizing(false);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayerIndex, resizing, textInput, layers]);

  return (
    <CanvasArea ref={wrapperRef}>
      <NewFileBar>
        <NewFileButton onClick={() => setShowNewFileModal(true)}>+</NewFileButton>
      </NewFileBar>

      {selectedTool === 'rectangle' && (
        <ToolOptionsBar>
          <ToolOptLabel>Fill</ToolOptLabel>
          <ToolOptColor type="color" value={rectFill} onChange={(e) => setRectFill(e.target.value)} />
          <ToolOptLabel>Stroke</ToolOptLabel>
          <ToolOptColor type="color" value={rectStroke} onChange={(e) => setRectStroke(e.target.value)} />
          <ToolOptLabel>Width</ToolOptLabel>
          <ToolOptNumber type="number" min="0" max="20" value={rectStrokeWidth} onChange={(e) => setRectStrokeWidth(Number(e.target.value))} />
        </ToolOptionsBar>
      )}

      {showNewFileModal && (
        <ModalOverlay onClick={() => setShowNewFileModal(false)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>New Document</ModalTitle>
            {PRESETS.map((preset) => (
              <PresetButton key={preset.label} onClick={() => handleNewFile(preset.width, preset.height)}>
                {preset.label}
              </PresetButton>
            ))}
          </Modal>
        </ModalOverlay>
      )}

      <CanvasContent>
        {!canvasSize.width || !canvasSize.height ? (
          <DropHint onDrop={handleDrop} onDragOver={handleDragOver}>
            Drop an image here
          </DropHint>
        ) : (
          <>
            <CanvasTransform ref={containerRef} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
              <CanvasContainer>
                <StyledCanvas
                  ref={canvasRef}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  width={canvasSize.width}
                  height={canvasSize.height}
                />
              </CanvasContainer>
            </CanvasTransform>
            {textInput && (
              <TextInputOverlay
                style={{
                  left: textInput.screenX,
                  top: textInput.screenY,
                  width: textInput.screenW,
                  height: textInput.screenH,
                }}
              >
                <TextInput
                  ref={textInputRef}
                  value={textInput.value}
                  onChange={(e) => setTextInput((prev) => ({ ...prev, value: e.target.value }))}
                  onBlur={commitText}
                  placeholder="Type here..."
                  rows={1}
                />
              </TextInputOverlay>
            )}
          </>
        )}
      </CanvasContent>
    </CanvasArea>
  );
};

const CanvasArea = styled.div`
  flex: 1;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #404040;
  overflow: hidden;
  position: relative;
  min-width: 0;
  min-height: 0;
`;

const ToolOptionsBar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  background: #2c2c2c;
  border-bottom: 1px solid #1a1a1a;
  flex-shrink: 0;
  z-index: 10;
`;

const ToolOptLabel = styled.span`
  font-size: 11px;
  color: #999;
`;

const ToolOptColor = styled.input`
  width: 28px;
  height: 22px;
  border: 1px solid #555;
  border-radius: 3px;
  cursor: pointer;
  padding: 0;
  background: none;
`;

const ToolOptNumber = styled.input`
  width: 48px;
  height: 22px;
  background: #1a1a1a;
  border: 1px solid #444;
  color: #ccc;
  text-align: center;
  padding: 0 4px;
  font-size: 11px;
  border-radius: 2px;
`;

const CanvasContent = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  position: relative;
  min-width: 0;
  min-height: 0;
`;

const NewFileBar = styled.div`
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 10;
`;

const NewFileButton = styled.button`
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #333;
  color: #ccc;
  border: 1px solid #555;
  border-radius: 3px;
  cursor: pointer;
  font-size: 18px;
  &:hover { background: #444; color: #fff; }
`;

const DropHint = styled.div`
  position: absolute;
  inset: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #777;
  font-size: 16px;
  border: 2px dashed #555;
  border-radius: 8px;
`;

const CanvasTransform = styled.div`
  transform-origin: center center;
`;

const CanvasContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const StyledCanvas = styled.canvas`
  background: #fff;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.5);
  display: block;
`;

const TextInputOverlay = styled.div`
  position: absolute;
  z-index: 20;
  pointer-events: auto;
`;

const TextInput = styled.textarea`
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.9);
  border: 1px dashed #4a90d9;
  color: #000;
  font-size: 32px;
  font-family: Arial, sans-serif;
  padding: 4px 6px;
  outline: none;
  resize: none;
  line-height: 1.2;
  overflow: hidden;

  &::placeholder {
    color: #888;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
`;

const Modal = styled.div`
  background: #333;
  padding: 24px;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid #555;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
`;

const ModalTitle = styled.h3`
  color: #ddd;
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 500;
`;

const PresetButton = styled.button`
  padding: 10px 20px;
  background: #444;
  color: #ccc;
  border: 1px solid #555;
  cursor: pointer;
  font-size: 13px;
  border-radius: 3px;
  &:hover { background: #555; color: #fff; }
`;

export default CanvasV10;
