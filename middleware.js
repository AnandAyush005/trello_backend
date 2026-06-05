import jwt from "jsonwebtoken";

const jwt_password = "SUPER_SECRET_PASSWORD";

function AuthMiddleware(req,res,next){

    const token = req.headers.token;

    if(!token){
        return res.status(403).send({
            message : "You are not logged in"
        })
    }

    const decoded = jwt.verify(token, jwt_password);

    if(decoded){
        req.userId = decoded.userId;
        next();
    }

}

export default AuthMiddleware;