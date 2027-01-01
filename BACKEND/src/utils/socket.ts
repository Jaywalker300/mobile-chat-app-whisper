import { Socket, Server as SocketServer} from "socket.io";


import {Server as HttpServer} from "http"
import {verifyToken} from "@clerk/express"
import {Message} from "../models/Message"
import {chat} from "../models/Chat"
import {User} from "../models/User"
  

interface SocketWithUserId extends Socket {
    userId: string
}

// store online users in memory : userId -> socketId

export const onlineUsers: Map <string,string> = new Map()

export const initializeSocket =(httpserver:HttpServer)=>{
    const allowedOrigns =[
        "http://localhost:8081", // Expo Mobile
        "http://localhost:5173", // Vite Web Dev
        process.env.FRONTEND_URL as string // production
    ]

    const io = new SocketServer(httpserver, { cors:{origin:allowedOrigns}})

    // verify socket connection - if the user is authenticated, we will store the user id in the socket


    io.use(async(socket,next)=>{



        const token = socket.handshake.auth.token // this what the user will send from the client

        if(!token) return next(new Error('Authentication error'))

            try {
                const session = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY})

                const clerkId = session.sub

                const user = await User.findOne({clerkId})
                if (!user) return next(new Error("User not found"));

                (socket as SocketWithUserId).userId = user._id.toString();
                return next() 
            } catch (error) {
                return next(new Error("Authentication error"))
            }
    })


    // this connection event  name is special and should be written like this
    // it's the event that is triggered when a new client connects to the server

    io.on("connection", (socket) =>{
        const userId = (socket as SocketWithUserId).userId;

        // send list of currently online users to the newly connected client
        socket.emit("online-users", {userIds: Array.from(onlineUsers.keys())})

        // store user in the onlineUsers map
        onlineUsers.set(userId, socket.id)

        // notify others that this current user is online
        socket.broadcast.emit('user-online', {userId})

        socket.join(`user:${userId}`);

        socket.on('join-chat',(chatId: string)=>{
            socket.join(`chat:${chatId}`)
        });

        socket.on('leave-chat',(chatId: string)=>{
            socket.leave(`chat:${chatId}`)
        });


        //handle sending messages

        socket.on("send-messages", async(data:{chatId: string, text: string})=>{



        try {
            const { chatId, text} = data

            const chatDoc = await chat.findOne({
                _id: chatId,
                participants: userId,
            });

            if(!chatDoc){
                socket.emit("socket-error", { messages: "Chat not found"})
                return
            }

            const message = await Message.create({
                chat:chatId,
                sender:userId,
                text,
            })

            chatDoc.lastMessage = message._id;
            chatDoc.lastMessageAt = new Date()
            await chatDoc.save()
            
            await message.populate("sender", "name email avatar");
            
            // emit to chat room (for users inside the chat)
            io.to(`chat:${chatId}`).emit("new-message", message);

            //also emit to participants' personal rooms (for chat list view)

            for (const participantId of chatDoc.participants){
                io.to(`user:${participantId}`).emit("new-message", message)
            }

        } catch (error) {
            socket.emit("socket-error", {message: "failed to send message"})
        }
        })
    

        //TODO

        socket.on("typing", async(data)=>{})


        socket.on("disconnect", ()=>{
            
            //
            onlineUsers.delete(userId)


            // notify others
            socket.broadcast.emit("user-offline", {userId})
        })
    })

    return io
}