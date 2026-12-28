import type { Request, Response, NextFunction } from 'express';

import { getAuth } from '@clerk/express';
import {User} from "../models/User";
import { requireAuth } from '@clerk/express';


export type AuthRequest = Request & { userId?: string }; // Extend the Request type to include userId

export const protectedRoute =[
   requireAuth(),
   async (req: AuthRequest, res: Response, next: NextFunction) => { // Call requireAuth to ensure the user is authenticated
  
  try { 
    const { userId:clerkId } = getAuth(req);
    const user = await User.findOne({ clerkId } );
    if(!user) {
      return res.status(404).json({ message: 'User not found' });
    } 
    req.userId = user._id.toString(); // Attach the user ID to the request object
    next()
}
catch (error) {
    console.error('Error retrieving user ID:', error);
    return res.status(500).json({ message: 'Internal server error' });
    next(error)
  }

}
]

 