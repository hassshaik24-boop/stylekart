const express=require("express");
const router=express.Router();
const {register,login}=require("../controllers/authController");
const authorize=require("../middlewares/authorize");
const authMiddleware=require("../middlewares/authMiddleware")
router.get("/admin-test",authMiddleware,authorize("admin"),(req,res)=>{
      res.json({ message: "hello admin" });
})
router.post("/register",register);
router.post("/login",login);
router.post("/refresh", refresh);
router.post("/logout", logout);
module.exports=router;