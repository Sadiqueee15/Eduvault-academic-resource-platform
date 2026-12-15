const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies,
} = require('../utils/jwt');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, college, branch, semester } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  // Strictly assign 'student' role; ignore any client-supplied role
  const user = await User.create({
    name,
    email,
    password,
    college,
    branch,
    semester,
    role: 'student',
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken, true);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: { user },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshTokenVersion');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been disabled. Please contact an administrator.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken, rememberMe);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { user: user.toJSON() },
  });
});

const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { $inc: { refreshTokenVersion: 1 } });
  }
  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh token missing.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, 'Invalid or expired refresh token.');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenVersion');
  if (!user || !user.isActive) {
    clearAuthCookies(res);
    throw new ApiError(401, 'User account is unavailable.');
  }

  if (decoded.tokenVersion !== user.refreshTokenVersion) {
    clearAuthCookies(res);
    throw new ApiError(401, 'Session has been revoked. Please log in again.');
  }

  user.refreshTokenVersion += 1;
  await user.save();

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken, true);

  res.status(200).json({
    success: true,
    data: { user: user.toJSON() },
  });
});

module.exports = { register, login, logout, getMe, refresh };
