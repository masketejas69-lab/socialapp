import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/useAuth';

function PostCard({ post, onDelete }) {
  const { user } = useAuth();

  const [liked, setLiked] = useState(post.likes.includes(user.id || user._id));
  const [likesCount, setLikesCount] = useState(post.likes.length);
  const [comments, setComments] = useState([]);
  const [commentsCount, setCommentsCount] = useState(post.comments ? post.comments.length : 0);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const currentUserId = user.id || user._id;
  const isOwnPost = post.user?._id === currentUserId || post.user === currentUserId;

  async function handleLike() {
    try {
      const res = await api.post(`/posts/like/${post._id}`);
      setLiked(res.data.liked);
      setLikesCount(res.data.likesCount);
    } catch (err) {
      console.log('Error liking post:', err);
    }
  }

  async function loadComments() {
    try {
      const res = await api.get(`/comments/${post._id}`);
      setComments(res.data);
      setShowComments(true);
    } catch (err) {
      console.log('Error loading comments:', err);
    }
  }

  function toggleComments() {
    if (showComments) {
      setShowComments(false);
    } else {
      loadComments();
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await api.post(`/comments/${post._id}`, { text: commentText });
      setComments([res.data, ...comments]);
      setCommentText('');
      setCommentsCount(prev => prev + 1);
    } catch (err) {
      console.log('Error adding comment:', err);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm('Delete comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
      setCommentsCount(prev => prev - 1);
    } catch (err) {
      console.log('Error deleting comment:', err);
    }
  }

  async function handleDeletePost() {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      if (onDelete) {
        onDelete(post._id);
      }
    } catch (err) {
      console.log('Error deleting post:', err);
    }
  }

  function getAvatarInitial(username) {
    return username ? username.charAt(0).toUpperCase() : '?';
  }

  return (
    <div className="insta-post">
      <div className="insta-post-header">
        <Link to={`/profile/${post.user?._id || post.user}`} className="header-user-info">
          <div className="insta-avatar">
            {getAvatarInitial(post.user?.username)}
          </div>
          <span className="header-username">{post.user?.username || 'User'}</span>
        </Link>
        
        {isOwnPost && (
          <button className="btn-delete-post-dot" onClick={handleDeletePost} title="Delete Post">
            •••
          </button>
        )}
      </div>

      {post.image ? (
        <div className="insta-post-image-container">
          <img src={post.image} alt="post content" className="insta-post-image" />
        </div>
      ) : null}

      <div className="insta-post-actions-bar">
        <button onClick={handleLike} className={`action-btn-icon ${liked ? 'liked' : ''}`}>
          {liked ? '❤️' : '🤍'}
        </button>
        <button onClick={toggleComments} className="action-btn-icon">
          💬
        </button>
      </div>

      <div className="insta-post-likes">
        <strong>{likesCount} {likesCount === 1 ? 'like' : 'likes'}</strong>
      </div>

      <div className="insta-post-caption">
        <strong>{post.user?.username || 'User'}</strong> {post.content}
      </div>

      {commentsCount > 0 && (
        <div className="insta-comments-toggle" onClick={toggleComments}>
          {showComments ? 'Hide comments' : `View all ${commentsCount} comments`}
        </div>
      )}

      {showComments && (
        <div className="insta-comments-list">
          {comments.map((comment) => {
            const commentUser = comment.user || {};
            const isCommentOwner = commentUser._id === currentUserId || commentUser === currentUserId;
            
            return (
              <div key={comment._id} className="insta-comment-item">
                <div className="insta-comment-text">
                  <strong>{commentUser.username || 'User'}</strong> {comment.text}
                </div>
                {isCommentOwner && (
                  <button className="btn-comment-delete-small" onClick={() => handleDeleteComment(comment._id)}>
                    🗑️
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleAddComment} className="insta-comment-form">
        <input
          type="text"
          placeholder="Add a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />
        <button type="submit" disabled={!commentText.trim()}>Post</button>
      </form>
    </div>
  );
}

export default PostCard;