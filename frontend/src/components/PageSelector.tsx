import React from 'react';
import { NotionPage } from '../api';

interface PageSelectorProps {
  pages: NotionPage[];
  selectedPageId: string | null;
  onSelect: (page: NotionPage) => void;
  onClose: () => void;
}

function PageSelector({
  pages,
  selectedPageId,
  onSelect,
  onClose,
}: PageSelectorProps) {
  const handleSelect = (page: NotionPage) => {
    onSelect(page);
    onClose();
  };

  return (
    <div className="mt-2">
      <div className="flex-row mb-1">
        <strong>Select a page:</strong>
        <button
          className="btn-secondary"
          style={{ marginLeft: 'auto' }}
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
      <div
        className="page-selector"
        style={{ maxHeight: '300px', overflowY: 'auto' }}
      >
        {pages.map((page) => (
          <div
            key={page.id}
            className={`page-option ${
              page.id === selectedPageId ? 'selected' : ''
            }`}
            onClick={() => handleSelect(page)}
          >
            <span className="page-option-icon">{page.icon || '📄'}</span>
            <span className="page-option-title">{page.title}</span>
          </div>
        ))}
        {pages.length === 0 && (
          <div className="loading">No pages found. Make sure you have shared pages with the integration.</div>
        )}
      </div>
    </div>
  );
}

export default PageSelector;
