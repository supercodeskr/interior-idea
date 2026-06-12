const XLSX = require('xlsx');
const path = require('path');

const wb = XLSX.readFile(path.join(__dirname, 'test_files', 'Price List-2026.xlsx'));
console.log("Sheet names:", wb.SheetNames);

const sheet = wb.Sheets[wb.SheetNames[0]];
const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });

console.log("\n--- First 20 rows of Sheet 1 ---");
data.slice(0, 20).forEach((row, i) => {
  console.log(`Row ${i+1}:`, JSON.stringify(row));
});
