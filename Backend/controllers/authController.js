
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendOTPEmail = require("../utils/sendEmail");

// ======================================================
// GENERATE JWT
// ======================================================

const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ======================================================
// SEND TOKEN IN COOKIE
// ======================================================

const sendToken = (res, userId, role) => {
  const token = generateToken(userId, role);

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:
      process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
};

// ======================================================
// SIGNUP
// ======================================================

const signup = async (req, res) => {
  try {
    const {
      name,
      rollNo,
      email,
      password,
      avatar,
      phone,
    } = req.body;

    if (!name || !rollNo || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide name, roll number, email, phone number and password",
      });
    }

    const normalizedPhone = phone.trim();
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be 10 digits and start with 6-9",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!normalizedEmail.endsWith("@skit.ac.in")) {
      return res.status(400).json({
        success: false,
        message: "Only college email is allowed",
      });
    }

    const normalizedRollNo = rollNo.toUpperCase().trim();

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { rollNo: normalizedRollNo },
        { phone: normalizedPhone },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "User with this email or roll number or phone number already exists",
      });
    }

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    const otpExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    const user = await User.create({
      name: name.trim(),
      rollNo: normalizedRollNo,
      email: normalizedEmail,
      password,
      phone: normalizedPhone,
      avatar: avatar || "",
      role: "user",
      isVerified: false,
      otp,
      otpExpires,
    });

    await sendOTPEmail(normalizedEmail, otp);

    return res.status(201).json({
      success: true,
      message: "Account created. OTP sent to your college email.",
    });

  } catch (error) {
    console.error("Signup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during signup",
    });
  }
};

// ======================================================
// VERIFY OTP
// ======================================================

const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+otp +otpExpires");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
      });
    }

    if (
      !user.otpExpires ||
      user.otpExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired",
      });
    }

    if (user.otp !== otp.toString()) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    sendToken(res, user._id.toString(), user.role);

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
      user: {
        id: user._id,
        name: user.name,
        rollNo: user.rollNo,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.isVerified,
      },
    });

  } catch (error) {
    console.error("OTP Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during OTP verification",
    });
  }
};

// ======================================================
// LOGIN
// ======================================================

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // ADMIN LOGIN
    const adminEmail = (process.env.ADMIN_ID || "")
      .toLowerCase()
      .trim();

    const adminPassword = process.env.ADMIN_PASSWORD;

    if (normalizedEmail === adminEmail && adminEmail) {
      if (password !== adminPassword) {
        return res.status(401).json({
          success: false,
          message: "Invalid admin credentials",
        });
      }

      sendToken(res, "admin", "admin");

      return res.status(200).json({
        success: true,
        message: "Admin login successful",
        user: {
          id: "admin",
          email: process.env.ADMIN_ID,
          name: "Admin",
          role: "admin",
          isVerified: true,
        },
      });
    }

    // STUDENT LOGIN
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.role !== "user") {
      return res.status(401).json({
        success: false,
        message: "Invalid login credentials",
      });
    }

    const isPasswordCorrect =
      await user.matchPassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your college email first",
      });
    }

    sendToken(res, user._id.toString(), user.role);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        rollNo: user.rollNo,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.isVerified,
      },
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

// ======================================================
// GET CURRENT USER - FIXED
// ======================================================

const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    // ADMIN
    if (req.user.role === "admin") {
      return res.status(200).json({
        success: true,
        user: {
          id: "admin",
          email: process.env.ADMIN_ID,
          name: "Admin",
          role: "admin",
          isVerified: true,
        },
      });
    }

    // STUDENT
    // protect middleware already fetched the user.
    // No need to query MongoDB again.

    const user = req.user;

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        rollNo: user.rollNo,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.isVerified,
      },
    });

  } catch (error) {
    console.error("Get Me Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ======================================================
// LOGOUT
// ======================================================

const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:
      process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {
  signup,
  verifyOTP,
  login,
  getMe,
  logout,
};
