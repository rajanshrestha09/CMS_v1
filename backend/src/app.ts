import express from "express"
import cors from "cors"
import helmet from "helmet"
import {errorHandler} from "./middleware/errorHandler.js"
import apiRoutes from "./routes/index.js"

const app = express()


// Security Middleware
app.use(helmet())

// Enable frontend communication
app.use(cors())

// Parse Json requests
app.use(express.json())

// Health check route

app.get("/health", (req,res)=>{
    res.status(200).json({
        status: "OK",
        message: "Construction Management API is running"
    })
})

app.use("/api/v1", apiRoutes);


// Global error handling middleware
app.use(errorHandler);

export default app;

