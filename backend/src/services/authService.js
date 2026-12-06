const bcrypt = require("bcrypt");
const jwt=require("jsonwebtoken")
const User = require("../models/UserModel");

function httpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}
async function loginUser({email,password}){
  if(typeof email!="string" ||typeof password!="string"){
    throw httpError("Invalid input", 400);
  }
  const normalizedEmail=email.toLowerCase().trim();
  const user=await User.findOne({normalizedEmail}).select("+password");
  if(!user)throw httpError("Invalid credentials",401);
  const isMatch=await bcrypt.compare(password,user.password);
  if(!isMatch) throw httpError("Invalid credentials", 401);
  const accessToken=jwt.sign(
    {id:user._id,role:user.role},
     process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
  const safeUser=user.toObject();
  delete safeUser.password;
  return {user:safeUser,accessToken,refreshToken};
}
async function registerUser({ name, email, password }) {
  // 1. Type check: {"$ne": null} jaise objects ko rokta hai (Mongo injection)
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    throw httpError("Invalid input", 400);
  }

  // 2. Password length HASH SE PEHLE (hash hamesha 60 chars ka hota hai)
  if (password.length < 8) {
    throw httpError("Password must be at least 8 characters", 400);
  }

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw httpError("Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const newUser = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      // role kabhi body se nahi, default "user" schema se
    });

    const user = newUser.toObject();
    delete user.password;
    return user;
  } catch (err) {
    // Race condition: do requests ek saath, unique index duplicate pakadta hai
    if (err.code === 11000) {
      throw httpError("Email already exists", 409);
    }
    throw err;
  }
}
async function getMe(userId) {
  const user = await User.findById(userId); // password select:false hai, to nahi aayega
  if (!user) throw httpError("User not found", 404);
  return user;
}
async function refreshAccessToken(refreshToken) {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw httpError("Invalid or expired refresh token", 401);
  }

  // refresh token me role nahi hai, isliye DB se latest user
  const user = await User.findById(decoded.id);
  if (!user) throw httpError("User not found", 401);

  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
}
module.exports = { registerUser ,refreshAccessToken,loginUser,getMe};