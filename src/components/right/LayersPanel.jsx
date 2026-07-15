import { useState } from 'react';
import { styled } from '@linaria/react';
import eyesPng from '../../assets/eyes.png';
import addLayerPng from '../../assets/addLayer.png';
import removeLayerPng from '../../assets/removeLayer.png';

const LayersPanel = ({
  layers,
  selectedLayerIndex,
  onSelectLayer,
  onReorderLayers,
  onAddLayer,
  onDuplicateLayer,
  onRemoveLayer,
  onToggleVisibility,
}) => {
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleDragStart = (e, visualIndex) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', visualIndex.toString());
  };

  const handleDragOver = (e, visualIndex) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(visualIndex);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropVisualIndex) => {
    e.preventDefault();
    const dragVisualIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    setDragOverIndex(null);

    if (dragVisualIndex === dropVisualIndex) return;

    // Convert visual indices to array indices (reversed list)
    const dragArrayIndex = layers.length - 1 - dragVisualIndex;
    const dropArrayIndex = layers.length - 1 - dropVisualIndex;

    const reordered = [...layers];
    const [moved] = reordered.splice(dragArrayIndex, 1);
    const insertAt = dropArrayIndex > dragArrayIndex ? dropArrayIndex : dropArrayIndex;
    reordered.splice(insertAt, 0, moved);
    onReorderLayers(reordered);

    if (selectedLayerIndex === dragArrayIndex) {
      onSelectLayer(insertAt);
    }
  };

  return (
    <Panel>
      <PanelHeader>
        <Tab active>Layers</Tab>
      </PanelHeader>

      <LayerOptions>
        <OpacityRow>
          <Label>Opacity</Label>
          <OpacityInput
            type="number"
            min="0"
            max="100"
            value={layers[selectedLayerIndex]?.opacity != null ? Math.round(layers[selectedLayerIndex].opacity * 100) : 100}
            readOnly
          />
          <Percent>%</Percent>
        </OpacityRow>
        <BlendRow>
          <Label>Blend</Label>
          <BlendSelect>
            <option>Normal</option>
            <option>Multiply</option>
            <option>Screen</option>
            <option>Overlay</option>
            <option>Darken</option>
            <option>Lighten</option>
            <option>Color Dodge</option>
            <option>Color Burn</option>
            <option>Hard Light</option>
            <option>Soft Light</option>
            <option>Difference</option>
            <option>Exclusion</option>
          </BlendSelect>
        </BlendRow>
      </LayerOptions>

      <LayerList>
        {[...layers].reverse().map((layer, reversedIndex) => {
          const arrayIndex = layers.length - 1 - reversedIndex;
          const isDragOver = dragOverIndex === reversedIndex;
          return (
            <Layer
              key={arrayIndex}
              draggable
              selected={arrayIndex === selectedLayerIndex}
              dragOver={isDragOver}
              onClick={() => onSelectLayer(arrayIndex)}
              onDragStart={(e) => handleDragStart(e, reversedIndex)}
              onDragOver={(e) => handleDragOver(e, reversedIndex)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, reversedIndex)}
            >
              <LayerThumb />
              <LayerInfo>
                <LayerName>{layer.name}</LayerName>
                <LayerMeta>Normal, {Math.round((layer.opacity ?? 1) * 100)}%</LayerMeta>
              </LayerInfo>
              <LayerActions>
                <VisibilityBtn onClick={(e) => { e.stopPropagation(); onToggleVisibility(arrayIndex); }}>
                  {layer.visible ? <img src={eyesPng} alt="visible" width={14} /> : <VisibilityOff />}
                </VisibilityBtn>
              </LayerActions>
            </Layer>
          );
        })}
      </LayerList>

      <PanelFooter>
        <FooterBtn onClick={onAddLayer} title="New Layer">
          <img src={addLayerPng} alt="Add Layer" width={16} height={16} />
        </FooterBtn>
        <FooterBtn
          onClick={() => onDuplicateLayer(selectedLayerIndex)}
          title="Duplicate Layer"
        >
          <img src={addLayerPng} alt="Duplicate Layer" width={16} height={16} />
        </FooterBtn>
        <FooterBtn
          onClick={() => onRemoveLayer(selectedLayerIndex)}
          title="Delete Layer"
        >
          <img src={removeLayerPng} alt="Delete Layer" width={16} height={16} />
        </FooterBtn>
      </PanelFooter>
    </Panel>
  );
};

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
`;

const PanelHeader = styled.div`
  display: flex;
  height: 26px;
  background: #333;
  border-bottom: 1px solid #1a1a1a;
`;

const Tab = styled.div`
  padding: 4px 12px;
  font-size: 11px;
  color: ${(p) => (p.active ? '#ccc' : '#888')};
  background: ${(p) => (p.active ? '#2c2c2c' : 'transparent')};
  border-right: 1px solid #1a1a1a;
  cursor: pointer;
`;

const LayerOptions = styled.div`
  padding: 8px;
  border-bottom: 1px solid #1a1a1a;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const OpacityRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const BlendRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const Label = styled.span`
  font-size: 11px;
  color: #999;
  width: 42px;
  flex-shrink: 0;
`;

const OpacityInput = styled.input`
  width: 44px;
  height: 20px;
  background: #1a1a1a;
  border: 1px solid #444;
  color: #ccc;
  text-align: right;
  padding: 0 4px;
  font-size: 11px;
  border-radius: 2px;
`;

const Percent = styled.span`
  font-size: 11px;
  color: #999;
`;

const BlendSelect = styled.select`
  flex: 1;
  height: 22px;
  background: #1a1a1a;
  border: 1px solid #444;
  color: #ccc;
  font-size: 11px;
  padding: 0 4px;
  border-radius: 2px;
`;

const LayerList = styled.div`
  flex: 1;
  overflow-y: auto;
  background: #252525;
`;

const Layer = styled.div`
  display: flex;
  align-items: center;
  height: 40px;
  padding: 4px 8px;
  gap: 8px;
  border-bottom: 1px solid #1a1a1a;
  cursor: grab;
  background: ${(p) => (p.selected ? '#3a5a7a' : p.dragOver ? '#2a4a6a' : 'transparent')};
  border-top: ${(p) => (p.dragOver ? '2px solid #6aafef' : '2px solid transparent')};

  &:hover {
    background: ${(p) => (p.selected ? '#3a5a7a' : '#333')};
  }

  &:active {
    cursor: grabbing;
  }
`;

const LayerThumb = styled.div`
  width: 32px;
  height: 32px;
  background: #555;
  border: 1px solid #444;
  border-radius: 2px;
  flex-shrink: 0;
  background-image: repeating-conic-gradient(#444 0% 25%, #555 0% 50%) 50% / 8px 8px;
`;

const LayerInfo = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const LayerName = styled.span`
  font-size: 11px;
  color: #ddd;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const LayerMeta = styled.span`
  font-size: 10px;
  color: #888;
`;

const LayerActions = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const VisibilityBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;

  &:hover {
    color: #fff;
  }
`;

const VisibilityOff = styled.div`
  width: 14px;
  height: 14px;
  border: 1px solid #555;
  border-radius: 2px;
`;

const PanelFooter = styled.div`
  display: flex;
  justify-content: center;
  gap: 4px;
  padding: 6px;
  background: #2c2c2c;
  border-top: 1px solid #1a1a1a;
`;

const FooterBtn = styled.button`
  width: 28px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 3px;
  cursor: pointer;

  img {
    filter: invert(1) brightness(0.7);
  }

  &:hover {
    background: #444;
    img {
      filter: invert(1) brightness(1);
    }
  }
`;

export default LayersPanel;
