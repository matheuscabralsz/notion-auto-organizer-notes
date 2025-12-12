import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api, User, NotionPage, Topic, OrganizeResult } from '../api';
import PageSelector from './PageSelector';
import TopicManager from './TopicManager';

function Dashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const userId = searchParams.get('userId');

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState<NotionPage[]>([]);
  const [pagesLoading, setPagesLoading] = useState(false);
  const [organizing, setOrganizing] = useState(false);
  const [result, setResult] = useState<OrganizeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    if (!userId) {
      navigate('/');
      return;
    }

    try {
      const { user: userData } = await api.auth.getCurrentUser(userId);
      if (!userData) {
        navigate('/');
        return;
      }
      setUser(userData);
    } catch (err) {
      console.error('Failed to load user:', err);
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [userId, navigate]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const loadPages = async () => {
    if (!userId) return;
    setPagesLoading(true);
    try {
      const { pages: pageData } = await api.notion.searchPages(userId);
      setPages(pageData);
    } catch (err) {
      console.error('Failed to load pages:', err);
      setError('Failed to load Notion pages');
    } finally {
      setPagesLoading(false);
    }
  };

  const handleSourcePageSelect = async (page: NotionPage) => {
    if (!userId) return;
    try {
      await api.users.updateSourcePage(userId, page.id, page.title);
      setUser((prev) =>
        prev
          ? { ...prev, sourcePageId: page.id, sourcePageTitle: page.title }
          : null
      );
    } catch (err) {
      console.error('Failed to update source page:', err);
      setError('Failed to update source page');
    }
  };

  const handleTopicCreate = async (
    name: string,
    notionPageId: string,
    notionPageTitle: string
  ) => {
    if (!userId) return;
    try {
      const { topic } = await api.topics.create(
        userId,
        name,
        notionPageId,
        notionPageTitle
      );
      setUser((prev) =>
        prev ? { ...prev, topics: [...prev.topics, topic] } : null
      );
    } catch (err) {
      console.error('Failed to create topic:', err);
      setError('Failed to create topic');
    }
  };

  const handleTopicDelete = async (topicId: string) => {
    if (!userId) return;
    try {
      await api.topics.delete(userId, topicId);
      setUser((prev) =>
        prev
          ? { ...prev, topics: prev.topics.filter((t) => t.id !== topicId) }
          : null
      );
    } catch (err) {
      console.error('Failed to delete topic:', err);
      setError('Failed to delete topic');
    }
  };

  const handleOrganize = async () => {
    if (!userId) return;
    setOrganizing(true);
    setResult(null);
    setError(null);

    try {
      const organizeResult = await api.organize.run(userId);
      setResult(organizeResult);
    } catch (err) {
      console.error('Failed to organize:', err);
      setError(err instanceof Error ? err.message : 'Failed to organize notes');
    } finally {
      setOrganizing(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const canOrganize = user.sourcePageId && user.topics.length > 0;

  return (
    <div className="container">
      <div className="header">
        <h1>Notion Note Organizer</h1>
        <p>Connected to: {user.workspaceName}</p>
      </div>

      {error && (
        <div className="message message-error">
          {error}
          <button
            className="btn-secondary"
            style={{ marginLeft: '1rem' }}
            onClick={() => setError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {result && (
        <div
          className={`message ${
            result.success ? 'message-success' : 'message-error'
          }`}
        >
          <strong>{result.message}</strong>
          {result.topicsUpdated.length > 0 && (
            <div className="mt-1">
              Updated topics: {result.topicsUpdated.join(', ')}
            </div>
          )}
          <div className="mt-1">
            Blocks processed: {result.contentProcessed}
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="card-title">1. Select Source Page (Daily Notes)</h3>
        <p className="mb-2">
          Choose the page containing your daily notes that you want to organize.
        </p>

        {user.sourcePageId ? (
          <div>
            <div className="topic-item">
              <div className="topic-item-info">
                <span className="topic-item-name">
                  {user.sourcePageTitle || 'Selected Page'}
                </span>
                <span className="topic-item-page">
                  ID: {user.sourcePageId.slice(0, 8)}...
                </span>
              </div>
              <button
                className="btn-secondary"
                onClick={() => {
                  loadPages();
                }}
              >
                Change
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn-primary"
            onClick={loadPages}
            disabled={pagesLoading}
          >
            {pagesLoading ? 'Loading...' : 'Select Page'}
          </button>
        )}

        {pages.length > 0 && (
          <PageSelector
            pages={pages}
            selectedPageId={user.sourcePageId}
            onSelect={handleSourcePageSelect}
            onClose={() => setPages([])}
          />
        )}
      </div>

      <div className="card">
        <h3 className="card-title">2. Configure Topics</h3>
        <p className="mb-2">
          Add topics and link them to Notion pages where categorized content
          will be appended.
        </p>

        <TopicManager
          topics={user.topics}
          pages={pages}
          onLoadPages={loadPages}
          pagesLoading={pagesLoading}
          onCreate={handleTopicCreate}
          onDelete={handleTopicDelete}
        />
      </div>

      <div className="card" style={{ textAlign: 'center' }}>
        <h3 className="card-title">3. Organize Notes</h3>
        <p className="mb-2">
          Click the button below to analyze and organize new content from your
          daily notes.
        </p>

        {!canOrganize && (
          <div className="message message-info mb-2">
            {!user.sourcePageId
              ? 'Please select a source page first.'
              : 'Please add at least one topic.'}
          </div>
        )}

        <button
          className="btn-success btn-large"
          onClick={handleOrganize}
          disabled={!canOrganize || organizing}
        >
          {organizing ? 'Organizing...' : 'Organize Notes'}
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
