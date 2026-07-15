import React, { useState, useEffect, useRef } from 'react';
import { styled } from '@linaria/react';

const DropdownView = () => {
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

  return (
    <DropdownContainer ref={dropdownRef}>
      <DropdownButton onClick={() => setIsOpen(!isOpen)}>View</DropdownButton>
      {isOpen && (
        <DropdownMenu>
          <DropdownItem onClick={() => setIsOpen(false)}>Zoom In</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Zoom Out</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Fit on Screen</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Actual Pixels</DropdownItem>
          <Separator />
          <DropdownItem onClick={() => setIsOpen(false)}>Rulers</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Grid</DropdownItem>
          <DropdownItem onClick={() => setIsOpen(false)}>Guides</DropdownItem>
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

export default DropdownView;
