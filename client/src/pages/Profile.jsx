import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/useAuth';
import PostCard from '../components/PostCard';

function Profile() {
  const { id: profileId } = useParams();
  const { user: currentUser, login: updateAuthContext, logout } = useAuth();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [updating, setUpdating] = useState(false);

  const [selectedPost, setSelectedPost] = useState(null);

  const [prevProfileId, setPrevProfileId] = useState(profileId);
  if (profileId !== prevProfileId) {
    setPrevProfileId(profileId);
    setLoading(true);
    setIsEditing(false);
    setSelectedPost(null);
  }

  const currentUserId = currentUser?.id || currentUser?._id;
  const isOwnProfile = profileId === currentUserId;

  useEffect(() => {
    let active = true;

    api.get(`/users/${profileId}`)
      .then((res) => {
        if (!active) return;
        setProfileUser(res.data);
        setBio(res.data.bio || '');
        setProfilePic(res.data.profilePic || '');
        setIsFollowing(res.data.followers.includes(currentUserId));
        setLoading(false);
      })
      .catch((err) => {
        console.log('Error fetching profile:', err);
        if (active) setLoading(false);
      });

    api.get(`/posts/user/${profileId}`)
      .then((res) => {
        if (!active) return;
        setPosts(res.data);
      })
      .catch((err) => {
        console.log('Error fetching user posts:', err);
      });

    return () => {
      active = false;
    };
  }, [profileId, currentUserId]);

  async function handleFollowToggle() {
    try {
      await api.post(`/users/follow/${profileId}`);
      setIsFollowing((prev) => {
        const next = !prev;
        setProfileUser((user) => {
          if (!user) return user;
          const followers = next
            ? [...user.followers, currentUserId]
            : user.followers.filter((id) => id !== currentUserId);
          return { ...user, followers };
        });
        return next;
      });
    } catch (err) {
      console.log('Error following user:', err);
    }
  }

  async function handleUpdateProfile(e) {
    e.preventDefault();
    try {
      setUpdating(true);
      const res = await api.put('/users/update', { bio, profilePic });
      setProfileUser(res.data);
      updateAuthContext(res.data, localStorage.getItem('token'));
      setIsEditing(false);
    } catch (err) {
      console.log('Error updating profile:', err);
    } finally {
      setUpdating(false);
    }
  }

  function handlePostDelete(postId) {
    setPosts(posts.filter((p) => p._id !== postId));
    setSelectedPost(null);
  }

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!profileUser) return <div className="loading">User not found</div>;

  return (
    <div className="insta-layout">
      <aside className="insta-sidebar">
        <div className="sidebar-logo">
          <h2>VibeNet</h2>
        </div>
        
        <nav className="sidebar-nav">
          <Link to="/" className="nav-item">
            <span className="nav-icon">🏠</span>
            <span className="nav-label">Home</span>
          </Link>
          
          <Link to="/" className="nav-item">
            <span className="nav-icon">🔍</span>
            <span className="nav-label">Search</span>
          </Link>

          <Link to={`/profile/${currentUserId}`} className={`nav-item ${isOwnProfile ? 'active' : ''}`}>
            <span className="nav-icon">👤</span>
            <span className="nav-label">Profile</span>
          </Link>
          
          <div className="nav-item logout-btn" onClick={logout}>
            <span className="nav-icon">🚪</span>
            <span className="nav-label">Logout</span>
          </div>
        </nav>
      </aside>

      <main className="insta-profile-main">
        <div className="profile-header-section">
          <div className="profile-header-avatar">
            <div className="avatar-large">
              {profileUser.username.charAt(0).toUpperCase()}
            </div>
          </div>

          <div className="profile-header-details">
            <div className="details-top-row">
              <h2>{profileUser.username}</h2>
              <div className="details-actions">
                {isOwnProfile ? (
                  <button className="btn-edit-profile" onClick={() => setIsEditing(!isEditing)}>
                    {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                  </button>
                ) : (
                  <button 
                    className={`btn-follow-toggle ${isFollowing ? 'following' : ''}`}
                    onClick={handleFollowToggle}
                  >
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                )}
              </div>
            </div>

            <div className="details-stats-row">
              <span><strong>{posts.length}</strong> posts</span>
              <span><strong>{profileUser.followers?.length || 0}</strong> followers</span>
              <span><strong>{profileUser.following?.length || 0}</strong> following</span>
            </div>

            <div className="details-bio">
              <strong>{profileUser.username}</strong>
              <p className="bio-desc">{profileUser.bio || 'No bio yet.'}</p>
            </div>
          </div>
        </div>

        {isEditing && isOwnProfile && (
          <div className="profile-edit-box">
            <form onSubmit={handleUpdateProfile}>
              <h3>Edit Profile Info</h3>
              <div className="edit-form-group">
                <label>Bio Description</label>
                <textarea
                  placeholder="Describe yourself..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={150}
                />
              </div>
              <div className="edit-form-group">
                <label>Profile Pic URL (Optional)</label>
                <input
                  type="url"
                  placeholder="Enter image URL..."
                  value={profilePic}
                  onChange={(e) => setProfilePic(e.target.value)}
                />
              </div>
              <button type="submit" disabled={updating}>
                {updating ? 'Saving...' : 'Save Info'}
              </button>
            </form>
          </div>
        )}

        <div className="profile-grid-section">
          <h3>Vibes</h3>
          {posts.length === 0 ? (
            <p className="no-posts-label">No posts yet.</p>
          ) : (
            <div className="profile-posts-grid">
              {posts.map((post) => (
                <div key={post._id} className="grid-post-item" onClick={() => setSelectedPost(post)}>
                  {post.image ? (
                    <img src={post.image} alt="post content" />
                  ) : (
                    <div className="grid-post-text-fallback">
                      <p>{post.content}</p>
                    </div>
                  )}
                  <div className="grid-item-overlay">
                    <span className="overlay-stat">❤️ {post.likes.length}</span>
                    <span className="overlay-stat">💬 {post.comments?.length || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {selectedPost && (
        <div className="post-modal-overlay" onClick={() => setSelectedPost(null)}>
          <div className="post-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="post-modal-close-btn" onClick={() => setSelectedPost(null)}>×</button>
            <PostCard post={selectedPost} onDelete={handlePostDelete} />
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;