import React from 'react';
import Post from './Post';

const PostList = ({ posts, onPostUpdate, showFollowButton = false }) => {
  if (!posts || posts.length === 0) {
    return null;
  }

  return (
    <div>
      {posts.map(post => (
        <Post
          key={post._id}
          post={post}
          onPostUpdate={onPostUpdate}
          showFollowButton={showFollowButton}
        />
      ))}
    </div>
  );
};

export default PostList;