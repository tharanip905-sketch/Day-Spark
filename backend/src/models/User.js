const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const themeSettingsSchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: ['crimson', 'burgundy', 'obsidian', 'midnight', 'deep-space'],
      default: 'crimson',
    },
    accentGlow: {
      type: Boolean,
      default: true,
    },
    compactMode: {
      type: Boolean,
      default: false,
    },
    animations: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    roleTitle: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Productivity Architect',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
      default: 'Focused on high-impact execution and clean daily workflows.',
    },
    themeSettings: {
      type: themeSettingsSchema,
      default: () => ({}),
    },
    resetToken: {
      type: String,
      select: false,
    },
    resetTokenExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    fullName: this.fullName,
    email: this.email,
    roleTitle: this.roleTitle,
    bio: this.bio,
    themeSettings: this.themeSettings,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
