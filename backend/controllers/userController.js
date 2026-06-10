const User = require("../models/User");
const bcrypt = require('bcryptjs');

const profile = async(req, res) => {
    try{
        const user = await User.findById(req.user.id).select("-password");

        if(!user){
            return res.status(404).json({message: "User not found"});
        }

        res.status(200).json({success: true, user});
    } 
    catch(error){
        console.error("Profile fetch error:", error);
        res.status(500).json({message: "Server error"});
    }
};

const updateProfile = async(req, res)=>{
    try{
        const {name, password, newPassword} = req.body;

        // Find user
        const user = await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({message: "User not found"});
        }

        const updateData = {};
        
        // Update name if provided
        if (name) {
            updateData.name = name.trim();
        }
        
        // Update profile picture if uploaded
        if (req.file) {
            updateData.profilePicture = req.file.filename;
        }

        // Handle password change
        if (password && newPassword) {
            // Verify current password
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res.status(400).json({message: "Current password is incorrect"});
            }
            
            // Hash new password
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            updateData.password = hashedPassword;
        }

        // Update user
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id, 
            updateData, 
            { new: true }
        ).select("-password");

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser,
        });
    } catch(error){
        console.error("Profile update error:", error);
        res.status(500).json({message: "Server error"});
    };
}

module.exports = {profile, updateProfile};