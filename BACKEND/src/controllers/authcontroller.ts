import type { Response, Request, NextFunction } from "express"
import type { AuthRequest } from "../middleware/auth"
import { User } from "../models/User"
import { clerkClient, getAuth} from "@clerk/express"

// todo: add the next function
export async function getMe(req: AuthRequest,res: Response, next: NextFunction){
    try {
        const UserId = req.userId
        const user = await User.findById(UserId)

        if (!user){
            res.status(400).json({message:"User not found"})
            return
        }

        res.status(200).json(user)
    } catch (error) {
        res.status(500).json({message:"Internal server error"})
        next(error)
    }

}

export async function authCallback(req: Request, res: Response, next: NextFunction){
 try {
      const { userId: clerkId} = getAuth(req)

      if(!clerkId){
        res.status(401).json({message: "unauthorized"})
        return
      }

      let user = await User.findOne({clerkId})

      if(!user){
        //get user info from clerk and save to database
    const clerkUser = await clerkClient.users.getUser(clerkId)

    user = await User.create({
        clerkId,
        name: clerkUser.firstName ? `${clerkUser.firstName} ${clerkUser.lastName || ""}`.trim() : clerkUser.emailAddresses[0]?.emailAddress?.split("@")[0],
        email:clerkUser.emailAddresses[0]?.emailAddress,
        avatar: clerkUser.imageUrl
    })
    }

    res.json(user)
 } catch (error) {
    res.status(500).json({message: "Internal server error"})
    next(error)
 }
}