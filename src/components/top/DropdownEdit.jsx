import React, { useState, useEffect, useRef } from 'react';
import { styled } from '@linaria/react';

const DropdownEdit = ({ onSelectTool, selectedLayerIndex }) => {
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

  const handleFreeTransform = () => {
    onSelectTool('move');
    setIsOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 't') {
        e.preventDefault();
        onSelectTool('move');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectTool]);

  return (
    <DropdownContainer ref={dropdownRef}>
      <DropdownButton onClick={() => setIsOpen(!isOpen)}>Edit</DropdownButton>
      {isOpen && (
        <DropdownMenu>
          <DropdownItem onClick={() => setIsOpen(false)}>Undo</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Redo</DropdownItem>
          <Separator />
          <DropdownItem onClick={() => setIsOpen(false)}>Cut</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Copy</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Paste</DropdownItem>
          <Separator />
          <DropdownItem onClick={handleFreeTransform}>Free Transform</DropdownItem>
          <Separator />
          <DropdownItem onClick={() => setIsOpen(false)}>Fill...</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Stroke...</DropdownItem>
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

export default DropdownEdit;
