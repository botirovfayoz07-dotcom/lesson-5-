const { Router } = require("express");
const authController = require("../controller/auth.controller");

const authRouter = Router();

authRouter.post("/register", authController.REGISTER);
authRouter.post("/verify", authController.VERIFY);
authRouter.post("/resend_otp", authController.RESEND_OTP);
authRouter.post("/login", authController.LOGIN);
authRouter.post("/forgot password", authController.FORGOT_PASSWORD);

module.exports = authRouter;