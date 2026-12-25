// Chạy trọn kịch bản trình diễn trên Chrome thật. Cần `npm run build && npm run preview` trước.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE ?? 'http://127.0.0.1:5191/';
const OUT = '.shots/';
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
const errors = [], outside = [];
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
p.on('pageerror', (e) => errors.push(String(e)));
p.on('request', (r) => { if (!r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
let fail = 0;
const check = (n, ok, info = '') => { console.log(ok ? '✓' : '✗', n, info); if (!ok) fail++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await wait(500); };
const body = () => p.$eval('body', (e) => e.innerText);
const click = async (t, root = 'body') => {
  const ok = await p.evaluate((t, root) => { const r = [...document.querySelectorAll(root)].pop(); const el = [...r.querySelectorAll('button,a')].find((x) => !x.disabled && x.innerText.trim().includes(t)); el?.click(); return !!el; }, t, root);
  if (!ok) throw new Error('Không thấy nút: ' + t);
  await wait(350);
};
const role = async (r) => { await p.select('header select', r); await wait(400); };
const shot = (n, full = true) => p.screenshot({ path: OUT + n + '.png', fullPage: full });
const overflow = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

await p.setViewport({ width: 1366, height: 820 });
await p.goto(BASE, { waitUntil: 'networkidle0' });
await wait(500);
// 1. Bảng điều hành
check('Bảng điều hành', (await body()).includes('Công trình rủi ro nhất'));
const cards = await p.$$eval('main button[aria-pressed] .text-3xl', (x) => x.map((e) => e.innerText));
check('Bốn nhóm vật liệu', cards.length === 4, cards.join(' '));
check('Cát san lấp 2026 đáp ứng 4%', /Cát san lấp\s+2,3\s+52,89\s+4%/.test(await body()));
await shot('1-dieu-hanh');
// Số khớp với báo cáo
await go('/bao-cao');
const rep = await p.$$eval('tbody tr', (r) => r.map((x) => x.children[4].innerText));
check('Báo cáo khớp bảng điều hành', rep.join() === cards.join(), rep.join(' '));
await shot('8-bao-cao');
await click('Cảnh báo', 'main'); await shot('8b-bao-cao-canh-bao');
// 2. Bản đồ
await go('/ban-do'); await wait(2500);
check('Bản đồ có đủ ghim', (await p.$$('.maplibregl-marker')).length >= 30, String((await p.$$('.maplibregl-marker')).length));
await shot('2-ban-do', false);
await click('Cả nước'); await wait(2500); await shot('2b-ca-nuoc', false);
await click('TP.HCM', 'main'); await wait(2000);
await p.click('.maplibregl-marker[aria-label="Vành đai 3"], [aria-label="Vành đai 3"]'); await wait(900);
check('Bấm công trình thấy nguồn hàng', (await body()).includes('Lấy hàng từ'));
await shot('2c-cong-trinh', false);
// 3. Tình huống
await go('/tinh-huong');
await click('Mỏ đá Minh họa A1 dừng 30 ngày');
check('Mỏ dừng: có công trình thiếu thêm', /nhu cầu bị ảnh hưởng, thiếu thêm/.test(await body()));
await click('Tìm nguồn bù', 'main table');
await shot('6-tinh-huong');
await click('Lập phương án trình duyệt');
check('Chuyên viên không tự duyệt được', !(await p.$$eval('main button', (x) => x.map((e) => e.innerText.trim()))).includes('Duyệt'));
await role('lanh_dao');
const before = await p.evaluate(() => JSON.parse(localStorage.getItem('vlxd-demo-v1')).data.orders.length);
await click('Duyệt', 'main');
check('Lãnh đạo duyệt', before > 0 && (await body()).includes('Đã duyệt'), `${before} phương án`);
await shot('6b-duyet');
// 4. Dự báo
await go('/du-bao'); await shot('5-du-bao');
// 5. Truy xuất
await role('chuyen_vien');
await go('/truy-xuat'); await shot('7-truy-xuat');
for (const t of ['Chuyến hợp lệ', 'Giấy phép hết hạn', 'Vượt công suất cấp phép', 'Nhận nhiều hơn xuất', 'Phiếu dùng nhiều lần', 'Không rõ nguồn gốc']) {
  await go('/truy-xuat'); await click(t, 'main');
  const d = await p.$eval('dialog', (e) => e.innerText);
  check('Truy xuất: ' + t, t === 'Chuyến hợp lệ' ? d.includes('Khớp') : d.includes(t));
  if (t === 'Phiếu dùng nhiều lần') await shot('7b-phieu', false);
}
await go('/truy-xuat?ma=KHONG-CO'); check('Mã lạ bị từ chối', (await body()).includes('Không tìm thấy phiếu'));
// 6. Chủ mỏ lập phiếu, nhà thầu nhận
await go('/truy-xuat'); await role('chu_mo'); await go('/truy-xuat'); await click('Lập phiếu giao');
await p.evaluate(() => { document.querySelector('dialog select').value = 'VD3'; document.querySelector('dialog select').dispatchEvent(new Event('change', { bubbles: true })); });
await p.type('dialog input[type=number]', '30'); await p.type('dialog input:not([type=number])', '51C minh hoa'); await wait(200);
check('Quy đổi 30 tấn đá = 20 m³ rời', (await p.$eval('dialog', (e) => e.innerText)).includes('20 m³ rời'));
await click('Lập phiếu và tạo mã QR', 'dialog'); await wait(400);
check('Có phiếu mới kèm QR', (await p.$('dialog img[alt*="PG-MOI-0001"]')) !== null);
await go('/truy-xuat'); await role('nha_thau'); await go('/truy-xuat?ma=PG-MOI-0001');
await click('Xác nhận đã nhận hàng', 'dialog');
check('Nhận rồi thì không dùng lại được', (await p.$eval('dialog', (e) => e.innerText)).includes('không thể dùng lại'));
// 7. Chủ đầu tư đổi nhu cầu, số của Sở đổi theo
await go('/truy-xuat'); await role('chuyen_vien'); await go('/dieu-hanh');
const c0 = await p.$$eval('main button[aria-pressed]:has(.text-3xl)', (x) => x.map((e) => e.innerText.replace(/\n/g, ' ')));
await role('chu_dau_tu'); await go('/nhu-cau'); await shot('4-nhu-cau');
check('Chủ đầu tư không thấy dự án của người khác', !(await body()).includes('Khu đô thị ven biển'));
await click('Cao tốc TP.HCM – Mộc Bài', 'main'); await p.click('dialog [aria-label="Rút ngắn thêm một tháng"]'); await p.click('dialog [aria-label="Rút ngắn thêm một tháng"]'); await wait(200);
await shot('4b-du-an', false);
await click('Gửi Sở kiểm tra', 'dialog');
await role('chuyen_vien'); await go('/dieu-hanh');
const c1 = await p.$$eval('main button[aria-pressed]:has(.text-3xl)', (x) => x.map((e) => e.innerText.replace(/\n/g, ' ')));
check('Số của Sở thay đổi ngay', c0[2] !== c1[2], `${c0[2]} → ${c1[2]}`);
check('Sở thấy việc chờ kiểm tra', (await body()).includes('chờ kiểm tra'));
// 8. Nguồn cung
await go('/nguon-cung'); await shot('3-nguon-cung'); await click('Mỏ đá Minh họa A1', 'main'); await shot('3b-nguon', false);
// 9. Cài đặt
await go('/cai-dat');
await click('Đặt ngưỡng cảnh báo đỏ là 75 phần trăm'); check('Lệnh tiếng Việt', (await body()).includes('Đã đặt ngưỡng cảnh báo đỏ là 75 phần trăm.'));
await click('English'); await click('Switch to dark theme'); check('Lệnh tiếng Anh', (await p.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
await shot('9-cai-dat-toi'); await go('/dieu-hanh'); await shot('1b-dieu-hanh-toi'); await go('/ban-do'); await wait(2500); await shot('2d-ban-do-toi', false);
// Tải lại vẫn giữ, khôi phục thì về ban đầu
await p.reload({ waitUntil: 'networkidle0' }); check('Tải lại vẫn giữ thay đổi', (await p.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
await go('/cai-dat'); await click('Khôi phục dữ liệu ban đầu'); await click('Xóa thay đổi và khôi phục');
await go('/dieu-hanh');
check('Khôi phục về số ban đầu', (await p.$$eval('main button[aria-pressed] .text-3xl', (x) => x.map((e) => e.innerText))).join() === cards.join());
// Điện thoại
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
for (const [i, h] of ['dieu-hanh', 'ban-do', 'nguon-cung', 'nhu-cau', 'du-bao', 'tinh-huong', 'truy-xuat', 'bao-cao', 'cai-dat'].entries()) {
  await go('/' + h); if (h === 'ban-do') await wait(2000);
  check('Điện thoại không tràn ngang: ' + h, (await overflow()) <= 0, String(await overflow()));
  await shot(`m${i + 1}-${h}`, false);
}
check('Không có lỗi trên trình duyệt', errors.length === 0, errors.slice(0, 5).join(' | '));
check('Không gọi ra bên ngoài', outside.length === 0, outside.slice(0, 5).join(' '));
await b.close();
console.log(fail ? `${fail} mục chưa đạt` : 'Tất cả đều đạt');
process.exit(fail ? 1 : 0);
