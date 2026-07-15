import { styled } from '@linaria/react';

const StatusBar = ({ zoom, canvasSize, cursorPos }) => {
  return (
    <Bar>
      <Left>
        <StatusItem>{canvasSize.width} × {canvasSize.height} px</StatusItem>
        <Separator>|</Separator>
        <StatusItem>RGB/8</StatusItem>
      </Left>
      <Center>
        <StatusItem>{Math.round(zoom)}%</StatusItem>
      </Center>
      <Right>
        <StatusItem>X: {Math.round(cursorPos.x)} Y: {Math.round(cursorPos.y)}</StatusItem>
      </Right>
    </Bar>
  );
};

const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 24px;
  background: #2c2c2c;
  border-top: 1px solid #1a1a1a;
  padding: 0 10px;
  font-size: 11px;
  color: #999;
  flex-shrink: 0;
`;

const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Center = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusItem = styled.span`
  font-size: 11px;
`;

const Separator = styled.span`
  color: #555;
`;

export default StatusBar;
