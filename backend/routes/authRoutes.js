const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");
const { uploadProfilePicture } = require("../middlewares/multerConfig"); // Import multer middleware

// Auth routes
router.post("/register", uploadProfilePicture, register); // Add multer middleware here
router.post("/login", login);

// Add verify endpoint
router.get("/verify", authMiddleware, async (req, res) => {
  try {
    const User = require('../models/User'); // Add this line
    const user = await User.findById(req.user.id).select('-password'); // Changed from req.user.userId to req.user.id
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({ 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;