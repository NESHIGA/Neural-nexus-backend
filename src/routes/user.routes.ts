import express from "express";
import {
 authenticateJWT,
 AuthRequest
} from "../middleware/auth";


const router = express.Router();



router.get(
"/me",
authenticateJWT,
(req:AuthRequest,res)=>{


 res.json({

    message:"Authenticated User",

    user:req.user

 });


});


export default router;