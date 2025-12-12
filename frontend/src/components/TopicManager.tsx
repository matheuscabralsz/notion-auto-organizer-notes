import React, { useState } from 'react';
import { Topic, NotionPage } from '../api';

interface TopicManagerProps {
  topics: Topic[];
  pages: NotionPage[];
  onLoadPages: () => void;
  pagesLoading: boolean;
  onCreate: (
    name: string,
    notionPageId: string,
    notionPageTitle: string
  ) => void;
  onDelete: (topicId: string) => void;
}

function TopicManager({
  topics,
  pages,
  onLoadPages,
  pagesLoading,
  onCreate,
  onDelete,
}: TopicManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [topicName, setTopicName] = useState('');
  const [selectedPage, setSelectedPage] = useState<NotionPage | null>(null);
  const [showPageSelector, setShowPageSelector] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicName.trim() || !selectedPage) return;

    onCreate(topicName.trim(), selectedPage.id, selectedPage.title);
    setTopicName('');
    setSelectedPage(null);
    setShowForm(false);
  };

  const handleSelectPage = () => {
    if (pages.length === 0) {
      onLoadPages();
    }
    setShowPageSelector(true);
  };

  const handlePageSelect = (page: NotionPage) => {
    setSelectedPage(page);
    setShowPageSelector(false);
  };

  return (
    <div>
      {topics.length > 0 && (
        <div className="topic-list mb-2">
          {topics.map((topic) => (
            <div key={topic.id} className="topic-item">
              <div className="topic-item-info">
                <span className="topic-item-name">{topic.name}</span>
                <span className="topic-item-page">
                  Page: {topic.notionPageTitle}
                </span>
              </div>
              <button
                className="btn-danger"
                onClick={() => onDelete(topic.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {!showForm ? (
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          Add Topic
        </button>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="mb-1">
            <label>
              <strong>Topic Name:</strong>
            </label>
            <input
              type="text"
              placeholder="e.g., JavaScript, Docker, Kubernetes"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
            />
          </div>

          <div className="mb-1">
            <label>
              <strong>Target Page:</strong>
            </label>
            {selectedPage ? (
              <div className="topic-item">
                <div className="topic-item-info">
                  <span className="topic-item-name">{selectedPage.title}</span>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleSelectPage}
                >
                  Change
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleSelectPage}
                disabled={pagesLoading}
                style={{ width: '100%' }}
              >
                {pagesLoading ? 'Loading...' : 'Select Target Page'}
              </button>
            )}
          </div>

          {showPageSelector && pages.length > 0 && (
            <div
              className="page-selector mb-1"
              style={{ maxHeight: '200px', overflowY: 'auto' }}
            >
              {pages.map((page) => (
                <div
                  key={page.id}
                  className="page-option"
                  onClick={() => handlePageSelect(page)}
                >
                  <span className="page-option-icon">{page.icon || '📄'}</span>
                  <span className="page-option-title">{page.title}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex-row">
            <button
              type="submit"
              className="btn-success"
              disabled={!topicName.trim() || !selectedPage}
            >
              Create Topic
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setShowForm(false);
                setTopicName('');
                setSelectedPage(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default TopicManager;
