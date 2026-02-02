
// Using a CORS proxy to bypass browser restrictions
const CORS_PROXY = "https://corsproxy.io/?";

const getBotToken = () => localStorage.getItem('edis_tg_bot_token') || '';

const getBaseUrl = () => {
  const token = getBotToken();
  return `${CORS_PROXY}https://api.telegram.org/bot${token}`;
};

const getFileBaseUrl = () => {
  const token = getBotToken();
  return `${CORS_PROXY}https://api.telegram.org/file/bot${token}`;
};

export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from: {
      id: number;
      first_name: string;
      username?: string;
    };
    chat: {
      id: number;
    };
    text?: string;
    document?: {
      file_id: string;
      file_name: string;
      mime_type: string;
    };
    photo?: {
      file_id: string;
      width: number;
      height: number;
    }[];
  };
  callback_query?: {
    id: string;
    from: {
      id: number;
    };
    message?: {
      message_id: number;
      chat: {
        id: number;
      };
    };
    data: string;
  };
}

export const hasValidToken = () => {
  const token = getBotToken();
  return token.length > 20 && token.includes(':');
};

export const getUpdates = async (offset: number = 0): Promise<TelegramUpdate[]> => {
  if (!hasValidToken()) return [];
  try {
    const response = await fetch(`${getBaseUrl()}/getUpdates?offset=${offset + 1}&timeout=10`);
    
    if (response.status === 504) return [];
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const data = await response.json();
    return data.ok ? data.result : [];
  } catch (error) {
    console.error("Telegram getUpdates error:", error);
    return [];
  }
};

export const getFile = async (fileId: string) => {
  if (!hasValidToken()) return null;
  try {
    const response = await fetch(`${getBaseUrl()}/getFile?file_id=${fileId}`);
    if (!response.ok) throw new Error(`HTTP error fetching file info! status: ${response.status}`);
    
    const data = await response.json();
    if (data.ok && data.result.file_path) {
      const filePath = data.result.file_path;
      const fileUrl = `${getFileBaseUrl()}/${filePath}`;
      const fileResponse = await fetch(fileUrl);
      
      if (!fileResponse.ok) throw new Error(`HTTP error fetching file blob! status: ${fileResponse.status}`);
      
      return await fileResponse.blob();
    }
  } catch (error) {
    console.error("Telegram getFile error:", error);
  }
  return null;
};

export const sendMessage = async (chatId: number, text: string, replyMarkup?: any) => {
  if (!hasValidToken()) return;
  try {
    const response = await fetch(`${getBaseUrl()}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown',
        reply_markup: replyMarkup
      })
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Telegram sendMessage error:", error);
  }
};

export const sendDocument = async (chatId: number, document: Blob, filename: string, caption?: string) => {
  if (!hasValidToken()) return;
  try {
    const formData = new FormData();
    formData.append('chat_id', chatId.toString());
    formData.append('document', document, filename);
    if (caption) formData.append('caption', caption);
    formData.append('parse_mode', 'Markdown');

    const response = await fetch(`${getBaseUrl()}/sendDocument`, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Telegram sendDocument error:", error);
  }
};

export const sendPhoto = async (chatId: number, photoUrl: string, caption?: string) => {
  if (!hasValidToken()) return;
  try {
    const response = await fetch(`${getBaseUrl()}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: photoUrl,
        caption: caption,
        parse_mode: 'Markdown'
      })
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Telegram sendPhoto error:", error);
  }
};

export const sendChatAction = async (chatId: number, action: string = 'typing') => {
  if (!hasValidToken()) return;
  try {
    await fetch(`${getBaseUrl()}/sendChatAction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        action: action
      })
    });
  } catch (error) {
    console.error("Telegram sendChatAction error:", error);
  }
};

export const answerCallbackQuery = async (callbackQueryId: string) => {
  if (!hasValidToken()) return;
  try {
    await fetch(`${getBaseUrl()}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        callback_query_id: callbackQueryId
      })
    });
  } catch (error) {
    console.error("Telegram answerCallbackQuery error:", error);
  }
};
