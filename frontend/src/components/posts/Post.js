import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDate, getInitials } from '../../utils/helpers';

const Post = ({ post, onPostUpdate, showFollowButton = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [commentsLoading, setCommentsLoading] = useState(false);

  const isLiked = user && post.likes.includes(user.id);

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await api.put(`/posts/${post._id}/like`);
      const updatedPost = { ...post, likes: response.data.likes };
      onPostUpdate(prev => prev.map(p => p._id === post._id ? updatedPost : p));
    } catch (error) {
      console.error('Error liking post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (authorId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await api.put(`/users/${authorId}/follow`);
      // You might want to update the UI to reflect the follow status
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const fetchComments = async () => {
    if (comments.length > 0) return;

    setCommentsLoading(true);
    try {
      const response = await api.get(`/comments/${post._id}`);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    try {
      const response = await api.post(`/comments/${post._id}`, {
        content: newComment
      });
      setComments(prev => [response.data, ...prev]);
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const toggleComments = () => {
    if (!showComments) {
      fetchComments();
    }
    setShowComments(!showComments);
  };

  const handleAuthorClick = () => {
    navigate(`/user/${post.author._id}`);
  };

  return (
    <div className="post">
      <div className="post-header">
        {post.author.profilePicture ? (
          <img 
            src={`http://localhost:5000${post.author.profilePicture}`} 
            alt={post.author.username}
            className="post-avatar"
          />
        ) : (
          <div className="post-avatar">
            {getInitials(post.author.username)}
          </div>
        )}
        <div style={{ flex: 1 }}>
          <div className="post-author" onClick={handleAuthorClick}>
            @{post.author.username}
          </div>
          <div className="post-time">{formatDate(post.createdAt)}</div>
        </div>
        {showFollowButton && user && user.id !== post.author._id && (
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => handleFollow(post.author._id)}
          >
            Follow
          </button>
        )}
      </div>

      <div className="post-content">
        <h3 className="post-title">{post.title}</h3>
        <p className="post-text">{post.content}</p>
        
        {post.media && post.media.url && (
          <div className="post-media">
            {post.media.mediaType === 'image' && (
              <img 
                src={`http://localhost:5000/uploads/${post.media.url}`} 
                alt="Post media"
                className="post-image"
              />
            )}
            {post.media.mediaType === 'video' && (
              <video 
                controls 
                className="post-video"
              >
                <source src={`http://localhost:5000/uploads/${post.media.url}`} />
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        )}

        {post.tags && post.tags.length > 0 && (
          <div className="post-tags">
            {post.tags.map((tag, index) => (
              <span key={index} className="post-tag">#{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div className="post-actions">
        <div 
          className={`post-action ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
          style={{ cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          ❤️ {post.likes.length}
        </div>
        <div 
          className="post-action"
          onClick={toggleComments}
          style={{ cursor: 'pointer' }}
        >
          💬 {post.comments?.length || 0}
        </div>
      </div>

      {showComments && (
        <div className="comments-section">
          {user && (
            <form onSubmit={handleAddComment} style={{ marginBottom: '15px' }}>
              <input
                type="text"
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="form-control"
                style={{ fontSize: '14px' }}
              />
              <button 
                type="submit" 
                className="btn btn-primary btn-sm"
                style={{ marginTop: '5px' }}
                disabled={!newComment.trim()}
              >
                Comment
              </button>
            </form>
          )}
          
          {commentsLoading ? (
            <div className="loading">Loading comments...</div>
          ) : (
            comments.map(comment => (
              <div key={comment._id} className="comment">
                <div className="comment-header">
                  <span className="comment-author">@{comment.author.username}</span>
                  <span className="comment-time">{formatDate(comment.createdAt)}</span>
                </div>
                <div className="comment-content">{comment.content}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Post;