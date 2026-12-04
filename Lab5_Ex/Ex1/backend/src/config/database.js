import mongoose from 'mongoose'
import { createDatabaseConnection } from './databaseConnection.js'

export const connectDatabase = createDatabaseConnection(mongoose)
