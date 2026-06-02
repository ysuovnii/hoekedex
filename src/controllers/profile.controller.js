import cld from '../services/cloudinary.service.js';
import User from '../models/user.model.js';
import nodemailer from '../services/nodemailer.service.js';

const  handleUpdateProfile = async (req, res) => {
    try {
        const {profilePicture, username} = req.body;
        const userId = req.user._id;

        if(!profilePicture) {
            return res.status(400).json({message : 'Please provide profile picture'});
        }

        const uploadRes = await cld.uploader.upload(profilePicture);

        const updateUser = await User.findByIdAndUpdate(userId, {
            profilePicture : uploadRes.secure_url,
            username : username,
        }, {new : true});

        return res.status(200).json({
            message : 'Profile updated successfully',
            user : updateUser,
        });
    }
    catch(error) {
        console.error(`Error: ${error.message}`);
        res.status(500).json({message : 'Internal Server Error'});
    }
}

const handleUpdateUsername = async (req, res) => {
    try {
        const {username} = req.body;
        const userId = req.user._id;
        if(!username) {
            return res.status(400).json({message : 'Please provide username'});
        }

        const exisitingUser = await User.findOne({username : username});

        if(exisitingUser) {
            return res.status(400).json({message : 'Username already exists'});
        }

        const updateUser = await User.findByIdAndUpdate(userId, {
            username : username,
        }, {new : true});

        return res.status(200).json({
            message : 'Username updated successfully',
            user : updateUser,
        });
    }
    catch(error) {
        console.log(`Error: ${error.message}`);
        res.status(500).json({message : 'Internal Server Error'});
    }
}

const handleUpdateEmail = async (req, res) => {
    try {
        const {email} = req.body;
        const userId = req.user._id;

        if(!email) {
            return res.status(400).json({message : 'Please provide email'});
        }

        const exisitingUser = await User.findOne({email : email});

        if(exisitingUser) {
            return res.status(400).json({message : 'Email already exists'});
        }

        const otp = await nodemailer.sendOTP(email);
        const hashOtp = await bcrypt.hash(otp, 10);
        
        otpRecord = await OTP.create({
            userId : userId,
            otp : hashOtp,
            expiresAt : new Date(Date.now() + 5 * 60 * 1000),
        });

        return res.status(200).json({
            message : 'OTP sent to successfully',
        });

    }
    catch(error) {
        console.log(`Error: ${error.message}`);
        res.status(500).json({message : 'Internal Server Error'});
    }
}

const handleVerifyUpdateEmail = async (req, res) => {
    try {
        const {email, otp} = req.body;
        const userId = req.user._id;    
        if(!email || !otp) {
            return res.status(400).json({message : 'Please provide all fields'});
        }   
        
        const otpRecord = await OTP.findOne({userId : userId});

        if(!otpRecord) {
            return res.status(400).json({message : 'OTP not found'});
        }
        if(otpRecord.expiresAt < new Date()) {
            await OTP.deleteOne({_id : otpRecord._id});
            return res.status(400).json({message : 'OTP expired'});
        }
        const isValidOTP = await bcrypt.compare(otp, otpRecord.otp);

        if(!isValidOTP) {
            return res.status(400).json({message : 'Invalid OTP'});
        }   
        const updateUser = await User.findByIdAndUpdate(userId, {
            email : email,
        }, {new : true});   

        await OTP.deleteOne({_id : otpRecord._id});

        return res.status(200).json({
            message : 'Email updated successfully',
            user : updateUser,
        }); 
 
    }
    catch(error) {
        console.log(`Error: ${error.message}`);
        res.status(500).json({message : 'Internal Server Error'});
    }   
}


export {
    handleUpdateProfile,
    handleUpdateUsername,
    handleVerifyUpdateEmail,
    handleUpdateEmail,
}