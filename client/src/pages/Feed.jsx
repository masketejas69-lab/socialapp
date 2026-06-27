import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/useAuth';
import PostCard from '../components/PostCard';

function Feed() {
  const { user, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  
  const [suggestions, setSuggestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchPanel, setShowSearchPanel] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchFeed();
    fetchSuggestions();
  }, []);

  const handleSearch = useCallback(async () => {
    try {
      setIsSearching(true);
      const res = await api.get(`/users/search?q=${searchQuery}`);
      setSearchResults(res.data);
    } catch (err) {
      console.log('Error searching users:', err);
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      handleSearch();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, handleSearch]);

  async function fetchFeed() {
    try {
      const res = await api.get('/posts/feed');
      setPosts(res.data);
    } catch (err) {
      console.log('Error fetching feed:', err);
    }
  }

  async function fetchSuggestions() {
    try {
      const res = await api.get('/users');
      setSuggestions(res.data);
    } catch (err) {
      console.log('Error fetching suggestions:', err);
    }
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await api.post('/posts/create', { content, image });
      setContent('');
      setImage('');
      fetchFeed();
    } catch (err) {
      console.log('Error creating post:', err);
    }
  }

  async function handleFollow(userId) {
    try {
      await api.post(`/users/follow/${userId}`);
      fetchSuggestions();
      fetchFeed();
      if (searchQuery.trim() !== '') {
        handleSearch();
      }
    } catch (err) {
      console.log('Error following user:', err);
    }
  }

  function handlePostDelete(postId) {
    setPosts(posts.filter(p => p._id !== postId));
  }

  const currentUserId = user.id || user._id;

  return (
    <div className="insta-layout">
      <aside className="insta-sidebar">
        <div className="sidebar-logo">
          <h2>VibeNet</h2>
        </div>
        
        <nav className="sidebar-nav">
          <Link to="/" className="nav-item active" onClick={() => setShowSearchPanel(false)}>
            <span className="nav-icon">🏠</span>
            <span className="nav-label">Home</span>
          </Link>
          
          <div className="nav-item" onClick={() => setShowSearchPanel(!showSearchPanel)}>
            <span className="nav-icon">🔍</span>
            <span className="nav-label">Search</span>
          </div>

          <Link to={`/profile/${currentUserId}`} className="nav-item" onClick={() => setShowSearchPanel(false)}>
            <span className="nav-icon">👤</span>
            <span className="nav-label">Profile</span>
          </Link>
          
          <div className="nav-item logout-btn" onClick={logout}>
            <span className="nav-icon">🚪</span>
            <span className="nav-label">Logout</span>
          </div>
        </nav>
      </aside>

      {showSearchPanel && (
        <div className="search-overlay-panel">
          <div className="search-panel-header">
            <h3>Search Users</h3>
            <button className="close-search-btn" onClick={() => setShowSearchPanel(false)}>×</button>
          </div>
          
          <div className="search-input-box">
            <input
              type="text"
              placeholder="Search by username..."
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.trim() === '') {
                  setSearchResults([]);
                }
              }}
              autoFocus
            />
          </div>

          <div className="search-results-list">
            {isSearching && <p className="search-info-text">Searching...</p>}
            {!isSearching && searchQuery && searchResults.length === 0 && (
              <p className="search-info-text">No users found</p>
            )}
            
            {searchResults.map((result) => (
              <div key={result._id} className="search-result-item">
                <Link to={`/profile/${result._id}`} onClick={() => setShowSearchPanel(false)} className="search-user-meta">
                  <div className="user-avatar-sm">
                    {result.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-meta-info">
                    <strong>{result.username}</strong>
                    <span>{result.bio || 'No bio'}</span>
                  </div>
                </Link>
                <button 
                  onClick={() => handleFollow(result._id)}
                  className={`btn-follow-toggle-sm ${result.followers.includes(currentUserId) ? 'following' : ''}`}
                >
                  {result.followers.includes(currentUserId) ? 'Following' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <main className="insta-main-feed">
        <div className="feed-posts-column">
          <div className="feed-create-post">
            <form onSubmit={handleCreatePost}>
              <h3>Create New Post</h3>
              <textarea
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Add Photo URL (optional)"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
              <button type="submit">Share Post</button>
            </form>
          </div>

          <div className="feed-posts-list">
            {posts.length === 0 ? (
              <div className="empty-feed">
                <h3>No posts yet</h3>
                <p>Follow users or post your thoughts to start your feed!</p>
              </div>
            ) : (
              posts.map((post) => (
                <PostCard key={post._id} post={post} onDelete={handlePostDelete} />
              ))
            )}
          </div>
        </div>

        <aside className="feed-right-sidebar">
          <div className="user-profile-badge">
            <div className="user-avatar-md">
              {user?.username ? user.username.charAt(0).toUpperCase() : '?'}
            </div>
            <div className="badge-meta">
              <Link to={`/profile/${currentUserId}`}><strong>{user?.username}</strong></Link>
              <span>{user?.email}</span>
            </div>
          </div>
          
          <div className="suggestions-box">
            <div className="suggestions-header">
              <span>Suggested for you</span>
            </div>
            <div className="suggestions-items-list">
              {suggestions.length === 0 && <p className="no-suggest">No suggestions</p>}
              {suggestions.map((suggestion) => (
                <div key={suggestion._id} className="suggest-item">
                  <Link to={`/profile/${suggestion._id}`} className="suggest-user-link">
                    <div className="user-avatar-sm">
                      {suggestion.username.charAt(0).toUpperCase()}
                    </div>
                    <strong>{suggestion.username}</strong>
                  </Link>
                  <button onClick={() => handleFollow(suggestion._id)}>
                    {suggestion.followers.includes(currentUserId) ? 'Following' : 'Follow'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default Feed;
