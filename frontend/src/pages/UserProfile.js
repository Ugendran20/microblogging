import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PostList from '../components/posts/PostList';

const UserProfile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      const response = await api.get(`/users/${userId}/profile`);
      setProfile(response.data);
      setIsFollowing(response.data.isFollowing);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    setFollowLoading(true);
    try {
      const response = await api.put(`/users/${userId}/follow`);
      setIsFollowing(response.data.following);
      setProfile(prev => ({
        ...prev,
        user: {
          ...prev.user,
          followers: response.data.following 
            ? [...prev.user.followers, currentUser.id]
            : prev.user.followers.filter(id => id !== currentUser.id)
        }
      }));
    } catch (error) {
      console.error('Error following user:', error);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="posts-container">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="posts-container">
        <div className="loading">User not found</div>
      </div>
    );
  }

  const { user, posts } = profile;
  const isOwnProfile = currentUser && currentUser.id === user._id;

  return (
    <div className="posts-container">
      <div className="card">
        <div style={{ textAlign: 'center' }}>
          <div className="profile-avatar">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <h2>@{user.username}</h2>
          <p style={{ color: '#657786' }}>{user.email}</p>
          {user.bio && <p className="user-bio">{user.bio}</p>}
          
          <div style={{ display: 'flex', gap: '30px', justifyContent: 'center', margin: '20px 0' }}>
            <div>
              <strong>{posts.length}</strong>
              <div>Posts</div>
            </div>
            <div>
              <strong>{user.followers?.length || 0}</strong>
              <div>Followers</div>
            </div>
            <div>
              <strong>{user.following?.length || 0}</strong>
              <div>Following</div>
            </div>
          </div>

          {!isOwnProfile && currentUser && (
            <button 
              onClick={handleFollow}
              className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
              disabled={followLoading}
            >
              {followLoading ? '...' : isFollowing ? 'Following' : 'Follow'}
            </button>
          )}

          {isOwnProfile && (
            <button 
              onClick={() => navigate('/profile')}
              className="btn btn-secondary"
            >
              Edit My Profile
            </button>
          )}
        </div>
      </div>

      <h3 style={{ margin: '20px 0 10px 0', color: '#333' }}>
        Posts by @{user.username}
      </h3>
      
      <PostList 
        posts={posts} 
        onPostUpdate={(updatedPosts) => setProfile(prev => ({ ...prev, posts: updatedPosts }))}
        showFollowButton={false}
      />
      
      {posts.length === 0 && (
        <div className="card">
          <div className="loading">
            {isOwnProfile ? (
              <>
                <h3>No posts yet</h3>
                <p>Share your first post to get started!</p>
              </>
            ) : (
              <p>This user hasn't posted anything yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;