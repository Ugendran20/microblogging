import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PostList from '../components/posts/PostList';

const Explore = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await api.get('/posts');
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (post.tags && post.tags.some(tag => 
      tag.toLowerCase().includes(searchTerm.toLowerCase())
    )) ||
    post.author.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="posts-container">
        <div className="loading">Loading explore...</div>
      </div>
    );
  }

  return (
    <div className="posts-container">
      <div className="card">
        <h2>🔍 Explore Posts</h2>
        <div className="form-group">
          <input
            type="text"
            placeholder="Search posts by title, content, tags, or username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
          />
        </div>
        <div style={{ color: '#657786', fontSize: '14px', marginTop: '5px' }}>
          Found {filteredPosts.length} posts
        </div>
      </div>

      <PostList 
        posts={filteredPosts} 
        onPostUpdate={setPosts}
        showFollowButton={true}
      />
      
      {filteredPosts.length === 0 && searchTerm && (
        <div className="card">
          <div className="loading">No posts found matching "{searchTerm}"</div>
        </div>
      )}
    </div>
  );
};

export default Explore;