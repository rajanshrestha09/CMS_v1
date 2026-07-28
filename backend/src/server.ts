import express from "express"
import dotenv from "dotenv"
import helmet from "helmet"
import cors from "cors"
import { log } from "console";


dotenv.config();


const app = express();

app.use(helmet())
app.use(cors())

app.use(express.json());


app.get("/", (req,res)=>{
    res.json({
        message: "Construcation Management API Running"
    })
})


const PORT = process.env.PORT || 4000

app.listen(PORT,()=>{
    console.log(`Server started on port ${PORT}`)
});