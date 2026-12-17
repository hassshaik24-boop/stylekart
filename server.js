require("dotenv").config();
const app=require("./app");
require("./backend/src/config/redis");
const connectDB=require("./backend/src/config/db")
const PORT=process.env.PORT||5000;
async function start(){
  await  connectDB();
  app.listen(PORT,()=>{
    console.log(`server is running in ${PORT}`)
});
}
start();