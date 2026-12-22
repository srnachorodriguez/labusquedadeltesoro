// Emojis de 2020 en adelante (Emoji 13 o posterior): en móviles y tablets que no se han actualizado
// salen como un cuadrado vacío, así que no se usan. La lista sale del paquete unicode-emoji-json, sin el selector FE0F.
export const EMOJIS_NUEVOS = new Set(`
🫠 🥲 🫢 🫣 🫡 🫥 😶‍🌫 😮‍💨 🫨 🙂‍↔ 🙂‍↕ 🫩 😵‍💫 🥸 🫤 🫪 🥹 ❤‍🔥 ❤‍🩹 🩷 🩵 🩶 🫯 🫱 🫲 🫳 🫴 🫷 🫸 🤌
🫰 🫵 🫶 🫀 🫁 🫦 🧔‍♂ 🧔‍♀ 🥷 🫅 🤵‍♂ 🤵‍♀ 👰‍♂ 👰‍♀ 🫃 🫄 👩‍🍼 👨‍🍼 🧑‍🍼 🧑‍🎄 🧌 🫈 🚶‍➡ 🚶‍♀‍➡ 🚶‍♂‍➡ 🧎‍➡ 🧎‍♀‍➡ 🧎‍♂‍➡ 🧑‍🦯‍➡ 👨‍🦯‍➡
👩‍🦯‍➡ 🧑‍🦼‍➡ 👨‍🦼‍➡ 👩‍🦼‍➡ 🧑‍🦽‍➡ 👨‍🦽‍➡ 👩‍🦽‍➡ 🏃‍➡ 🏃‍♀‍➡ 🏃‍♂‍➡ 🧑‍🩰 🫂 🧑‍🧑‍🧒 🧑‍🧑‍🧒‍🧒 🧑‍🧒 🧑‍🧒‍🧒 🫆 🐈‍⬛ 🫎 🫏 🦬 🦣 🦫 🐻‍❄ 🦤 🪶 🪽 🐦‍⬛ 🪿 🐦‍🔥
🫍 🦭 🪸 🪼 🪲 🪳 🪰 🪱 🪷 🪻 🪴 🪹 🪺 🪾 🍋‍🟩 🫐 🫒 🫑 🫘 🫚 🫛 🍄‍🟫 🫜 🫓 🫔 🫕 🫖 🫗 🧋 🫙
🛘 🪨 🪵 🛖 🛝 🛻 🛼 🛞 🛟 🪄 🪅 🪩 🪆 🪡 🪢 🪭 🩴 🪮 🪖 🪊 🪗 🪘 🪇 🪈 🪉 🪫 🪙 🪎 🪃 🪚
🪛 ⛓‍💥 🪝 🪜 🪏 🩼 🩻 🛗 🪞 🪟 🪠 🪤 🪣 🫧 🪥 🪦 🪬 🪧 🪪 🪯 🛜 ⚧ 🟰 🫟 🏳‍⚧ 🇨🇶
`.trim().split(/\s+/));

const letras = new Intl.Segmenter('es', { granularity: 'grapheme' });
/** Emojis nuevos que aparecen en un texto (sin repetir) */
export const emojisNuevos = texto => [...new Set([...letras.segment(texto)].map(x => x.segment).filter(x => EMOJIS_NUEVOS.has(x.replace(/\uFE0F|\p{Emoji_Modifier}/gu, ''))))];
