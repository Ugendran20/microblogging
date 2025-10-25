const Post = require('../models/Post');
const User = require('../models/User');

exports.createPost = async (req, res) => {
    try {
        const { title, content, tags } = req.body;
        const mediaFile = req.file;
        
        let mediaData = { url: '', mediaType: 'none' };
        
        if (mediaFile) {
            mediaData.url = mediaFile.filename;
            if (mediaFile.mimetype.startsWith('image/')) {
                mediaData.mediaType = 'image';
            } else if (mediaFile.mimetype.startsWith('video/')) {
                mediaData.mediaType = 'video';
            }
        }

        const post = new Post({
            title,
            content,
            author: req.user.id,
            media: mediaData,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : []
        });

        await post.save();
        await post.populate('author', 'username profilePicture');

        await User.findByIdAndUpdate(req.user.id, { $inc: { postsCount: 1 } });

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getPosts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const posts = await Post.find()
            .populate('author', 'username profilePicture')
            .populate('comments')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Post.countDocuments();

        res.json({
            posts,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalPosts: total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getFeedPosts = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const posts = await Post.find({ 
            author: { $in: user.following } 
        })
        .populate('author', 'username profilePicture')
        .populate('comments')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const total = await Post.countDocuments({ 
            author: { $in: user.following } 
        });

        res.json({
            posts,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalPosts: total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username profilePicture')
            .populate({
                path: 'comments',
                populate: {
                    path: 'author',
                    select: 'username profilePicture'
                }
            });

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        res.json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 🔹 Updated likePost function
exports.likePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const hasLiked = post.likes.includes(req.user.id);

        if (hasLiked) {
            // Remove like
            post.likes = post.likes.filter(like => like.toString() !== req.user.id);
        } else {
            // Add like
            post.likes.push(req.user.id);
        }

        await post.save();

        // Return full array of likes + current status
        res.json({
            likes: post.likes,  // full array of user IDs
            liked: !hasLiked    // whether user has liked or not
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        if (post.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Post.findByIdAndDelete(req.params.id);
        await User.findByIdAndUpdate(req.user.id, { $inc: { postsCount: -1 } });
        
        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
