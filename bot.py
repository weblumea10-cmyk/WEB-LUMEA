
import os
import telebot
import google.generativeai as genai
import zipfile
import io
import uuid
import json

# --- SOZLAMALAR ---
BOT_TOKEN = '8566640552:AAE1gLSsNWjo_wM9N6L6ORgyiKx6r09gFas'
GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY' # Bu yerga API kalitingizni qo'ying
WEBAPP_URL = 'https://sizning-saytingiz.uz' # Saytingiz manzili

# Gemini sozlash
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel('gemini-2.0-flash')

bot = telebot.TeleBot(BOT_TOKEN)

# Foydalanuvchi ma'lumotlarini saqlash (Oddiy JSON bazasi)
DB_FILE = 'bot_db.json'
if not os.path.exists(DB_FILE):
    with open(DB_FILE, 'w') as f:
        json.dump({"users": {}, "projects": {}}, f)

def load_db():
    with open(DB_FILE, 'r') as f:
        return json.load(f)

def save_db(data):
    with open(DB_FILE, 'w') as f:
        json.dump(data, f)

SYSTEM_INSTRUCTION = """
Siz Edis Chat Bot, professional dasturchisiz.
Foydalanuvchi yuborgan kodni (HTML/ZIP) tahlil qilib, uni zamonaviy React + Tailwind CSS ilovasiga aylantiring.
Dizayn premium va dark-themed bo'lsin. Lucide-react ikonkalardan foydalaning.
Faqat kodni markdown formatida qaytaring.
"""

@bot.message_handler(commands=['start'])
def start(message):
    welcome_text = (
        "🚀 *Edis Chat Botga xush kelibsiz!*\n\n"
        "Men har qanday saytni clone qila olaman. "
        "Menga sayt nomini yozing yoki `.html` / `.zip` fayl yuboring.\n\n"
        "Mavjud buyruqlar:\n"
        "/balance - Balansni tekshirish\n"
        "/help - Yordam"
    )
    bot.reply_to(message, welcome_text, parse_mode='Markdown')

@bot.message_handler(content_types=['document'])
def handle_document(message):
    file_name = message.document.file_name
    if not (file_name.endswith('.html') or file_name.endswith('.zip')):
        bot.reply_to(message, "❌ Faqat `.html` yoki `.zip` fayllarni qabul qilaman.")
        return

    msg = bot.reply_to(message, "📂 Fayl qabul qilindi. Tahlil qilinmoqda...")
    
    try:
        file_info = bot.get_file(message.document.file_id)
        downloaded_file = bot.download_file(file_info.file_path)
        
        extracted_code = ""
        
        if file_name.endswith('.zip'):
            with zipfile.ZipFile(io.BytesIO(downloaded_file)) as z:
                # Birinchi uchragan html yoki js faylni olish
                files = z.namelist()
                target = next((f for f in files if f.endswith('.html') or f.endswith('.js')), files[0])
                with z.open(target) as f:
                    extracted_code = f.read().decode('utf-8', errors='ignore')
        else:
            extracted_code = downloaded_file.decode('utf-8', errors='ignore')

        bot.edit_message_text("🧠 Gemini AI kodni generatsiya qilmoqda...", message.chat.id, msg.message_id)
        
        # Gemini orqali generatsiya
        prompt = f"REFERENCE CODE:\n{extracted_code[:5000]}\n\nIltimos, ushbu saytni modernizatsiya qilib clone qil."
        response = model.generate_content([SYSTEM_INSTRUCTION, prompt])
        
        # Loyiha ID sini yaratish
        project_id = str(uuid.uuid4())[:8]
        
        # Ma'lumotlar bazasiga saqlash (Veb-sayt bilan sinxronlash uchun)
        db = load_db()
        db['projects'][project_id] = {
            "code": response.text,
            "name": f"Cloned: {file_name}",
            "userId": message.chat.id
        }
        save_db(db)

        preview_url = f"{WEBAPP_URL}?p={project_id}"
        
        bot.edit_message_text(
            f"✅ *Tayyor!* \n\nSaytingiz muvaffaqiyatli clone qilindi.\n\n👁 Ko'rish: {preview_url}",
            message.chat.id, msg.message_id, parse_mode='Markdown'
        )

    except Exception as e:
        bot.edit_message_text(f"❌ Xatolik yuz berdi: {str(e)}", message.chat.id, msg.message_id)

@bot.message_handler(func=lambda message: True)
def handle_text(message):
    prompt = message.text
    msg = bot.reply_to(message, "🛠 *Loyihangiz generatsiya qilinmoqda...*", parse_mode='Markdown')
    
    try:
        response = model.generate_content([SYSTEM_INSTRUCTION, prompt])
        project_id = str(uuid.uuid4())[:8]
        
        db = load_db()
        db['projects'][project_id] = {
            "code": response.text,
            "name": prompt[:20],
            "userId": message.chat.id
        }
        save_db(db)

        preview_url = f"{WEBAPP_URL}?p={project_id}"
        bot.edit_message_text(f"✅ *Tayyor!* \n\n🔗 Havola: {preview_url}", message.chat.id, msg.message_id, parse_mode='Markdown')
        
    except Exception as e:
        bot.edit_message_text(f"❌ Xatolik: {str(e)}", message.chat.id, msg.message_id)

if __name__ == '__main__':
    print("Bot ishga tushdi...")
    bot.infinity_polling()
