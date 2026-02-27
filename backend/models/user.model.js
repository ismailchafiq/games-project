const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    fullname: { 
        type: String, 
        required: true,
    },
    email: { 
        type: String, 
        required: true, 
        unique: true,
        lowercase: true,
    },
    passwordHash: { 
        type: String, 
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

// Virtuals for handling plain password and confirmation without persisting them
userSchema.virtual('password')
    .set(function(password) {
        this._password = password;
    })
    .get(function() {
        return this._password;
    });

userSchema.virtual('confirmPassword')
    .set(function(confirm) {
        this._confirmPassword = confirm;
    })
    .get(function() {
        return this._confirmPassword;
    });

module.exports = mongoose.model('User', userSchema);
