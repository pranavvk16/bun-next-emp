import mongoose from 'mongoose'

export const connectDatabase = async (uri: string) => {
    try {
        await mongoose.connect(uri)
        console.log('✅ Connected to MongoDB')
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error)
        process.exit(1)
    }
}

export const disconnectDatabase = async () => {
    await mongoose.disconnect()
    console.log('🛑 Disconnected from MongoDB')
}
