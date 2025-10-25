import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PostList from '../components/posts/PostList';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [userPosts, setUserPosts] = useState([]);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  const [followersList, setFollowersList] = useState([]);
  const [followingList, setFollowingList] = useState([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get('/auth/me');
        setUserData(response.data.user);
        setUserPosts(response.data.posts || []);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setUserData(user);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  const handleProfilePictureUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', file);

    setUploading(true);
    try {
      const response = await api.put('/users/profile/picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUserData(prev => ({
        ...prev,
        profilePicture: response.data.profilePicture
      }));

      updateUser({ profilePicture: response.data.profilePicture });
      alert('Profile picture updated successfully!');
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert('Failed to upload profile picture');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleRemoveProfilePicture = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) return;

    try {
      await api.delete('/users/profile/picture');
      setUserData(prev => ({ ...prev, profilePicture: '' }));
      updateUser({ profilePicture: '' });
      alert('Profile picture removed successfully!');
    } catch (error) {
      console.error('Error removing profile picture:', error);
      alert('Failed to remove profile picture');
    }
  };

  const fetchFollowers = async () => {
    setListsLoading(true);
    try {
      const response = await api.get(`/users/${user.id}/followers`);
      setFollowersList(response.data.followers);
    } catch (error) {
      console.error('Error fetching followers:', error);
    } finally {
      setListsLoading(false);
    }
  };

  const fetchFollowing = async () => {
    setListsLoading(true);
    try {
      const response = await api.get(`/users/${user.id}/following`);
      setFollowingList(response.data.following);
    } catch (error) {
      console.error('Error fetching following:', error);
    } finally {
      setListsLoading(false);
    }
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    if (tab === 'followers') fetchFollowers();
    if (tab === 'following') fetchFollowing();
  };

  const handleFollow = async (userId) => {
    try {
      await api.put(`/users/${userId}/follow`);
      if (activeTab === 'followers') fetchFollowers();
      if (activeTab === 'following') fetchFollowing();
      const response = await api.get('/auth/me');
      setUserData(response.data.user);
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const handlePostsUpdate = (updatedPosts) => {
    setUserPosts(updatedPosts);
    if (userData) setUserData({ ...userData, postCount: updatedPosts.length });
  };

  if (!user) return <div className="posts-container"><div className="loading">Please login to view your profile</div></div>;
  if (loading) return <div className="posts-container"><div className="loading">Loading profile...</div></div>;

  const displayUser = userData || user;

  const renderUserList = (users) => {
    if (listsLoading) return <div className="loading">Loading...</div>;
    if (users.length === 0) return <div className="empty-state"><p>No users found</p></div>;

    return (
      <div className="users-list">
        {users.map(userItem => (
          <div key={userItem._id} className="user-card">
            <div className="user-info">
              {userItem.profilePicture ? (
                <img src={`http://localhost:5000${userItem.profilePicture}`} alt={userItem.username} className="user-avatar-small" />
              ) : (
                <div className="user-avatar-small">{userItem.username?.charAt(0).toUpperCase()}</div>
              )}
              <div className="user-details">
                <div className="username">@{userItem.username}</div>
                {userItem.bio && <div className="user-bio-small">{userItem.bio}</div>}
              </div>
            </div>
            {userItem._id !== user.id && (
              <button className="follow-btn-small" onClick={() => handleFollow(userItem._id)}>
                {displayUser.following?.some(f => f._id === userItem._id) ? 'Unfollow' : 'Follow'}
              </button>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="posts-container">
      <div className="card" style={{ textAlign: 'center' }}>
        {/* Updated Profile Picture Section */}
        <div className="profile-picture-section">
          {displayUser.profilePicture ? (
            <img
              src={`http://localhost:5000${displayUser.profilePicture}`}
              alt={displayUser.username}
              className="profile-avatar-image"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div className="profile-avatar">{displayUser.username?.charAt(0).toUpperCase()}</div>
          )}

          <div className="profile-picture-controls">
            <label htmlFor="profile-picture-upload" className="upload-btn">
              {uploading ? 'Uploading...' : 'Change Photo'}
            </label>
            <input
              id="profile-picture-upload"
              type="file"
              accept="image/*"
              onChange={handleProfilePictureUpload}
              disabled={uploading}
              style={{ display: 'none' }}
            />

            {displayUser.profilePicture && (
              <button className="remove-btn" onClick={handleRemoveProfilePicture} disabled={uploading}>
                Remove
              </button>
            )}
          </div>
        </div>

        <h2>@{displayUser.username}</h2>
        <p style={{ color: '#657786' }}>{displayUser.email}</p>
        {displayUser.bio && <p className="user-bio">{displayUser.bio}</p>}

        <div style={{ display: 'flex', gap: '30px', justifyContent: 'center', margin: '20px 0' }}>
          <div className={`stat ${activeTab === 'posts' ? 'active' : ''}`} onClick={() => handleTabClick('posts')} style={{ cursor: 'pointer' }}>
            <strong>{displayUser.postCount || 0}</strong>
            <div>Posts</div>
          </div>
          <div className={`stat ${activeTab === 'followers' ? 'active' : ''}`} onClick={() => handleTabClick('followers')} style={{ cursor: 'pointer' }}>
            <strong>{displayUser.followerCount || displayUser.followers?.length || 0}</strong>
            <div>Followers</div>
          </div>
          <div className={`stat ${activeTab === 'following' ? 'active' : ''}`} onClick={() => handleTabClick('following')} style={{ cursor: 'pointer' }}>
            <strong>{displayUser.followingCount || displayUser.following?.length || 0}</strong>
            <div>Following</div>
          </div>
        </div>
      </div>

      <div className="profile-tabs">
        <div className="tab-content">
          {activeTab === 'posts' && (
            <>
              <h3 style={{ margin: '20px 0 10px 0', color: '#333' }}>Your Posts</h3>
              <PostList posts={userPosts} onPostUpdate={handlePostsUpdate} showFollowButton={false} />
              {userPosts.length === 0 && <div className="card"><div className="loading"><h3>No posts yet</h3><p>Share your first post to get started!</p></div></div>}
            </>
          )}

          {activeTab === 'followers' && (
            <>
              <h3 style={{ margin: '20px 0 10px 0', color: '#333' }}>Followers</h3>
              {renderUserList(followersList)}
            </>
          )}

          {activeTab === 'following' && (
            <>
              <h3 style={{ margin: '20px 0 10px 0', color: '#333' }}>Following</h3>
              {renderUserList(followingList)}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
