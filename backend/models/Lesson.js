const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const lessonSchema = new Schema({
    course: {
        type: Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    content: {
        type: String // text, HTML, etc.
    },
    videoUrl: {
        type: String,
        default: ''
    },
    order: {
        type: Number,
        default: 0
    },
    duration: {
        type: Number, // minutes
        default: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('Lesson', lessonSchema);
