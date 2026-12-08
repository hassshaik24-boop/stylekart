function httpError(message,statusCode){
    const err=new Error(message);
    err.statusCode=statusCode;
    return err;
}
function authorize(...roles){
    return function(req,res,next){
        //auth middle waare req,user nahi set kiya
        if(!req.user){
            return next(httpError("Not authenticated", 401));

        }
        //login but role not allowed 
        if(!roles.includes(req.user.role)){
            return next(httpError("You do not have permission", 403));
        }
        next();
    }
}
module.exports = authorize;