import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import CreatePost from '../components/posts/CreatePost';
import PostList from '../components/posts/PostList';

const Home = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('all'); // 'all' or 'feed'

  useEffect(() => {
    fetchPosts();
  }, [view]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const endpoint = view === 'feed' && user ? '/posts/feed' : '/posts';
      const response = await api.get(endpoint);
      setPosts(response.data.posts);
    } catch (error) {
      setError('Failed to load posts');
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (newPost) => {
    setPosts(prev => [newPost, ...prev]);
  };

  const handlePostsUpdate = (updatedPosts) => {
    setPosts(updatedPosts);
  };

  if (loading) {
    return (
      <div className="posts-container">
        <div className="loading">Loading posts...</div>
      </div>
    );
  }

  return (
    <div className="posts-container">
      {error && <div className="error">{error}</div>}
      
      {user && (
        <>
          <div className="card">
            <div style={{ display: 'flex', gap: '20px', borderBottom: '1px solid #e6ecf0' }}>
              <button 
                className={`view-toggle ${view === 'all' ? 'active' : ''}`}
                onClick={() => setView('all')}
              >
                🌍 All Posts
              </button>
              <button 
                className={`view-toggle ${view === 'feed' ? 'active' : ''}`}
                onClick={() => setView('feed')}
              >
                👥 My Feed
              </button>
            </div>
          </div>

          <CreatePost onPostCreated={handlePostCreated} />
        </>
      )}
      
      {view === 'feed' && posts.length === 0 && user && (
        <div className="card">
          <div className="loading">
            <h3>Your feed is empty</h3>
            <p>Follow some users to see their posts here!</p>
            <button 
              onClick={() => setView('all')}
              className="btn btn-primary"
              style={{ marginTop: '10px' }}
            >
              View All Posts
            </button>
          </div>
        </div>
      )}
      
      <PostList posts={posts} onPostUpdate={handlePostsUpdate} showFollowButton={true} />
    </div>
  );
};

export default Home;