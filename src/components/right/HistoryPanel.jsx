import { styled } from '@linaria/react';

const HistoryPanel = ({ history, historyIndex, onJumpTo }) => {
  return (
    <Panel>
      <PanelHeader>
        <Tab active>History</Tab>
      </PanelHeader>
      <HistoryList>
        {history.map((entry, i) => (
          <HistoryItem
            key={i}
            active={i === historyIndex}
            future={i > historyIndex}
            onClick={() => onJumpTo(i)}
          >
            {entry.name}
          </HistoryItem>
        ))}
      </HistoryList>
    </Panel>
  );
};

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  height: 160px;
  min-height: 100px;
  border-top: 1px solid #1a1a1a;
`;

const PanelHeader = styled.div`
  display: flex;
  height: 26px;
  background: #333;
  border-bottom: 1px solid #1a1a1a;
  flex-shrink: 0;
`;

const Tab = styled.div`
  padding: 4px 12px;
  font-size: 11px;
  color: ${(p) => (p.active ? '#ccc' : '#888')};
  background: ${(p) => (p.active ? '#2c2c2c' : 'transparent')};
  border-right: 1px solid #1a1a1a;
  cursor: pointer;
`;

const HistoryList = styled.div`
  flex: 1;
  overflow-y: auto;
  background: #252525;
`;

const HistoryItem = styled.div`
  padding: 4px 10px;
  font-size: 11px;
  cursor: pointer;
  border-bottom: 1px solid #1a1a1a;
  color: ${(p) => (p.future ? '#555' : '#ccc')};
  background: ${(p) => (p.active ? '#3a5a7a' : 'transparent')};

  &:hover {
    background: ${(p) => (p.active ? '#3a5a7a' : '#333')};
  }
`;

export default HistoryPanel;
