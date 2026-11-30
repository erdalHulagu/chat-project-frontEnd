
import axios from "axios";
import { BASE_API_URL } from "../base-api-url";
import authHeader from "../../helper/auth-token/auth-header";

// Özel görüşme için LiveKit token al
export const getLiveKitToken = (roomName) => {
  return axios.post(
    `${BASE_API_URL}/livekit/token`,
    null,
    {
      params: { roomName },
      headers: authHeader()
    }
  );
};

// Grup görüşmesi için LiveKit token al
export const getGroupLiveKitToken = (chatId) => {
  return axios.post(
    `${BASE_API_URL}/livekit/group-token`,
    null,
    {
      params: { chatId },
      headers: authHeader()
    }
  );
};

// Grup üyelerine görüşme daveti gönder
export const inviteGroupCall = (chatId, callType) => {
  return axios.post(
    `${BASE_API_URL}/livekit/invite`,
    null,
    {
      params: { chatId, callType },
      headers: authHeader()
    }
  );
};
