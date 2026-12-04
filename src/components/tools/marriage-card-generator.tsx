"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ToolUIProps } from "@/components/tool-registry";

type CardOrientation = "portrait" | "landscape";
type ExportImageFormat = "png" | "jpeg" | "webp";
type QualityScale = 1 | 2 | 3;
type CardFrameStyle =
  | "royal-arch"
  | "double-gold"
  | "floral-corner"
  | "minimal-frame"
  | "mandala-top"
  | "split-luxury"
  | "nepali-dhaka";
type MotifKind = "rings" | "om" | "ganesh" | "kalash" | "crescent" | "cross" | "floral" | "none";

interface WeddingTemplate {
  id: string;
  name: string;
  category: string;
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  isDark?: boolean;
  frame: CardFrameStyle;
  defaultMotif: MotifKind;
}

interface WeddingLangPack {
  code: string;
  name: string;
  nativeName: string;
  header: string;
  togetherWith: string;
  andWord: string;
  cordiallyInvite: string;
  dateLabel: string;
  timeLabel: string;
  venueLabel: string;
  rsvpLabel: string;
  blessing: string;
  defaultBride: string;
  defaultGroom: string;
}

const LANGUAGES: WeddingLangPack[] = [
  { code: "en", name: "English", nativeName: "English", header: "WEDDING INVITATION", togetherWith: "TOGETHER WITH THEIR FAMILIES", andWord: "&", cordiallyInvite: "Cordially invite you to celebrate the marriage of", dateLabel: "DATE", timeLabel: "TIME", venueLabel: "VENUE", rsvpLabel: "RSVP", blessing: "Your presence is the greatest gift", defaultBride: "Aarohi", defaultGroom: "Rohan" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", header: "शुभ विवाह निमंत्रण", togetherWith: "सपरिवार सादर आमंत्रित करते हैं", andWord: "संग", cordiallyInvite: "के पावन परिणय उत्सव में पधारने का स्नेहभरा निमंत्रण", dateLabel: "दिनांक", timeLabel: "समय", venueLabel: "स्थान", rsvpLabel: "संपर्क", blessing: "आपकी उपस्थिति ही हमारा सौभाग्य है", defaultBride: "आरोही", defaultGroom: "रोहन" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली", header: "॥ श्री गणेशाय नमः ॥ शुभ विवाह निमन्त्रणा", togetherWith: "सपरिवार हार्दिक निमन्त्रणा", andWord: "र", cordiallyInvite: "को शुभ विवाह तथा प्रीतिभोज समारोहमा यहाँको गरिमामय उपस्थितिको लागि सादर अनुरोध छ", dateLabel: "विवाह मिति", timeLabel: "स्वयंवर / भोज समय", venueLabel: "विवाह तथा भोज स्थान", rsvpLabel: "प्रार्थी / सम्पर्क", blessing: "यहाँहरूको शुभाशीर्वाद नै हाम्रो लागि अमूल्य उपहार हुनेछ", defaultBride: "आयु. सृष्टि", defaultGroom: "चि. आयुष" },
  { code: "es", name: "Spanish", nativeName: "Español", header: "INVITACIÓN DE BODA", togetherWith: "JUNTO CON SUS FAMILIAS", andWord: "y", cordiallyInvite: "Tienen el honor de invitarle a celebrar el matrimonio de", dateLabel: "FECHA", timeLabel: "HORA", venueLabel: "LUGAR", rsvpLabel: "CONFIRMAR", blessing: "Su presencia es nuestro mejor regalo", defaultBride: "Sofía", defaultGroom: "Mateo" },
  { code: "fr", name: "French", nativeName: "Français", header: "FAIRE-PART DE MARIAGE", togetherWith: "AVEC LEURS FAMILLES", andWord: "&", cordiallyInvite: "Ont la joie de vous convier au mariage de", dateLabel: "DATE", timeLabel: "HEURE", venueLabel: "LIEU", rsvpLabel: "RÉPONSE", blessing: "Votre présence est notre plus beau cadeau", defaultBride: "Camille", defaultGroom: "Lucas" },
  { code: "de", name: "German", nativeName: "Deutsch", header: "HOCHZEITSEINLADUNG", togetherWith: "GEMEINSAM MIT IHREN FAMILIEN", andWord: "&", cordiallyInvite: "Laden herzlich ein zur Feier der Vermählung von", dateLabel: "DATUM", timeLabel: "UHRZEIT", venueLabel: "ORT", rsvpLabel: "ANTWORT", blessing: "Eure Anwesenheit ist unser schönstes Geschenk", defaultBride: "Hannah", defaultGroom: "Lukas" },
  { code: "it", name: "Italian", nativeName: "Italiano", header: "PARTECIPAZIONE DI NOZZE", togetherWith: "INSIEME ALLE LORO FAMIGLIE", andWord: "e", cordiallyInvite: "Sono lieti di invitarvi al matrimonio di", dateLabel: "DATA", timeLabel: "ORA", venueLabel: "LUOGO", rsvpLabel: "RSVP", blessing: "La vostra presenza è il regalo più bello", defaultBride: "Giulia", defaultGroom: "Lorenzo" },
  { code: "pt", name: "Portuguese", nativeName: "Português", header: "CONVITE DE CASAMENTO", togetherWith: "JUNTAMENTE COM SUAS FAMÍLIAS", andWord: "e", cordiallyInvite: "Convidam para a celebração do casamento de", dateLabel: "DATA", timeLabel: "HORA", venueLabel: "LOCAL", rsvpLabel: "CONFIRMAÇÃO", blessing: "Sua presença é o nosso maior presente", defaultBride: "Beatriz", defaultGroom: "Gabriel" },
  { code: "ar", name: "Arabic", nativeName: "العربية", header: "دعوة زفاف", togetherWith: "بمشاركة العائلتين الكريمتين", andWord: "و", cordiallyInvite: "نتشرف بدعوتكم لحضور حفل زفاف", dateLabel: "التاريخ", timeLabel: "الوقت", venueLabel: "المكان", rsvpLabel: "للتواصل", blessing: "حضوركم يزيد فرحتنا", defaultBride: "ليلى", defaultGroom: "عمر" },
  { code: "ur", name: "Urdu", nativeName: "اردو", header: "دعوتِ ولیمہ و نکاح", togetherWith: "اہلِ خانہ کی جانب سے پرخلوص دعوت", andWord: "اور", cordiallyInvite: "کی تقریبِ نکاح میں شرکت کی پُرخلوص دعوت", dateLabel: "تاریخ", timeLabel: "وقت", venueLabel: "مقام", rsvpLabel: "رابطہ", blessing: "آپ کی شرکت ہمارے لیے باعثِ مسرت ہوگی", defaultBride: "عائشہ", defaultGroom: "حمزہ" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", header: "শুভ বিবাহ আমন্ত্রণ", togetherWith: "সপরিবারে সাদর আমন্ত্রণ", andWord: "ও", cordiallyInvite: "এর শুভ বিবাহ অনুষ্ঠানে আপনার উপস্থিতি একান্ত কাম্য", dateLabel: "তারিখ", timeLabel: "সময়", venueLabel: "স্থান", rsvpLabel: "যোগাযোগ", blessing: "আপনার আশীর্বাদই আমাদের পরম প্রাপ্তি", defaultBride: "অনন্যা", defaultGroom: "অর্ণব" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", header: "शुभमंगल निमंत्रण", togetherWith: "सस्नेह निमंत्रण", andWord: "आणि", cordiallyInvite: "यांच्या शुभविवाह सोहळ्यास आपली स्नेहपूर्ण उपस्थिती प्रार्थनीय आहे", dateLabel: "दिनांक", timeLabel: "वेळ", venueLabel: "स्थळ", rsvpLabel: "संपर्क", blessing: "आपले शुभाशीर्वाद हीच आमची अमूल्य भेट", defaultBride: "सई", defaultGroom: "ओंकार" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", header: "શુભ લગ્ન કંકોત્રી", togetherWith: "સહપરિવાર ભાવભર્યું આમંત્રણ", andWord: "અને", cordiallyInvite: "ના શુભ લગ્ન પ્રસંગે પધારવા ભાવભર્યું આમંત્રણ", dateLabel: "તારીખ", timeLabel: "સમય", venueLabel: "સ્થળ", rsvpLabel: "સંપર્ક", blessing: "આપના આશીર્વાદ એ જ અમારી અમૂલ્ય ભેટ", defaultBride: "કાવ્યા", defaultGroom: "આરવ" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", header: "ਸ਼ੁਭ ਵਿਆਹ ਸੱਦਾ", togetherWith: "ਪਰਿਵਾਰ ਸਮੇਤ ਨਿੱਘਾ ਸੱਦਾ", andWord: "ਅਤੇ", cordiallyInvite: "ਦੇ ਆਨੰਦ ਕਾਰਜ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਲਈ ਨਿੱਘਾ ਸੱਦਾ", dateLabel: "ਤਾਰੀਖ਼", timeLabel: "ਸਮਾਂ", venueLabel: "ਸਥਾਨ", rsvpLabel: "ਸੰਪਰਕ", blessing: "ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ਸਾਡੇ ਲਈ ਖ਼ੁਸ਼ੀ ਦਾ ਕਾਰਨ ਹੈ", defaultBride: "ਸਿਮਰਨ", defaultGroom: "ਅਰਜੁਨ" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", header: "திருமண அழைப்பிதழ்", togetherWith: "குடும்பத்தினர் அன்புடன் அழைக்கிறார்கள்", andWord: "மற்றும்", cordiallyInvite: "இவர்களின் சுப முகூர்த்த திருமண விழாவிற்கு அன்புடன் அழைக்கிறோம்", dateLabel: "தேதி", timeLabel: "நேரம்", venueLabel: "இடம்", rsvpLabel: "தொடர்புக்கு", blessing: "தங்கள் நல்வரவு எங்கள் மகிழ்ச்சி", defaultBride: "திவ்யா", defaultGroom: "கார்த்திக்" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", header: "శుభ వివాహ ఆహ్వానం", togetherWith: "కుటుంబ సభ్యుల సాదర ఆహ్వానం", andWord: "మరియు", cordiallyInvite: "వివాహ మహోత్సవానికి మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాము", dateLabel: "తేదీ", timeLabel: "సమయం", venueLabel: "వేదిక", rsvpLabel: "సంప్రదించండి", blessing: "మీ ఆశీస్సులే మాకు శుభం", defaultBride: "అనూష", defaultGroom: "విక్రమ్" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", header: "ಶುಭ ವಿವಾಹ ಆಮಂತ್ರಣ", togetherWith: "ಕುಟುಂಬದವರ ಪ್ರೀತಿಯ ಆಹ್ವಾನ", andWord: "ಮತ್ತು", cordiallyInvite: "ಅವರ ಶುಭ ವಿವಾಹ ಮಹೋತ್ಸವಕ್ಕೆ ತಮ್ಮೆಲ್ಲರಿಗೂ ಆದರದ ಸ್ವಾಗತ", dateLabel: "ದಿನಾಂಕ", timeLabel: "ಸಮಯ", venueLabel: "ಸ್ಥಳ", rsvpLabel: "ಸಂಪರ್ಕ", blessing: "ತಮ್ಮ ಆಗಮನವೇ ನಮಗೆ ಆನಂದ", defaultBride: "ಅನನ್ಯಾ", defaultGroom: "ಪ್ರಣವ್" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", header: "വിവാഹ ക്ഷണക്കത്ത്", togetherWith: "കുടുംബാംഗങ്ങൾ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു", andWord: "യും", cordiallyInvite: "ഇവരുടെ വിവാഹ മംഗളകർമ്മത്തിലേക്ക് ഏവരെയും ക്ഷണിക്കുന്നു", dateLabel: "തീയതി", timeLabel: "സമയം", venueLabel: "സ്ഥലം", rsvpLabel: "ബന്ധപ്പെടുക", blessing: "നിങ്ങളുടെ സാന്നിധ്യം ഞങ്ങൾക്ക് അനുഗ്രഹമാണ്", defaultBride: "മീര", defaultGroom: "അരുൺ" },
  { code: "ja", name: "Japanese", nativeName: "日本語", header: "結婚披露宴のご案内", togetherWith: "謹んでご案内申し上げます", andWord: "＆", cordiallyInvite: "このたび私たちは結婚式を挙げることとなりました", dateLabel: "日時", timeLabel: "開宴", venueLabel: "会場", rsvpLabel: "ご連絡先", blessing: "皆様にお会いできますことを楽しみにしております", defaultBride: "さくら", defaultGroom: "蓮" },
  { code: "ko", name: "Korean", nativeName: "한국어", header: "결혼식에 초대합니다", togetherWith: "소중한 분들을 모시고자 합니다", andWord: "그리고", cordiallyInvite: "두 사람이 사랑으로 하나 되는 날 함께해 주세요", dateLabel: "날짜", timeLabel: "시간", venueLabel: "장소", rsvpLabel: "연락처", blessing: "축복해 주시는 모든 분들께 감사드립니다", defaultBride: "서연", defaultGroom: "민준" },
  { code: "zh-CN", name: "Chinese (Simplified)", nativeName: "简体中文", header: "婚礼请柬", togetherWith: "谨订于良辰吉日", andWord: "与", cordiallyInvite: "敬邀您莅临见证我们的幸福时刻", dateLabel: "日期", timeLabel: "时间", venueLabel: "地点", rsvpLabel: "联系", blessing: "诚挚期待您的光临", defaultBride: "雨桐", defaultGroom: "浩然" },
  { code: "zh-TW", name: "Chinese (Traditional)", nativeName: "繁體中文", header: "婚禮喜帖", togetherWith: "謹訂於良辰吉日", andWord: "與", cordiallyInvite: "誠摯邀請您蒞臨見證我們的幸福時刻", dateLabel: "日期", timeLabel: "時間", venueLabel: "地點", rsvpLabel: "聯絡", blessing: "敬備喜筵 恭候光臨", defaultBride: "詩涵", defaultGroom: "宇軒" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", header: "UNDANGAN PERNIKAHAN", togetherWith: "BERSAMA KELUARGA BESAR", andWord: "&", cordiallyInvite: "Mengundang Anda untuk menghadiri acara pernikahan", dateLabel: "TANGGAL", timeLabel: "WAKTU", venueLabel: "TEMPAT", rsvpLabel: "KONFIRMASI", blessing: "Kehadiran Anda adalah kebahagiaan bagi kami", defaultBride: "Nadia", defaultGroom: "Rizky" },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu", header: "UNDANGAN WALIMATULURUS", togetherWith: "DENGAN PENUH KESYUKURAN", andWord: "&", cordiallyInvite: "Menjemput anda ke majlis perkahwinan", dateLabel: "TARIKH", timeLabel: "MASA", venueLabel: "TEMPAT", rsvpLabel: "HUBUNGI", blessing: "Kehadiran anda amat kami hargai", defaultBride: "Aisyah", defaultGroom: "Adam" },
  { code: "th", name: "Thai", nativeName: "ไทย", header: "การ์ดเชิญงานมงคลสมรส", togetherWith: "ด้วยความยินดีอย่างยิ่ง", andWord: "และ", cordiallyInvite: "ขอเรียนเชิญท่านร่วมเป็นเกียรติในงานมงคลสมรสของ", dateLabel: "วันที่", timeLabel: "เวลา", venueLabel: "สถานที่", rsvpLabel: "ติดต่อ", blessing: "ขอขอบพระคุณทุกท่านที่มาร่วมแสดงความยินดี", defaultBride: "ณิชา", defaultGroom: "ธนวัฒน์" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", header: "THIỆP MỜI THÀNH HÔN", togetherWith: "TRÂN TRỌNG KÍNH MỜI", andWord: "&", cordiallyInvite: "Đến dự buổi tiệc chung vui cùng gia đình chúng tôi", dateLabel: "NGÀY", timeLabel: "GIỜ", venueLabel: "ĐỊA ĐIỂM", rsvpLabel: "LIÊN HỆ", blessing: "Sự hiện diện của quý vị là niềm vinh hạnh", defaultBride: "Minh Anh", defaultGroom: "Hoàng Nam" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", header: "DÜĞÜN DAVETİYESİ", togetherWith: "AİLELERİMİZLE BİRLİKTE", andWord: "&", cordiallyInvite: "Mutluluğumuzu sizlerle paylaşmaktan onur duyarız", dateLabel: "TARİH", timeLabel: "SAAT", venueLabel: "YER", rsvpLabel: "İLETİŞİM", blessing: "Katılımınız bizi çok mutlu edecektir", defaultBride: "Zeynep", defaultGroom: "Emre" },
  { code: "ru", name: "Russian", nativeName: "Русский", header: "ПРИГЛАШЕНИЕ НА СВАДЬБУ", togetherWith: "ВМЕСТЕ С РОДНЫМИ", andWord: "и", cordiallyInvite: "Приглашаем вас разделить с нами радость этого дня", dateLabel: "ДАТА", timeLabel: "ВРЕМЯ", venueLabel: "МЕСТО", rsvpLabel: "КОНТАКТЫ", blessing: "Будем счастливы видеть вас", defaultBride: "Анна", defaultGroom: "Артём" },
  { code: "pl", name: "Polish", nativeName: "Polski", header: "ZAPROSZENIE ŚLUBNE", togetherWith: "WRAZ Z RODZICAMI", andWord: "i", cordiallyInvite: "Serdecznie zapraszają na uroczystość zaślubin", dateLabel: "DATA", timeLabel: "GODZINA", venueLabel: "MIEJSCE", rsvpLabel: "RSVP", blessing: "Wasza obecność będzie dla nas największym darem", defaultBride: "Zuzanna", defaultGroom: "Jakub" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", header: "TROUWKAART", togetherWith: "SAMEN MET HUN FAMILIES", andWord: "&", cordiallyInvite: "Nodigen u van harte uit voor het huwelijk van", dateLabel: "DATUM", timeLabel: "TIJD", venueLabel: "LOCATIE", rsvpLabel: "RSVP", blessing: "Jullie aanwezigheid is het mooiste cadeau", defaultBride: "Emma", defaultGroom: "Noah" },
  { code: "sv", name: "Swedish", nativeName: "Svenska", header: "BRÖLLOPSINBJUDAN", togetherWith: "TILLSAMMANS MED VÅRA FAMILJER", andWord: "&", cordiallyInvite: "Välkomnar er att fira vår bröllopsdag", dateLabel: "DATUM", timeLabel: "TID", venueLabel: "PLATS", rsvpLabel: "OSA", blessing: "Er närvaro är den finaste gåvan", defaultBride: "Astrid", defaultGroom: "William" },
  { code: "fa", name: "Persian", nativeName: "فارسی", header: "دعوت‌نامه عروسی", togetherWith: "با نهایت احترام و شادمانی", andWord: "و", cordiallyInvite: "شما را به جشن پیوند عاشقانه‌مان دعوت می‌کنیم", dateLabel: "تاریخ", timeLabel: "ساعت", venueLabel: "مکان", rsvpLabel: "تماس", blessing: "حضور گرم شما زینت‌بخش مجلس ماست", defaultBride: "سارا", defaultGroom: "امیر" },
];

const WEDDING_TEMPLATES: WeddingTemplate[] = [
  { id: "nepali-pure-dhaka", name: "Pure Nepali Dhaka & Sindoor", category: "Nepali Traditional", bg: "#fffaf2", surface: "#ffffff", primary: "#a6111c", accent: "#d4af37", text: "#3b070c", muted: "#78350f", frame: "nepali-dhaka", defaultMotif: "kalash" },
  { id: "nepali-lagan-patrika", name: "Nepali Lagan Patrika", category: "Nepali Traditional", bg: "#fdf6e3", surface: "#fffdf7", primary: "#991b1b", accent: "#c59b27", text: "#450a0a", muted: "#7c2d12", frame: "royal-arch", defaultMotif: "ganesh" },
  { id: "nepali-mandala-gold", name: "Nepali Maroon & Gold", category: "Nepali Traditional", bg: "#4a0810", surface: "#5c0c16", primary: "#f3d58d", accent: "#e5b869", text: "#fff7ed", muted: "#e7c3b8", isDark: true, frame: "nepali-dhaka", defaultMotif: "kalash" },
  { id: "nepali-sagarmatha-ivory", name: "Nepali Classic Ivory", category: "Nepali Traditional", bg: "#fffdf8", surface: "#ffffff", primary: "#b91c1c", accent: "#d97706", text: "#3b0d11", muted: "#78532a", frame: "double-gold", defaultMotif: "om" },
  { id: "royal-crimson-gold", name: "Royal Crimson & Gold", category: "Indian & Nepali", bg: "#fff9f5", surface: "#ffffff", primary: "#8b1e24", accent: "#c59b27", text: "#3b0d11", muted: "#7c4a4e", frame: "royal-arch", defaultMotif: "ganesh" },
  { id: "nepali-vivah", name: "Nepali Shubh Vivah", category: "Indian & Nepali", bg: "#fffaf0", surface: "#ffffff", primary: "#b91c1c", accent: "#d97706", text: "#450a0a", muted: "#78350f", frame: "mandala-top", defaultMotif: "om" },
  { id: "marigold-saffron", name: "Marigold Saffron", category: "Indian & Nepali", bg: "#fffbeb", surface: "#ffffff", primary: "#c2410c", accent: "#f59e0b", text: "#431407", muted: "#9a3412", frame: "double-gold", defaultMotif: "om" },
  { id: "banarasi-gold", name: "Banarasi Silk Gold", category: "Indian & Nepali", bg: "#fdf6e7", surface: "#fffdf7", primary: "#78350f", accent: "#b45309", text: "#291808", muted: "#78532a", frame: "royal-arch", defaultMotif: "ganesh" },
  { id: "jaipur-pink", name: "Jaipur Rose Palace", category: "Indian & Nepali", bg: "#fff5f7", surface: "#ffffff", primary: "#be185d", accent: "#d4af37", text: "#500724", muted: "#831843", frame: "royal-arch", defaultMotif: "floral" },
  { id: "south-temple", name: "South Temple Ivory", category: "Indian & Nepali", bg: "#fcfaf2", surface: "#ffffff", primary: "#14532d", accent: "#ca8a04", text: "#1a2e1a", muted: "#4d6b4d", frame: "double-gold", defaultMotif: "om" },
  { id: "emerald-nikah", name: "Emerald Nikah", category: "Nikah & Islamic", bg: "#f4fbf7", surface: "#ffffff", primary: "#064e3b", accent: "#d4af37", text: "#022c22", muted: "#3f6b5d", frame: "royal-arch", defaultMotif: "crescent" },
  { id: "midnight-nikah", name: "Midnight Gold Nikah", category: "Nikah & Islamic", bg: "#091914", surface: "#0e241d", primary: "#d4af37", accent: "#fbbf24", text: "#fef9c3", muted: "#a7c4b5", isDark: true, frame: "double-gold", defaultMotif: "crescent" },
  { id: "pearl-nikah", name: "Ivory & Gold Nikah", category: "Nikah & Islamic", bg: "#fbf9f4", surface: "#ffffff", primary: "#1e3a5f", accent: "#c59b27", text: "#101A30", muted: "#5c6b89", frame: "mandala-top", defaultMotif: "crescent" },
  { id: "anand-karaj", name: "Anand Karaj Royal", category: "Sikh & Traditional", bg: "#fffdf5", surface: "#ffffff", primary: "#1e3a8a", accent: "#d97706", text: "#0f172a", muted: "#475569", frame: "double-gold", defaultMotif: "floral" },
  { id: "classic-ivory", name: "Classic Ivory", category: "Western Classic", bg: "#fcfbf7", surface: "#ffffff", primary: "#292524", accent: "#a88b4a", text: "#1c1917", muted: "#57534e", frame: "minimal-frame", defaultMotif: "rings" },
  { id: "english-garden", name: "English Garden", category: "Floral & Botanical", bg: "#f6faf6", surface: "#ffffff", primary: "#3f6212", accent: "#84a98c", text: "#1a2e05", muted: "#4d6b3c", frame: "floral-corner", defaultMotif: "floral" },
  { id: "blush-peony", name: "Blush Peony", category: "Floral & Botanical", bg: "#fff6f8", surface: "#ffffff", primary: "#9d174d", accent: "#f472b6", text: "#4c0519", muted: "#881337", frame: "floral-corner", defaultMotif: "floral" },
  { id: "lavender-mist", name: "Lavender Mist", category: "Floral & Botanical", bg: "#faf7ff", surface: "#ffffff", primary: "#5b21b6", accent: "#a78bfa", text: "#2e1065", muted: "#6b4c9a", frame: "floral-corner", defaultMotif: "floral" },
  { id: "navy-gold-foil", name: "Navy & Gold Foil", category: "Luxury Dark", bg: "#0c1427", surface: "#101A30", primary: "#e5c158", accent: "#f5d77f", text: "#fefce8", muted: "#94a3b8", isDark: true, frame: "double-gold", defaultMotif: "rings" },
  { id: "obsidian-pearl", name: "Obsidian & Pearl", category: "Luxury Dark", bg: "#111113", surface: "#18181b", primary: "#e4e4e7", accent: "#d4af37", text: "#fafafa", muted: "#a1a1aa", isDark: true, frame: "minimal-frame", defaultMotif: "rings" },
  { id: "burgundy-velvet", name: "Burgundy Velvet", category: "Luxury Dark", bg: "#2b0910", surface: "#3b0d17", primary: "#f3d58d", accent: "#e5b869", text: "#fff1f2", muted: "#d4a5ad", isDark: true, frame: "royal-arch", defaultMotif: "floral" },
  { id: "forest-emerald-dark", name: "Deep Emerald Velvet", category: "Luxury Dark", bg: "#052018", surface: "#092e22", primary: "#e5c158", accent: "#34d399", text: "#ecfdf5", muted: "#99c2b2", isDark: true, frame: "double-gold", defaultMotif: "floral" },
  { id: "church-cathedral", name: "Cathedral White", category: "Christian", bg: "#f8fafc", surface: "#ffffff", primary: "#1e293b", accent: "#94a3b8", text: "#0f172a", muted: "#475569", frame: "double-gold", defaultMotif: "cross" },
  { id: "grace-champagne", name: "Grace Champagne", category: "Christian", bg: "#fdfaf3", surface: "#ffffff", primary: "#78350f", accent: "#d4af37", text: "#291808", muted: "#78532a", frame: "minimal-frame", defaultMotif: "cross" },
  { id: "swiss-minimal", name: "Swiss Minimalist", category: "Modern Minimal", bg: "#ffffff", surface: "#ffffff", primary: "#0f172a", accent: "#087CF5", text: "#0f172a", muted: "#64748b", frame: "minimal-frame", defaultMotif: "none" },
  { id: "editorial-serif", name: "Editorial Serif", category: "Modern Minimal", bg: "#f8f6f2", surface: "#ffffff", primary: "#18181b", accent: "#71717a", text: "#18181b", muted: "#52525b", frame: "split-luxury", defaultMotif: "rings" },
  { id: "terracotta-boho", name: "Terracotta Boho", category: "Boho & Beach", bg: "#fdf6f0", surface: "#ffffff", primary: "#9a3412", accent: "#ea580c", text: "#431407", muted: "#7c2d12", frame: "royal-arch", defaultMotif: "floral" },
  { id: "sage-olive", name: "Sage & Olive", category: "Boho & Beach", bg: "#f4f7f2", surface: "#ffffff", primary: "#365314", accent: "#65a30d", text: "#1a2e05", muted: "#4d6b3c", frame: "floral-corner", defaultMotif: "floral" },
  { id: "santorini-blue", name: "Santorini Blue", category: "Boho & Beach", bg: "#f2f8fd", surface: "#ffffff", primary: "#0369a1", accent: "#38bdf8", text: "#0c4a6e", muted: "#3b6e8c", frame: "double-gold", defaultMotif: "rings" },
  { id: "coastal-sand", name: "Coastal Sand", category: "Boho & Beach", bg: "#faf6ee", surface: "#ffffff", primary: "#0f766e", accent: "#d4a373", text: "#134e4a", muted: "#5c7a76", frame: "minimal-frame", defaultMotif: "rings" },
  { id: "sakura-blossom", name: "Sakura Blossom", category: "Cultural & Asian", bg: "#fff7f9", surface: "#ffffff", primary: "#be185d", accent: "#fbcfe8", text: "#500724", muted: "#831843", frame: "floral-corner", defaultMotif: "floral" },
  { id: "chinese-double-happiness", name: "Imperial Red & Gold", category: "Cultural & Asian", bg: "#fff5f5", surface: "#ffffff", primary: "#b91c1c", accent: "#d97706", text: "#450a0a", muted: "#7f1d1d", frame: "double-gold", defaultMotif: "floral" },
  { id: "korean-hanbok", name: "Pastel Hanbok", category: "Cultural & Asian", bg: "#f8faff", surface: "#ffffff", primary: "#4338ca", accent: "#f472b6", text: "#1e1b4b", muted: "#4f46e5", frame: "minimal-frame", defaultMotif: "floral" },
  { id: "art-deco-gold", name: "Art Deco Gatsby", category: "Luxury Dark", bg: "#0f1014", surface: "#17181f", primary: "#d4af37", accent: "#f3d58d", text: "#fef9c3", muted: "#9ca3af", isDark: true, frame: "split-luxury", defaultMotif: "rings" },
  { id: "dusty-blue", name: "Dusty Blue Velvet", category: "Western Classic", bg: "#f4f7fb", surface: "#ffffff", primary: "#1e40af", accent: "#60a5fa", text: "#1e293b", muted: "#475569", frame: "minimal-frame", defaultMotif: "rings" },
  { id: "rose-gold-glam", name: "Rose Gold Glam", category: "Western Classic", bg: "#fdf5f3", surface: "#ffffff", primary: "#9f1239", accent: "#e11d48", text: "#4c0519", muted: "#881337", frame: "double-gold", defaultMotif: "rings" },
];

function drawMotif(
  ctx: CanvasRenderingContext2D,
  motif: MotifKind,
  cx: number,
  cy: number,
  color: string,
  accent: string
) {
  if (motif === "none") return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;

  if (motif === "rings") {
    ctx.beginPath();
    ctx.arc(cx - 14, cy, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.arc(cx + 14, cy, 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (motif === "om") {
    ctx.font = "bold 42px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ॐ", cx, cy + 2);
  } else if (motif === "ganesh") {
    ctx.font = "bold 34px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ॐ श्री गणेशाय नमः", cx, cy + 2);
  } else if (motif === "kalash") {
    // Traditional Nepali Purna Kalash (pot + coconut + mango leaves)
    ctx.save();
    // Leaves
    ctx.fillStyle = "#15803d";
    for (const ang of [-0.65, -0.3, 0.3, 0.65]) {
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(ang) * 14, cy - 16, 4, 10, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    // Coconut
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 7, 0, Math.PI * 2);
    ctx.fill();
    // Pot neck & body
    ctx.fillStyle = color;
    ctx.fillRect(cx - 8, cy - 8, 16, 5);
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 14, 0, Math.PI * 2);
    ctx.fill();
    // Swastik/dot highlight
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (motif === "crescent") {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0.3 * Math.PI, 1.7 * Math.PI, false);
    ctx.arc(cx + 7, cy, 14, 1.6 * Math.PI, 0.4 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
  } else if (motif === "cross") {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx, cy + 20);
    ctx.moveTo(cx - 13, cy - 6);
    ctx.lineTo(cx + 13, cy - 6);
    ctx.stroke();
  } else if (motif === "floral") {
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(ang) * 12,
        cy + Math.sin(ang) * 12,
        8,
        4.5,
        ang,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = i % 2 === 0 ? color : accent;
      ctx.globalAlpha = 0.85;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
  }
  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  if (!text.trim()) return [];
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function renderWeddingCard(
  canvas: HTMLCanvasElement,
  opts: {
    template: WeddingTemplate;
    orientation: CardOrientation;
    scale: QualityScale;
    lang: WeddingLangPack;
    motif: MotifKind;
    headerText: string;
    hostsText: string;
    inviteLine: string;
    brideName: string;
    groomName: string;
    dateText: string;
    timeText: string;
    venueText: string;
    rsvpText: string;
    blessingText: string;
    couplePhoto: HTMLImageElement | null;
  }
) {
  const {
    template,
    orientation,
    scale,
    lang,
    motif,
    headerText,
    hostsText,
    inviteLine,
    brideName,
    groomName,
    dateText,
    timeText,
    venueText,
    rsvpText,
    blessingText,
    couplePhoto,
  } = opts;

  const baseW = orientation === "portrait" ? 750 : 1050;
  const baseH = orientation === "portrait" ? 1050 : 750;
  canvas.width = baseW * scale;
  canvas.height = baseH * scale;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = template.bg;
  ctx.fillRect(0, 0, baseW, baseH);

  // Frame decorations
  const pad = 28;
  if (template.frame === "double-gold" || template.frame === "mandala-top") {
    ctx.strokeStyle = template.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, baseW - pad * 2, baseH - pad * 2);
    ctx.strokeStyle = template.primary;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad + 10, pad + 10, baseW - (pad + 10) * 2, baseH - (pad + 10) * 2);
  } else if (template.frame === "royal-arch") {
    ctx.strokeStyle = template.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, baseW - pad * 2, baseH - pad * 2);
    // Inner arch
    ctx.beginPath();
    ctx.moveTo(pad + 20, baseH - pad - 20);
    ctx.lineTo(pad + 20, 170);
    ctx.quadraticCurveTo(baseW / 2, 42, baseW - pad - 20, 170);
    ctx.lineTo(baseW - pad - 20, baseH - pad - 20);
    ctx.closePath();
    ctx.strokeStyle = template.primary;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (template.frame === "floral-corner") {
    ctx.strokeStyle = template.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 8, pad + 8, baseW - (pad + 8) * 2, baseH - (pad + 8) * 2);
    drawMotif(ctx, "floral", pad + 26, pad + 26, template.primary, template.accent);
    drawMotif(ctx, "floral", baseW - pad - 26, pad + 26, template.primary, template.accent);
    drawMotif(ctx, "floral", pad + 26, baseH - pad - 26, template.primary, template.accent);
    drawMotif(ctx, "floral", baseW - pad - 26, baseH - pad - 26, template.primary, template.accent);
  } else if (template.frame === "nepali-dhaka") {
    // Palpali Dhaka geometric diamond border
    ctx.strokeStyle = template.primary;
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, baseW - pad * 2, baseH - pad * 2);
    ctx.strokeStyle = template.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 16, pad + 16, baseW - (pad + 16) * 2, baseH - (pad + 16) * 2);

    ctx.save();
    const step = 20;
    const drawDiamond = (dx: number, dy: number, fill: string) => {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 5);
      ctx.lineTo(dx + 5, dy);
      ctx.lineTo(dx, dy + 5);
      ctx.lineTo(dx - 5, dy);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    for (let x = pad + 24; x <= baseW - pad - 24; x += step) {
      drawDiamond(x, pad + 8, (x / step) % 2 === 0 ? template.primary : template.accent);
      drawDiamond(x, baseH - pad - 8, (x / step) % 2 === 0 ? template.primary : template.accent);
    }
    for (let yPos = pad + 24; yPos <= baseH - pad - 24; yPos += step) {
      drawDiamond(pad + 8, yPos, (yPos / step) % 2 === 0 ? template.primary : template.accent);
      drawDiamond(baseW - pad - 8, yPos, (yPos / step) % 2 === 0 ? template.primary : template.accent);
    }
    ctx.restore();
  } else if (template.frame === "split-luxury") {
    ctx.fillStyle = template.primary;
    ctx.fillRect(0, 0, baseW, 24);
    ctx.fillRect(0, baseH - 24, baseW, 24);
    ctx.strokeStyle = template.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 6, pad + 14, baseW - (pad + 6) * 2, baseH - (pad + 14) * 2);
  } else {
    ctx.strokeStyle = template.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 10, pad + 10, baseW - (pad + 10) * 2, baseH - (pad + 10) * 2);
  }

  const cx = baseW / 2;
  const maxTextW = baseW - 140;
  let y = orientation === "portrait" ? 115 : 85;

  // Motif
  if (motif !== "none") {
    drawMotif(ctx, motif, cx, y, template.primary, template.accent);
    y += 42;
  }

  // Header
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = template.primary;
  ctx.font = "bold 21px Georgia, 'Noto Sans Devanagari', serif";
  for (const line of wrapLines(ctx, headerText || lang.header, maxTextW)) {
    ctx.fillText(line, cx, y);
    y += 28;
  }
  y += 8;

  // Hosts
  ctx.fillStyle = template.muted;
  ctx.font = "600 15px system-ui, 'Noto Sans Devanagari', sans-serif";
  for (const line of wrapLines(ctx, hostsText || lang.togetherWith, maxTextW)) {
    ctx.fillText(line, cx, y);
    y += 22;
  }
  y += 10;

  // Couple Photo (if uploaded)
  if (couplePhoto) {
    const pSize = orientation === "portrait" ? 136 : 112;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, y + pSize / 2, pSize / 2 + 4, 0, Math.PI * 2);
    ctx.strokeStyle = template.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, y + pSize / 2, pSize / 2, 0, Math.PI * 2);
    ctx.clip();
    const ratio = Math.max(pSize / couplePhoto.width, pSize / couplePhoto.height);
    const dw = couplePhoto.width * ratio;
    const dh = couplePhoto.height * ratio;
    ctx.drawImage(
      couplePhoto,
      cx - dw / 2,
      y + pSize / 2 - dh / 2,
      dw,
      dh
    );
    ctx.restore();
    y += pSize + 24;
  } else {
    y += 12;
  }

  // Invite line
  ctx.fillStyle = template.text;
  ctx.font = "italic 17px Georgia, 'Noto Sans Devanagari', serif";
  for (const line of wrapLines(ctx, inviteLine || lang.cordiallyInvite, maxTextW)) {
    ctx.fillText(line, cx, y);
    y += 24;
  }
  y += 18;

  // Couple Names
  ctx.fillStyle = template.primary;
  ctx.font = `bold ${orientation === "portrait" ? 52 : 46}px Georgia, 'Noto Sans Devanagari', serif`;
  if (orientation === "portrait") {
    ctx.fillText(brideName || lang.defaultBride, cx, y, maxTextW);
    y += 60;
    ctx.fillStyle = template.accent;
    ctx.font = "italic 28px Georgia, 'Noto Sans Devanagari', serif";
    ctx.fillText(lang.andWord, cx, y, maxTextW);
    y += 40;
    ctx.fillStyle = template.primary;
    ctx.font = "bold 52px Georgia, 'Noto Sans Devanagari', serif";
    ctx.fillText(groomName || lang.defaultGroom, cx, y, maxTextW);
    y += 70;
  } else {
    ctx.fillText(
      `${brideName || lang.defaultBride}  ${lang.andWord}  ${groomName || lang.defaultGroom}`,
      cx,
      y,
      maxTextW
    );
    y += 66;
  }

  // Decorative divider
  ctx.strokeStyle = template.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 140, y);
  ctx.lineTo(cx + 140, y);
  ctx.stroke();
  y += 26;

  // Date & Time
  ctx.fillStyle = template.muted;
  ctx.font = "bold 13px system-ui, 'Noto Sans Devanagari', sans-serif";
  ctx.fillText(`${lang.dateLabel}  •  ${lang.timeLabel}`, cx, y, maxTextW);
  y += 22;

  ctx.fillStyle = template.text;
  ctx.font = "bold 20px Georgia, 'Noto Sans Devanagari', serif";
  const combinedDateTime = `${dateText}   |   ${timeText}`;
  if (ctx.measureText(combinedDateTime).width <= maxTextW) {
    ctx.fillText(combinedDateTime, cx, y);
    y += 38;
  } else {
    for (const line of wrapLines(ctx, dateText, maxTextW)) {
      ctx.fillText(line, cx, y);
      y += 26;
    }
    for (const line of wrapLines(ctx, timeText, maxTextW)) {
      ctx.fillText(line, cx, y);
      y += 26;
    }
    y += 12;
  }

  // Venue
  ctx.fillStyle = template.muted;
  ctx.font = "bold 13px system-ui, 'Noto Sans Devanagari', sans-serif";
  ctx.fillText(lang.venueLabel, cx, y, maxTextW);
  y += 22;

  ctx.fillStyle = template.text;
  ctx.font = "600 18px system-ui, 'Noto Sans Devanagari', sans-serif";
  for (const line of wrapLines(ctx, venueText, maxTextW)) {
    ctx.fillText(line, cx, y);
    y += 25;
  }
  y += 16;

  // RSVP & Blessing at bottom
  let ry = Math.max(y, baseH - 114);
  ctx.fillStyle = template.muted;
  ctx.font = "600 14px system-ui, 'Noto Sans Devanagari', sans-serif";
  for (const line of wrapLines(ctx, `${lang.rsvpLabel}: ${rsvpText}`, maxTextW)) {
    ctx.fillText(line, cx, ry);
    ry += 20;
  }
  ry += 4;

  ctx.fillStyle = template.primary;
  ctx.font = "italic 15px Georgia, 'Noto Sans Devanagari', serif";
  for (const line of wrapLines(ctx, blessingText || lang.blessing, maxTextW)) {
    ctx.fillText(line, cx, ry);
    ry += 20;
  }

  ctx.restore();
}

function WeddingMiniPreview({ tpl }: { tpl: WeddingTemplate }) {
  return (
    <div
      className="relative w-[110px] h-[154px] mx-auto rounded-lg border border-black/15 shadow-xs overflow-hidden flex flex-col items-center justify-center p-2.5 text-center select-none"
      style={{ backgroundColor: tpl.bg, color: tpl.text }}
    >
      <div
        className="w-full h-full rounded-md border-2 flex flex-col items-center justify-center px-2 gap-1.5"
        style={{ borderColor: tpl.accent }}
      >
        <div className="w-4 h-4 rounded-full opacity-80" style={{ backgroundColor: tpl.primary }} />
        <div className="h-1.5 w-14 rounded-full opacity-75" style={{ backgroundColor: tpl.primary }} />
        <div className="h-2.5 w-16 rounded-full" style={{ backgroundColor: tpl.text }} />
        <div className="h-1 w-5 rounded-full" style={{ backgroundColor: tpl.accent }} />
        <div className="h-2.5 w-16 rounded-full" style={{ backgroundColor: tpl.text }} />
        <div className="mt-1 h-1 w-12 rounded-full opacity-35" style={{ backgroundColor: tpl.text }} />
      </div>
    </div>
  );
}

export default function MarriageCardGeneratorTool({ onProcessing, onError }: ToolUIProps) {
  const [langCode, setLangCode] = useState<string>("en");
  const [templateId, setTemplateId] = useState<string>(WEDDING_TEMPLATES[0].id);
  const [templateFilter, setTemplateFilter] = useState<string>("All");
  const [templateSearch, setTemplateSearch] = useState<string>("");
  const [templateModalOpen, setTemplateModalOpen] = useState<boolean>(false);

  const [orientation, setOrientation] = useState<CardOrientation>("portrait");
  const [quality, setQuality] = useState<QualityScale>(2);
  const [imageFormat, setImageFormat] = useState<ExportImageFormat>("png");
  const [motif, setMotif] = useState<MotifKind>("ganesh");

  const activeLang = useMemo(
    () => LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0],
    [langCode]
  );
  const activeTemplate = useMemo(
    () => WEDDING_TEMPLATES.find((t) => t.id === templateId) || WEDDING_TEMPLATES[0],
    [templateId]
  );

  const [headerText, setHeaderText] = useState(activeLang.header);
  const [hostsText, setHostsText] = useState(activeLang.togetherWith);
  const [inviteLine, setInviteLine] = useState(activeLang.cordiallyInvite);
  const [brideName, setBrideName] = useState(activeLang.defaultBride);
  const [groomName, setGroomName] = useState(activeLang.defaultGroom);
  const [dateText, setDateText] = useState("Sunday, 14 December 2026");
  const [timeText, setTimeText] = useState("6:30 PM Onwards");
  const [venueText, setVenueText] = useState("The Royal Heritage Palace, Garden Lawn");
  const [rsvpText, setRsvpText] = useState("+1 (555) 234-8910");
  const [blessingText, setBlessingText] = useState(activeLang.blessing);

  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [couplePhoto, setCouplePhoto] = useState<HTMLImageElement | null>(null);
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  const handleLanguageChange = (nextCode: string) => {
    const next = LANGUAGES.find((l) => l.code === nextCode) || LANGUAGES[0];
    setLangCode(nextCode);
    setHeaderText(next.header);
    setHostsText(next.togetherWith);
    setInviteLine(next.cordiallyInvite);
    setBrideName(next.defaultBride);
    setGroomName(next.defaultGroom);
    setBlessingText(next.blessing);
  };

  useEffect(() => {
    if (!photoSrc) {
      setCouplePhoto(null);
      return;
    }
    loadImage(photoSrc).then(setCouplePhoto).catch(() => setCouplePhoto(null));
  }, [photoSrc]);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    void renderWeddingCard(canvas, {
      template: activeTemplate,
      orientation,
      scale: 1,
      lang: activeLang,
      motif,
      headerText,
      hostsText,
      inviteLine,
      brideName,
      groomName,
      dateText,
      timeText,
      venueText,
      rsvpText,
      blessingText,
      couplePhoto,
    });
  }, [
    activeTemplate,
    orientation,
    activeLang,
    motif,
    headerText,
    hostsText,
    inviteLine,
    brideName,
    groomName,
    dateText,
    timeText,
    venueText,
    rsvpText,
    blessingText,
    couplePhoto,
  ]);

  const templateCategories = useMemo(
    () => ["All", ...Array.from(new Set(WEDDING_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    return WEDDING_TEMPLATES.filter((t) => {
      if (templateFilter !== "All" && t.category !== templateFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [templateFilter, templateSearch]);

  const handleExportImage = useCallback(async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const offscreen = document.createElement("canvas");
      await renderWeddingCard(offscreen, {
        template: activeTemplate,
        orientation,
        scale: quality,
        lang: activeLang,
        motif,
        headerText,
        hostsText,
        inviteLine,
        brideName,
        groomName,
        dateText,
        timeText,
        venueText,
        rsvpText,
        blessingText,
        couplePhoto,
      });
      const mime =
        imageFormat === "png" ? "image/png" : imageFormat === "jpeg" ? "image/jpeg" : "image/webp";
      const blob = await new Promise<Blob>((resolve, reject) => {
        offscreen.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Export failed"))),
          mime,
          0.96
        );
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wedding-card-${quality}x.${imageFormat === "jpeg" ? "jpg" : imageFormat}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export image");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  }, [
    activeTemplate,
    orientation,
    quality,
    activeLang,
    motif,
    headerText,
    hostsText,
    inviteLine,
    brideName,
    groomName,
    dateText,
    timeText,
    venueText,
    rsvpText,
    blessingText,
    couplePhoto,
    imageFormat,
    onProcessing,
    onError,
  ]);

  const handleExportPdf = useCallback(async () => {
    setExporting(true);
    onProcessing?.(true);
    try {
      const { jsPDF } = await import("jspdf");
      const offscreen = document.createElement("canvas");
      await renderWeddingCard(offscreen, {
        template: activeTemplate,
        orientation,
        scale: quality,
        lang: activeLang,
        motif,
        headerText,
        hostsText,
        inviteLine,
        brideName,
        groomName,
        dateText,
        timeText,
        venueText,
        rsvpText,
        blessingText,
        couplePhoto,
      });
      const wMm = orientation === "portrait" ? 127 : 177.8; // 5x7 in
      const hMm = orientation === "portrait" ? 177.8 : 127;
      const doc = new jsPDF({
        orientation: orientation === "portrait" ? "portrait" : "landscape",
        unit: "mm",
        format: [wMm, hMm],
      });
      doc.addImage(offscreen.toDataURL("image/png"), "PNG", 0, 0, wMm, hMm, undefined, "FAST");
      doc.save(`wedding-card-${quality}x.pdf`);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to export PDF");
    } finally {
      setExporting(false);
      onProcessing?.(false);
    }
  }, [
    activeTemplate,
    orientation,
    quality,
    activeLang,
    motif,
    headerText,
    hostsText,
    inviteLine,
    brideName,
    groomName,
    dateText,
    timeText,
    venueText,
    rsvpText,
    blessingText,
    couplePhoto,
    onProcessing,
    onError,
  ]);

  return (
    <div className="space-y-6">
      {/* Top Controls: Language (32 Languages) + Orientation + Quality */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-bg-warm border border-border-base">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="text-xs font-bold text-text-secondary">
            Language ({LANGUAGES.length}):
          </label>
          <select
            aria-label="Card language"
            value={langCode}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="h-9 rounded-lg border border-border-strong bg-bg-input px-3 text-xs font-semibold text-text-primary cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} — {l.nativeName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-bg-surface border border-border-strong p-1">
            {(["portrait", "landscape"] as const).map((ori) => (
              <button
                key={ori}
                type="button"
                onClick={() => setOrientation(ori)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  orientation === ori
                    ? "bg-text-primary text-bg-surface"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {ori}
              </button>
            ))}
          </div>

          <select
            aria-label="Export quality"
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value) as QualityScale)}
            className="h-9 rounded-lg border border-border-strong bg-bg-input px-2.5 text-xs font-semibold text-text-primary cursor-pointer"
          >
            <option value={1}>1× Standard</option>
            <option value={2}>2× High-Res (HD)</option>
            <option value={3}>3× Ultra (300+ DPI Print)</option>
          </select>
        </div>
      </div>

      {/* Template Picker Bar */}
      <div className="p-3.5 rounded-xl bg-bg-surface border border-border-base flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.bg }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.primary }} />
            <span className="w-5 h-5 rounded-sm border border-black/15" style={{ backgroundColor: activeTemplate.accent }} />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-text-tertiary font-medium">Active Template</div>
            <div className="text-sm font-bold text-text-primary truncate">
              {activeTemplate.name}{" "}
              <span className="text-xs font-semibold text-text-tertiary">({activeTemplate.category})</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTemplateModalOpen(true)}
          className="btn-primary px-4 py-2 text-xs shrink-0"
        >
          Choose Template ({WEDDING_TEMPLATES.length} Designs)
        </button>
      </div>

      {/* Portal Modal for 32+ Templates */}
      {templateModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs"
            onClick={() => setTemplateModalOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setTemplateModalOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Choose Wedding Card Template"
              className="w-full max-w-5xl max-h-[85dvh] flex flex-col rounded-2xl bg-bg-surface border-2 border-border-strong shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-6 py-3.5 border-b border-border-base bg-bg-warm flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-text-primary truncate">
                    Choose Marriage Card Template ({WEDDING_TEMPLATES.length} Designs)
                  </h3>
                  <p className="text-xs text-text-secondary truncate">
                    Click any template to apply it to your invitation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTemplateModalOpen(false)}
                  className="w-9 h-9 rounded-lg border border-border-strong bg-bg-surface hover:bg-bg-elevated flex items-center justify-center text-text-primary font-bold shrink-0 cursor-pointer"
                  aria-label="Close template modal"
                >
                  ✕
                </button>
              </div>

              <div className="px-4 sm:px-6 py-3 border-b border-border-base space-y-2.5 bg-bg-surface">
                <input
                  type="text"
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  placeholder="Search templates (e.g. Nepali, Royal, Nikah, Floral, Luxury)..."
                  className="input h-9 text-xs w-full"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {templateCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTemplateFilter(cat)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                        templateFilter === cat
                          ? "bg-text-primary text-bg-surface border-border-strong"
                          : "bg-bg-warm text-text-secondary border-border-base hover:text-text-primary"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {filteredTemplates.map((tpl) => {
                    const active = tpl.id === templateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateId(tpl.id);
                          setMotif(tpl.defaultMotif);
                          setTemplateModalOpen(false);
                        }}
                        className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          active
                            ? "border-accent bg-accent/[0.06] shadow-sm"
                            : "border-border-base bg-bg-warm/50 hover:border-border-strong hover:bg-bg-warm"
                        }`}
                      >
                        <WeddingMiniPreview tpl={tpl} />
                        <span className="mt-2.5 text-xs font-bold text-text-primary truncate w-full">
                          {tpl.name}
                        </span>
                        <span className="text-[10.5px] font-medium text-text-tertiary">
                          {tpl.category} {active ? "· Selected ✓" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Main Editor + Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 p-4 rounded-xl bg-bg-surface border border-border-base space-y-3.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Invitation Details ({activeLang.nativeName})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Bride Name</label>
              <input type="text" value={brideName} onChange={(e) => setBrideName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Groom Name</label>
              <input type="text" value={groomName} onChange={(e) => setGroomName(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Header Title</label>
              <input type="text" value={headerText} onChange={(e) => setHeaderText(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Top Symbol / Motif</label>
              <select
                value={motif}
                onChange={(e) => setMotif(e.target.value as MotifKind)}
                className="w-full h-9 rounded-lg border border-border-strong bg-bg-input px-2.5 text-sm text-text-primary cursor-pointer"
              >
                <option value="ganesh">ॐ श्री गणेशाय नमः (Ganesh)</option>
                <option value="kalash">Purna Kalash (कलश)</option>
                <option value="om">ॐ (Om)</option>
                <option value="rings">Wedding Rings</option>
                <option value="floral">Floral Crest</option>
                <option value="crescent">Crescent (Nikah)</option>
                <option value="cross">Cross</option>
                <option value="none">No Symbol</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Families / Hosts Line</label>
              <input type="text" value={hostsText} onChange={(e) => setHostsText(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Invitation Message</label>
              <input type="text" value={inviteLine} onChange={(e) => setInviteLine(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Date</label>
              <input type="text" value={dateText} onChange={(e) => setDateText(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Time</label>
              <input type="text" value={timeText} onChange={(e) => setTimeText(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Venue / Address</label>
              <input type="text" value={venueText} onChange={(e) => setVenueText(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">RSVP / Contact</label>
              <input type="text" value={rsvpText} onChange={(e) => setRsvpText(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Blessing / Footer</label>
              <input type="text" value={blessingText} onChange={(e) => setBlessingText(e.target.value)} className="input h-9 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-secondary mb-1">Couple Photo (Optional)</label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") setPhotoSrc(reader.result);
                    };
                    reader.readAsDataURL(f);
                  }}
                  className="block w-full text-xs text-text-secondary file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border-strong file:text-xs file:font-semibold file:bg-bg-elevated file:text-text-primary cursor-pointer"
                />
                {photoSrc && (
                  <button type="button" onClick={() => setPhotoSrc(null)} className="text-xs font-semibold text-danger cursor-pointer">
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Preview + Export */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-bg-warm border border-border-base flex flex-col items-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text-tertiary mb-3">
              Live Preview ({orientation === "portrait" ? "750×1050" : "1050×750"} × {quality}x)
            </span>
            <canvas
              ref={previewRef}
              className={`rounded-xl shadow-lg border border-black/10 max-w-full h-auto ${
                orientation === "portrait" ? "max-h-[460px]" : "w-full"
              }`}
            />
          </div>

          <div className="p-4 rounded-xl bg-bg-surface border border-border-base space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Download Card
              </span>
              <select
                aria-label="Image format"
                value={imageFormat}
                onChange={(e) => setImageFormat(e.target.value as ExportImageFormat)}
                className="h-8 rounded-md border border-border-strong bg-bg-input px-2 text-xs font-bold uppercase cursor-pointer"
              >
                <option value="png">PNG (Lossless)</option>
                <option value="jpeg">JPG (Photo)</option>
                <option value="webp">WebP (Modern)</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportImage}
                className="btn-primary w-full py-2.5 text-xs"
              >
                {exporting ? "Exporting..." : `Download ${imageFormat === "jpeg" ? "JPG" : imageFormat.toUpperCase()} (${quality}×)`}
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportPdf}
                className="btn-secondary w-full py-2.5 text-xs"
              >
                {exporting ? "Exporting..." : `Download PDF (${quality}×)`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
