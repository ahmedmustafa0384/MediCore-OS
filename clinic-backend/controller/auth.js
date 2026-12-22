const { user, RefreshToken } = require("../model/index");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_DAYS = 7;

const generateAccessToken = (userRecord) => {
  return jwt.sign(
    { id: userRecord.id, role: userRecord.role },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL },
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { type: "refresh", userId, nonce: Math.random().toString(36).substring(2) },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: `${REFRESH_TOKEN_TTL_DAYS}d` },
  );
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const foundUser = await user.findOne({ where: { email } });
    if (!foundUser) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcryptjs.compare(password, foundUser.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Revoke all existing refresh tokens for this user (rotation on login)
    await RefreshToken.update(
      { revoked: true },
      { where: { userId: foundUser.id, revoked: false } },
    );

    const accessToken = generateAccessToken(foundUser);
        const refreshTokenString = generateRefreshToken(foundUser.id);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_TTL_DAYS);

    await RefreshToken.create({
      userId: foundUser.id,
      token: refreshTokenString,
      expiresAt,
      revoked: false,
    });

    res.status(200).json({
      message: "Login successful",
      accessToken,
      refreshToken: refreshTokenString,
      user: { id: foundUser.id, name: foundUser.name, email: foundUser.email, role: foundUser.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token is required" });
    }

    const storedToken = await RefreshToken.findOne({
      where: { token: refreshToken, revoked: false },
      include: [{ model: user, as: "user" }],
    });

    if (!storedToken) {
      return res.status(401).json({ message: "Invalid or revoked refresh token" });
    }

    if (new Date(storedToken.expiresAt) < new Date()) {
      await storedToken.update({ revoked: true });
      return res.status(401).json({ message: "Refresh token expired" });
    }

    const userRecord = storedToken.user;
    if (!userRecord) {
      return res.status(401).json({ message: "User not found" });
    }

    // Rotation: revoke old token and issue new one
    await storedToken.update({ revoked: true });

    const newRefreshTokenString = generateRefreshToken(userRecord.id);
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + REFRESH_TOKEN_TTL_DAYS);

    await RefreshToken.create({
      userId: userRecord.id,
      token: newRefreshTokenString,
      expiresAt: newExpiresAt,
      revoked: false,
    });

    const accessToken = generateAccessToken(userRecord);

    res.status(200).json({
      message: "Token refreshed successfully",
      accessToken,
      refreshToken: newRefreshTokenString,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await RefreshToken.update(
        { revoked: true },
        { where: { token: refreshToken } },
      );
    }
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { login, refresh, logout };
