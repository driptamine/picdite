import React, { useState, useEffect, useRef, useMemo } from 'react';
import { styled } from '@linaria/react';

const SearchBar = ({ onAction }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const actions = useMemo(() => [
    { name: 'New...', menu: 'File', action: 'new' },
    { name: 'Save', menu: 'File', action: 'save' },
    { name: 'Open Saved', menu: 'File', action: 'openSaved' },
    { name: 'Export As PNG', menu: 'File', action: 'exportPng' },
    { name: 'Export As JPG', menu: 'File', action: 'exportJpg' },
    { name: 'Undo', menu: 'Edit', shortcut: '⌘Z', action: 'undo' },
    { name: 'Redo', menu: 'Edit', shortcut: '⌘⇧Z', action: 'redo' },
    { name: 'Free Transform', menu: 'Edit', shortcut: '⌘T', action: 'freeTransform' },
    { name: 'Zoom In', menu: 'View', action: 'zoomIn' },
    { name: 'Zoom Out', menu: 'View', action: 'zoomOut' },
    { name: 'Fit on Screen', menu: 'View', action: 'fitOnScreen' },
    { name: 'Actual Pixels', menu: 'View', action: 'actualPixels' },
    { name: 'Move Tool', menu: 'Tools', shortcut: 'V', action: 'toolMove' },
    { name: 'Marquee Tool', menu: 'Tools', shortcut: 'M', action: 'toolMarquee' },
    { name: 'Lasso Tool', menu: 'Tools', shortcut: 'L', action: 'toolLasso' },
    { name: 'Magic Wand Tool', menu: 'Tools', shortcut: 'W', action: 'toolMagicWand' },
    { name: 'Crop Tool', menu: 'Tools', shortcut: 'C', action: 'toolCrop' },
    { name: 'Eyedropper Tool', menu: 'Tools', shortcut: 'I', action: 'toolEyedropper' },
    { name: 'Brush Tool', menu: 'Tools', shortcut: 'B', action: 'toolBrush' },
    { name: 'Eraser Tool', menu: 'Tools', shortcut: 'E', action: 'toolEraser' },
    { name: 'Clone Tool', menu: 'Tools', shortcut: 'S', action: 'toolClone' },
    { name: 'Text Tool', menu: 'Tools', shortcut: 'T', action: 'toolText' },
    { name: 'Rectangle Tool', menu: 'Tools', shortcut: 'U', action: 'toolRectangle' },
    { name: 'Hand Tool', menu: 'Tools', shortcut: 'H', action: 'toolHand' },
    { name: 'Zoom Tool', menu: 'Tools', shortcut: 'Z', action: 'toolZoom' },
    { name: 'Add Layer', menu: 'Layer', action: 'addLayer' },
    { name: 'Duplicate Layer', menu: 'Layer', action: 'duplicateLayer' },
    { name: 'Delete Layer', menu: 'Layer', action: 'deleteLayer' },
  ], []);

  const filtered = useMemo(() => {
    if (!query.trim()) return actions;
    const q = query.toLowerCase();
    return actions.filter(
      (a) => a.name.toLowerCase().includes(q) || a.menu.toLowerCase().includes(q)
    );
  }, [query, actions]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelect = (action) => {
    onAction(action.action);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      handleSelect(filtered[selectedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <Container ref={containerRef}>
      <SearchIcon onClick={() => setIsOpen(!isOpen)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </SearchIcon>
      {isOpen && (
        <SearchDropdown>
          <SearchInput
            ref={inputRef}
            placeholder="Search tools and commands..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <ResultsList>
            {filtered.length === 0 && (
              <NoResults>No results found</NoResults>
            )}
            {filtered.map((item, i) => (
              <ResultItem
                key={item.action}
                active={i === selectedIndex}
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setSelectedIndex(i)}
              >
                <ResultName>{item.name}</ResultName>
                <ResultMeta>
                  {item.shortcut && <Shortcut>{item.shortcut}</Shortcut>}
                  <MenuTag>{item.menu}</MenuTag>
                </ResultMeta>
              </ResultItem>
            ))}
          </ResultsList>
        </SearchDropdown>
      )}
    </Container>
  );
};

const Container = styled.div`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  z-index: 300;
`;

const SearchIcon = styled.button`
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px 6px;
  display: flex;
  align-items: center;
  border-radius: 3px;
  &:hover { background: #444; }
`;

const SearchDropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 340px;
  background: #2c2c2c;
  border: 1px solid #555;
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  z-index: 200;
  overflow: hidden;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  background: #1a1a1a;
  border: none;
  border-bottom: 1px solid #444;
  color: #eee;
  font-size: 13px;
  outline: none;
  box-sizing: border-box;
`;

const ResultsList = styled.div`
  max-height: 320px;
  overflow-y: auto;
`;

const ResultItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 12px;
  cursor: pointer;
  background: ${(p) => (p.active ? '#3a5a7a' : 'transparent')};
  &:hover { background: #3a5a7a; }
`;

const ResultName = styled.span`
  font-size: 12px;
  color: #ddd;
`;

const ResultMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Shortcut = styled.span`
  font-size: 11px;
  color: #888;
`;

const MenuTag = styled.span`
  font-size: 10px;
  color: #666;
  background: #3a3a3a;
  padding: 1px 6px;
  border-radius: 3px;
`;

const NoResults = styled.div`
  padding: 16px;
  text-align: center;
  color: #666;
  font-size: 12px;
`;

export default SearchBar;
