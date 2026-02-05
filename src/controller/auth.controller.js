const { globalError, ClientError } = require("shokhijakhon-error-handler");
const { registerValidator, profilVerifindValidator, resendOtpValidator, loginValidator, forgotPasswordValidator } = require("../utils/validator/auth.validator");
const UserModel = require("../models/User.model");
const { hash, compare } = require("bcrypt");
const otpGenerator = require("../utils/generator/otp.generator");
const emailService = require("../lib/mail.service");

module.exports = {
    async REGISTER(req, res){
        try{
            let newUser = req.body;
            await registerValidator.validateAsync(newUser);
            let findUser = await UserModel.findOne({email: newUser.email});
            if(findUser) throw new ClientError ("user already exists");
            newUser.password = await hash(newUser.password, 10 );
            let { otp, otpTime } = otpGenerator();
            await emailService(newUser.email, otp);
            await UserModel.create({
                ...newUser,
                otp, otpTime
            });
            return res.status(201).json({message: "user succesfully registered !", status:201});
        }catch(err){
            return globalError(err, res)
        }
    },
    async VERIFY(req, res){
        try{
            let profilData = req.body;
            await profilVerifindValidator.validateAsync(profilData);

            let findUser = await UserModel.findOne({email: profilData.email})
            if(!findUser) throw new ClientError("User not found", 404);

            let currentDate = Date.now();
            if(currentDate = findUser.otpTime) throw new ClientError ( "OTP expired", 404);

            if(!profilData.otp != findUser.otp) throw new ClientError("OTP invalid !", 400);

            await UserModel.findOneAndUpdate({email: profilData.email}, {is_verified : true});

            return res.json({message : "Profil succesfully verified ", status: 200});

        }catch(err){
            return globalError(err, res)
        }
    },
    async RESEND_OTP(req, res){
        try{
            let profilData = req.body;
            await resendOtpValidator.validateAsync(profilData);

            let findUser = await UserModel.findOne({email: profilData.email})
            if(!findUser || findUser.is_verified) throw new ClientError("User not found or User already verifield", 404);

            let { otp, otpTime } = otpGenerator();
            await emailService(profilData.email, otp);
            await UserModel.findOneAndUpdate({ email: profilData.email}, {otp, otpTime});
            return res.json({message: "OTP succesfully resend"})
        }catch(err){
            return globalError(err, res)
        }
    },
    async LOGIN(req, res){
        try{
        let loginData = req.body;
        await loginValidator.validateAsync(loginData);

        let findUser = await UserModel.findOne({email: loginData.email});
        if(!findUser) throw new ClientError("User not found", 404);

        if(!findUser.is_verified) throw new ClientError("Please verify your account first", 400);

        let isPasswordValid = await compare(loginData.password, findUser.password);
        if(!isPasswordValid) throw new ClientError("Invalid password", 401);

        const token = jwt.sign({id: findUser._id, email: findUser.email}, process.env.JWT_SECRET || "your-secret-key", { expiresIn: process.env.JWT_EXPIRE || "1d" });

        return res.json({message: "Login successful", status: 200, token, user: {
                    id: findUser._id,
                    name: findUser.name,
                    email: findUser.email,
                    is_verified: findUser.is_verified
                }
            });

        }catch(err){
            return globalError(err, res)
        }
    },
        async FORGOT_PASSWORD(req, res){
        try{
        let forgotData = req.body;
        await forgotPasswordValidator.validateAsync(forgotData);

        let findUser = await UserModel.findOne({email: forgotData.email});
        if(!findUser) throw new ClientError("User not found", 404);

        let { otp, otpTime } = otpGenerator();
        await emailService(forgotData.email, otp);

        await UserModel.findOneAndUpdate({ email: forgotData.email },{ resetOtp: otp, resetOtpTime: otpTime});

        return res.json({
            message: "Password reset OTP sent to your email",
            status: 200
        });

        }catch(err){
        return globalError(err, res)
    }}
}