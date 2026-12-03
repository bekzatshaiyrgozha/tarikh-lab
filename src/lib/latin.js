// English-friendly romanization of Kazakh names (Abai Kunanbaiuly, Shokan Ualikhanov),
// used for names in the English interface and for search by a Latin name.
const LAT = { а: "a", ә: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "i", к: "k", қ: "k", л: "l", м: "m", н: "n", ң: "ng", о: "o", ө: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "u", ф: "f", х: "kh", һ: "h", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", і: "i", ь: "", э: "e", ю: "yu", я: "ya" };

export const latin = (s) => String(s ?? "").replace(/[Ѐ-ӿ]/g, (ch) => { const low = ch.toLowerCase(), r = LAT[low] ?? ch; return ch === low ? r : r.charAt(0).toUpperCase() + r.slice(1); });

// A rough form for matching: "Shokan", "Шокан" and "Шоқан" all become "shokan"; "Zhambyl" = "Jambyl" = "Жамбыл".
export const loose = (s) => latin(String(s ?? "").toLowerCase()).replace(/q/g, "k").replace(/zh/g, "j").replace(/j/g, "zh").replace(/kh/g, "h").replace(/y/g, "i");
