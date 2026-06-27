const User = require('../models/User');

exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(user);

  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { bio, profilePic } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { bio, profilePic },
      { new: true }
    ).select('-password');

    res.status(200).json(updatedUser);

  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};

exports.followUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.userId;

    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isFollowing = targetUser.followers.includes(currentUserId);

    if (isFollowing) {
      targetUser.followers = targetUser.followers.filter(
        id => id.toString() !== currentUserId
      );
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== targetUserId
      );

      await targetUser.save();
      await currentUser.save();

      return res.status(200).json({ message: 'Unfollowed successfully' });

    } else {
      targetUser.followers.push(currentUserId);
      currentUser.following.push(targetUserId);

      await targetUser.save();
      await currentUser.save();

      return res.status(200).json({ message: 'Followed successfully' });
    }

  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.userId;
    const users = await User.find({ _id: { $ne: currentUserId } })
      .select('username profilePic bio followers')
      .limit(6);
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};

exports.searchUsers = async (req, res) => {
  try {
    const query = req.query.q || '';
    const currentUserId = req.userId;
    const users = await User.find({
      username: { $regex: query, $options: 'i' },
      _id: { $ne: currentUserId }
    })
      .select('username profilePic bio followers')
      .limit(20);
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};