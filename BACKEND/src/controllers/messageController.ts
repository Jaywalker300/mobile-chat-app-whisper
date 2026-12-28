import type { NextFunction,Response } from "express";
import type { AuthRequest } from "../middleware/auth";
import { chat} from "../models/Chat";
import { Message } from "../models/Message";

export async function getMessages(req:AuthRequest, res:Response, next:NextFunction){
    try {
        const userId = req.userId
        const{ chatId } = req.params

        const Chat = await chat.findOne({
            _id:chatId,
            participants:userId
        })

        if(!chat){
            res.status(404).json({message:"chat not found"})
            return;
        }

        const messages= await Message.find({chat: chatId}).populate("sender", "name email avatar").sort({createdAt: 1})
        res.json(messages)


    } catch (error) {
        res.status(500)
        next(error)
    }
}