const express=require("express");
const router=express.Router();
const rateLimiter=require("../middlewares/rateLimiter")
const {register,refresh,logout,login}=require("../controllers/authController");
const authorize=require("../middlewares/authorize");
const authMiddleware=require("../middlewares/authMiddleware");

router.get("/admin-test",authMiddleware,authorize("admin"),(req,res)=>{
      res.json({ message: "hello admin" });
})
router.post("/register",register);
router.post("/login",rateLimiter({name:"login",limit:5,windowSeconds:60}),login);
router.post("/refresh", refresh);
router.post("/logout", logout);
console.log("register:", typeof register);
console.log("login:", typeof login);
console.log("refresh:", typeof refresh);
console.log("logout:", typeof logout);
console.log("authMiddleware:", typeof authMiddleware);
console.log("authorize:", typeof authorize);
module.exports=router;