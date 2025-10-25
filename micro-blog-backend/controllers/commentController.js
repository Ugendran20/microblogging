const Comment = require('../models/Comment');
const Post = require('../models/Post');

exports.createComment = async (req, res) => {
    try {
        const { content } = req.body;
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const comment = new Comment({
            content,
            author: req.user.id,
            post: req.params.postId
        });

        await comment.save();
        post.comments.push(comment._id);
        await post.save();

        await comment.populate('author', 'username profilePicture');

        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .populate('author', 'username profilePicture')
            .sort({ createdAt: -1 });

        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.likeComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        const hasLiked = comment.likes.includes(req.user.id);
        
        if (hasLiked) {
            // Remove like - unlike the comment
            comment.likes = comment.likes.filter(like => like.toString() !== req.user.id);
        } else {
            // Add like - like the comment
            comment.likes.push(req.user.id);
        }

        await comment.save();
        
        // Return the updated likes array
        res.json({ 
            likes: comment.likes,  // Send the full array of user IDs who liked the comment
            liked: !hasLiked       // Send the current like status
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};