import mongoose, { Schema, model, models,Model , type Document} from "mongoose"
 
export interface IChat {
    participants: mongoose.Types.ObjectId[]
    lastMessage?: mongoose.Types.ObjectId | null
    lastMessageAt?: Date
    createdAt: Date
    updatedAt: Date
}

const ChatSchema = new Schema<IChat>({
    participants:[
        {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    ],
    lastMessage:{
        type: Schema.Types.ObjectId,
        ref:"Message",
        default: null,
    },
    lastMessageAt: {
        type: Date,
        default: Date.now
    }
},
{
    timestamps :true
}
)

export const chat = (mongoose.models.Chat as Model<IChat>) || model<IChat>("Chat", ChatSchema)