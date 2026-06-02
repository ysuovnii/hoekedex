import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

function genToken(user) {
  const token = jwt.sign(
    {id: user._id},
    process.env.JWT_KEY, {
    expiresIn: "7d"
  });

  return token;
}

export { genToken };
