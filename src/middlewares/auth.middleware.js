import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

async function protectRoute(req, res, next) {
  try {
    const token = req.cookies.UID;

    if(!token) {
      return res.status(401).json({
        message : "Unauthorized"
      });
    }

    const verify = jwt.verify(token, process.env.JWT_KEY);
    const user = await User.findById(verify.id).select('-password');

    if(!user) {
      return res.status(401).json({
        message : "User not found"
      });
    }

    req.user = user;
    next();
  }
  catch(error) {
    console.log(error.message);
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: "Invalid or expired token"
      });
    }
    res.status(500).json({
      message : "Internal Server Error"
    });
  }
}

export default protectRoute;
