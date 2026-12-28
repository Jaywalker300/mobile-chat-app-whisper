import type { NextFunction, Response} from "express"
import type { AuthRequest } from "../middleware/auth";
import { chat } from "../models/Chat";
import {Types} from "mongoose"


export async function getChats( req:AuthRequest, res:Response, next:NextFunction){
  try {
    const userId = req.userId

    const chats = await chat.find({participants: userId}).populate("participants", "name email avatar").populate("lastMessage").sort({lastMessageAt: -1})

    const formattedChats = chats.map((chat) =>{
        const otherParticipant = chat.participants.find((p)=>p._id.toString() !== userId)

        return {
            _id: chat._id,
            participant: otherParticipant,
            lastMessage: chat.lastMessage,
            lastMessageAt: chat.lastMessageAt,
            createdAt: chat.createdAt,
        }

       
    })

     res.json(formattedChats)
  } catch (error) {
    res.status(500)
    next(error)
    
  }
}


export async function getOrCreateChat( req:AuthRequest, res:Response, next:NextFunction){
 try {
    const userId = req.userId
    const { participantId} = req.params

    if(!participantId){
        res.status(400).json({message: "participantId is required"})
        return
    }

    if(typeof participantId !== "string" || !Types.ObjectId.isValid(participantId)){
        res.status(400).json({message: "participantId is not valid"})
        return
    }

    if(userId===participantId){
        res.status(400).json({message: "You cannot create a chat with yourself"})
        return
    }

    //check if user already exists

    let chatDoc = await chat.findOne({ participants: {$all: [userId, participantId]}}).populate("participants", "name email avatar").populate("lastMessage")


    if (!chatDoc){
        
        const newChat = new chat({participants: [userId, participantId]})
        await newChat.save()
        chatDoc = await newChat.populate("participants", "name email avatar")
    }

    const otherParticipant = chatDoc.participants.find((p:any) => p._id.toString() !== userId)

    res.json({
      _id:chatDoc._id,
      participant: otherParticipant ?? null,
      lastMessage: chatDoc.lastMessage,
      lastMessageAt : chatDoc.lastMessageAt,
      createdAt: chatDoc.createdAt
    })
 } catch (error) {
    res.status(500)
    next(error)
    
 }
}