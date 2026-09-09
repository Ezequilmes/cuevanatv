const normalizeSourceUrl = (raw) => {
    if (!raw) return null;
    try {
        let u = raw.trim();
        if (/^https?:\/\//i.test(u)) {
            const obj = new URL(u);
            const host = obj.hostname.toLowerCase();
            let pathname = obj.pathname.replace(/\/+$/, '');
            if (!pathname) pathname = '/';
            return `${obj.protocol}//${host}${pathname}`.toLowerCase();
        }
        return u.replace(/\/+$/, '').toLowerCase();
    } catch (e) {
        return raw.replace(/\/+$/, '').toLowerCase();
    }
};

const url1 = "https://streamtp-golden1.click/global1.php?stream=espn";
const url2 = "https://streamtp-golden1.click/global1.php?stream=espn2";

console.log("URL 1 Normalized:", normalizeSourceUrl(url1));
console.log("URL 2 Normalized:", normalizeSourceUrl(url2));
console.log("Match:", normalizeSourceUrl(url1) === normalizeSourceUrl(url2));
