const User = require('../models/User');
const Post = require('../models/Post');

exports.followUser = async (req, res) => {
    try {
        const userToFollow = await User.findById(req.params.userId);
        const currentUser = await User.findById(req.user.id);

        if (!userToFollow) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (req.user.id === req.params.userId) {
            return res.status(400).json({ message: 'Cannot follow yourself' });
        }

        const isFollowing = currentUser.following.includes(req.params.userId);

        if (isFollowing) {
            // Unfollow - remove from both arrays
            await User.findByIdAndUpdate(currentUser._id, {
                $pull: { following: req.params.userId }
            });
            await User.findByIdAndUpdate(req.params.userId, {
                $pull: { followers: currentUser._id }
            });
        } else {
            // Follow - use $addToSet to prevent duplicates
            await User.findByIdAndUpdate(currentUser._id, {
                $addToSet: { following: req.params.userId }
            });
            await User.findByIdAndUpdate(req.params.userId, {
                $addToSet: { followers: currentUser._id }
            });
        }

        // Get updated user data
        const updatedCurrentUser = await User.findById(currentUser._id)
            .populate('followers', 'username profilePicture')
            .populate('following', 'username profilePicture');
        
        const updatedUserToFollow = await User.findById(req.params.userId)
            .populate('followers', 'username profilePicture')
            .populate('following', 'username profilePicture');

        res.json({
            following: !isFollowing,
            followersCount: updatedUserToFollow.followers.length,
            followingCount: updatedCurrentUser.following.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .select('-password')
            .populate('followers', 'username profilePicture')
            .populate('following', 'username profilePicture');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const posts = await Post.find({ author: req.params.userId })
            .populate('author', 'username profilePicture')
            .sort({ createdAt: -1 });

        const isFollowing = req.user ? user.followers.some(follower => 
            follower._id.toString() === req.user.id
        ) : false;

        // Calculate actual post count
        const postCount = posts.length;

        res.json({
            user: {
                ...user._doc,
                postCount
            },
            posts,
            isFollowing
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getCurrentUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password')
            .populate('followers', 'username profilePicture')
            .populate('following', 'username profilePicture');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const posts = await Post.find({ author: req.user.id })
            .populate('author', 'username profilePicture')
            .sort({ createdAt: -1 });

        // Calculate actual counts
        const postCount = posts.length;
        const followerCount = user.followers.length;
        const followingCount = user.following.length;

        res.json({
            user: {
                ...user._doc,
                postCount,
                followerCount,
                followingCount
            },
            posts
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// NEW FUNCTION: Get user's followers list
exports.getUserFollowers = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('followers', 'username profilePicture bio')
            .select('followers');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ followers: user.followers });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// NEW FUNCTION: Get user's following list
exports.getUserFollowing = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .populate('following', 'username profilePicture bio')
            .select('following');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ following: user.following });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// NEW FUNCTION: Update profile picture
exports.updateProfilePicture = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({ message: 'No image file provided' });
        }

        // Update profile picture URL
        user.profilePicture = `/uploads/${req.file.filename}`;
        await user.save();

        res.json({
            message: 'Profile picture updated successfully',
            profilePicture: user.profilePicture
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// NEW FUNCTION: Remove profile picture
exports.removeProfilePicture = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Remove profile picture
        user.profilePicture = '';
        await user.save();

        res.json({
            message: 'Profile picture removed successfully',
            profilePicture: user.profilePicture
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getUserSuggestions = async (req, res) => {
    try {
        const users = await User.find({ 
            _id: { $ne: req.user.id, $nin: req.user.following } 
        })
        .select('username profilePicture bio followers')
        .limit(10)
        .sort({ followers: -1 });

        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};