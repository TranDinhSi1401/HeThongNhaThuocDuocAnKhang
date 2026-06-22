const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'json');
const destDir = path.join(__dirname, 'json_transformed');

// Create destination folder if it doesn't exist
if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir);
}

// Helper to remove Byte Order Mark (BOM) if present in the string
function stripBOM(content) {
    if (content.charCodeAt(0) === 0xFEFF) {
        return content.substring(1);
    }
    return content;
}

// Helper to check and convert simple date string (YYYY-MM-DD) to MongoDB Extended JSON Date
function toEJsonDateOnly(dateStr) {
    if (!dateStr) return null;
    // e.g. "2005-02-24" -> "2005-02-24T00:00:00Z"
    return { "$date": `${dateStr}T00:00:00Z` };
}

// Helper to check and convert datetime string (YYYY-MM-DDTHH:mm:ss) to MongoDB Extended JSON Date
function toEJsonDateTime(dateTimeStr) {
    if (!dateTimeStr) return null;
    // e.g. "2025-01-01T08:00:00" -> "2025-01-01T08:00:00Z"
    // Handle cases where Z might already be present or missing
    const suffix = dateTimeStr.endsWith('Z') ? '' : 'Z';
    return { "$date": `${dateTimeStr}${suffix}` };
}

console.log('🚀 Bắt đầu quá trình biến đổi dữ liệu (Transform)...');

// 1. BIẾN ĐỔI NHÂN VIÊN (nhanVien.json -> employees.json)
try {
    let rawData = fs.readFileSync(path.join(srcDir, 'nhanVien.json'), 'utf8');
    rawData = stripBOM(rawData);
    const employees = JSON.parse(rawData);

    const transformed = employees.map(emp => {
        const item = {
            _id: emp._id,
            lastName: emp.hoTenDem,
            firstName: emp.ten,
            phone: emp.phone,
            idCard: emp.idCard,
            gender: emp.gender,
            birthDate: toEJsonDateOnly(emp.birthDate),
            address: emp.address,
            isRetired: emp.isRetired,
            account: emp.account ? {
                passwordHash: emp.account.passwordHash,
                isAdmin: emp.account.isAdmin,
                isBatchManager: emp.account.isBatchManager,
                isLocked: emp.account.isLocked,
                email: emp.account.email,
                createdAt: toEJsonDateTime(emp.account.createdAt)
            } : undefined
        };
        return item;
    });

    fs.writeFileSync(path.join(destDir, 'employees.json'), JSON.stringify(transformed, null, 2), 'utf8');
    console.log('✅ Biến đổi thành công: nhanVien.json -> employees.json');
} catch (error) {
    console.error('❌ Lỗi khi xử lý nhanVien.json:', error.message);
}

// 2. BIẾN ĐỔI KHÁCH HÀNG (khachHang.json -> customers.json)
try {
    let rawData = fs.readFileSync(path.join(srcDir, 'khachHang.json'), 'utf8');
    rawData = stripBOM(rawData);
    const customers = JSON.parse(rawData);

    const transformed = customers.map(cust => {
        return {
            _id: cust._id,
            lastName: cust.hoTenDem,
            firstName: cust.ten,
            phone: cust.phone,
            points: cust.points,
            isDeleted: cust.isDeleted
        };
    });

    fs.writeFileSync(path.join(destDir, 'customers.json'), JSON.stringify(transformed, null, 2), 'utf8');
    console.log('✅ Biến đổi thành công: khachHang.json -> customers.json');
} catch (error) {
    console.error('❌ Lỗi khi xử lý khachHang.json:', error.message);
}

// 3. BIẾN ĐỔI SẢN PHẨM (sanPham.json -> products.json)
try {
    let rawData = fs.readFileSync(path.join(srcDir, 'sanPham.json'), 'utf8');
    rawData = stripBOM(rawData);
    const products = JSON.parse(rawData);

    const transformed = products.map(prod => {
        const item = { ...prod };
        
        // 1. Chuyển đổi mảng barcodes từ [{"maVach": "89346..."}] thành ["89346..."]
        if (Array.isArray(item.barcodes)) {
            item.barcodes = item.barcodes.map(b => b.maVach).filter(Boolean);
        } else {
            item.barcodes = [];
        }

        // 2. Chuẩn hóa ngày sản xuất và ngày hết hạn trong batches
        if (Array.isArray(item.batches)) {
            item.batches = item.batches.map(batch => {
                const b = { ...batch };
                if (b.mfgDate) b.mfgDate = toEJsonDateOnly(b.mfgDate);
                if (b.expDate) b.expDate = toEJsonDateOnly(b.expDate);
                return b;
            });
        }

        return item;
    });

    fs.writeFileSync(path.join(destDir, 'products.json'), JSON.stringify(transformed, null, 2), 'utf8');
    console.log('✅ Biến đổi thành công: sanPham.json -> products.json');
} catch (error) {
    console.error('❌ Lỗi khi xử lý sanPham.json:', error.message);
}

// 4. BIẾN ĐỔI HÓA ĐƠN (HoaDon.json -> invoices.json)
try {
    let rawData = fs.readFileSync(path.join(srcDir, 'HoaDon.json'), 'utf8');
    rawData = stripBOM(rawData);
    const invoices = JSON.parse(rawData);

    const transformed = invoices.map(inv => {
        const item = { ...inv };
        // Chuẩn hóa ngày lập hóa đơn
        if (item.createdDate) {
            item.createdDate = toEJsonDateTime(item.createdDate);
        }
        return item;
    });

    fs.writeFileSync(path.join(destDir, 'invoices.json'), JSON.stringify(transformed, null, 2), 'utf8');
    console.log('✅ Biến đổi thành công: HoaDon.json -> invoices.json');
} catch (error) {
    console.error('❌ Lỗi khi xử lý HoaDon.json:', error.message);
}

console.log('🎉 Hoàn thành! Các tệp JSON đã được chuyển đổi và lưu tại thư mục "json_transformed".');
