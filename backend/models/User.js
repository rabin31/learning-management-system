const mongoose = require('mongoose')
const Schema = mongoose.Schema;

const userModel = new Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['student', 'instructor', 'admin'],
        default: 'student'
    },
    profilePicture: {
        type: String,
        default: ''
    }
})

const User = mongoose.model("User", userModel)

module.exports = User