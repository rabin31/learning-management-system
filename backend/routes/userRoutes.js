const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const User = require("../models/User");
const {uploadProfilePicture} = require("../middlewares/multerConfig");
const { profile, updateProfile } = require("../controllers/userController");

const router = express.Router();

router.get("/profile", authMiddleware, profile);
router.put("/profile",authMiddleware ,uploadProfilePicture, updateProfile);



module.exports = router;
