
import { createAsyncThunk } from "@reduxjs/toolkit";
import { getAllChat } from "../../../../../api/service/chat-service";

export const getAllUsersChats = createAsyncThunk(
    "allUsersChat/getAllUsersChats",
    async (_, { rejectWithValue }) => {

        try {
            const response = await getAllChat();


            return response.data;
        } catch (err) {

            return rejectWithValue(
                err.response?.data || err.message
            );
        }
    }
);
