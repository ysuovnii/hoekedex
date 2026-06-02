import User from '../models/user.model.js';
import OTP from '../models/otp.model.js';
import bcrypt from 'bcrypt';
import sendOTP from '../services/nodemailer.service.js';
import {genToken} from '../utils/token.js'; 

async function handleSignup(req, res) {
  let newUser = null;
  let otpRecord = null;

  try {
    const {username, email, password} = req.body;
    
    if(!username || !email || !password) {
      return res.status(400).json({
        message : "All fields are required"
      });
    }

    if(password.length < 8) {
      return res.status(400).json({
        message : "Password must be at least 8 characters long"
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { username },
        { email }
      ]
    });

    if(existingUser) {
      if (existingUser.username === username) {
        return res.status(409).json({
          message : `Username already exists`
        });
      } else if (existingUser.email === email) {
        return res.status(409).json({
          message : `Email already exists`
        });
      } else {
        return res.status(409).json({
          message : `User already exists`
        });
      }
    }

    const otp = await sendOTP(email);
    const hashOTP = await bcrypt.hash(otp, 10);
    const hashPass = await bcrypt.hash(password, 10);

    newUser = await User.create({
      username,
      email,
      password : hashPass,
    });

    otpRecord = await OTP.create({
      userId : newUser._id,
      otp : hashOTP,
      expiresAt : new Date(Date.now() + 5 * 60 * 1000),
    });

    return res.status(201).json({
      message : "OTP sent successfully"
    });
  }
  catch(error) {
    if (otpRecord) {
      await OTP.deleteOne({_id: otpRecord._id});
    }
    if (newUser) {
      await User.deleteOne({_id: newUser._id});
    }
    console.error(error);
    return res.status(500).json({
      message : "Internal Server Error"
    });
  }
}

async function verifyOTP(req, res) {
  try {
    const {email, otp} = req.body;
    if(!email || !otp) {
      return res.status(400).json({
        message : "All fields are required"
      });
    }

    const user = await User.findOne({email});
    if(!user) {
      return res.status(404).json({
        message : "User not found"
      });
    }

    const otpRecord = await OTP.findOne({
      userId : user._id,
    }).sort({ createdAt: -1 });

    if(!otpRecord) {
      return res.status(400).json({
        message : "Invalid OTP",
      });
    }

    if(otpRecord.expiresAt.getTime() < Date.now()) {
      await OTP.deleteOne({_id : otpRecord._id});
      return res.status(400).json({
        message : "OTP expired"
      });
    }

    const verify = await bcrypt.compare(String(otp), otpRecord.otp);
    if(!verify) {
      return res.status(400).json({
          message : "Invalid OTP"
      });
    }

    user.isVerified = true;
    await user.save();
    await OTP.deleteOne({_id : otpRecord._id});

    return res.status(200).json({
      message : "Account Verified successfully"
    });
  }
  catch(error) {
    console.error(error);
    return res.status(500).json({
      message : "Internal Server Error"
    });
  }
}

async function handleLogin(req, res) {
  try {
    const {email, password} = req.body;

    if(!email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const user = await User.findOne({email});
    if(!user) {
      return res.status(401).json({
        message : "Invalid Credentials"
      });
    }

    const verifyPass = await bcrypt.compare(password, user.password);
    if(!verifyPass) {
      return res.status(401).json({
        message : "Invalid Credentials"
      });
    }

    if(!user.isVerified) {
      return res.status(401).json({
        message : "Please verify your email first"
      });
    }

    const token = genToken(user);

    res.cookie("UID", token, {
      maxAge : 7 * 24 * 60 * 60 * 1000,
      httpOnly : true,
      // secure: process.env.NODE_ENV === 'production',
      sameSite : "strict",
    });

    return res.status(200).json({
      message : "Login successful",
      user : {
        id : user._id,
        username : user.username,
        email : user.email,
      }
    });
  }
  catch(error) {
    console.error(error);
    return res.status(500).json({
      message : "Internal Server Error"
    });
  }
}

async function handleLogout(req, res) {
  try {
    res.clearCookie("UID", {
      httpOnly : true,
      // secure: process.env.NODE_ENV === 'production',
      sameSite : "strict",
    });

    return res.status(200).json({
      message : "Logout successful"
    });
  }
  catch(error) {
    console.error(error);
    return res.status(500).json({
      message : "Internal Server Error"
    });
  }
}

export {
  handleSignup,
  verifyOTP,
  handleLogin,
  handleLogout
}
