const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

const signAccessToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtAccessExpiresIn }
  );

const signRefreshToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      tokenVersion: user.refreshTokenVersion || 0,
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );

const verifyAccessToken = (token) => jwt.verify(token, env.jwtSecret);

const verifyRefreshToken = (token) => jwt.verify(token, env.jwtRefreshSecret);

const getCookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  maxAge: maxAgeMs,
  path: '/',
});

const setAuthCookies = (res, accessToken, refreshToken, rememberMe = true) => {
  const accessMaxAge = 15 * 60 * 1000; // 15 minutes
  const refreshMaxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

  res.cookie('accessToken', accessToken, getCookieOptions(accessMaxAge));
  res.cookie('refreshToken', refreshToken, getCookieOptions(refreshMaxAge));
};

const clearAuthCookies = (res) => {
  const clearOpts = {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
  };
  res.clearCookie('accessToken', clearOpts);
  res.clearCookie('refreshToken', clearOpts);
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies,
};
