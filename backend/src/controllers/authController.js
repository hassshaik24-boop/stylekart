const { registerUser } = require("../services/authService");
const {loginUser}=require("../services/authService");
const cookieOptions={
   httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
async function login(req,res,next){
  try{
    const {email,password}=req.body;
    if(!email ||!password){
      const err = new Error("Email and password are required");
      err.statusCode = 400;
      throw err;
    } 
      const {user,accessToken,refreshToken} =await loginUser({email,password});
      res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.status(200).json({success:true,message:"Login succesful",user})
  }catch(err){
next(err);
  }
}
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    // Missing field check (har field ke aage !)
    if (!name || !email || !password) {
      const err = new Error("Name, email and password are required");
      err.statusCode = 400;
      throw err;
    }

    const user = await registerUser({ name, email, password });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register,login };