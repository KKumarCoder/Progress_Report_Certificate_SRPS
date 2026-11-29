import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "78,78,TARUN,,8 th,MARS,rajeshkaswa424@gmail.com,9017191499,,,Male,2011-06-13,GEN,,,,2019-04-01,,63,171,Shivalik,58,46,,M.HARIYA,,RAJESH,,,,PREETI,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "79,79,RAMAN,,8 th,MARS,spmbirkumar431@gmail.com,8930021670,,,Male,2013-12-28,,,,,2019-04-01,,38,156,Shivalik,31,18,,DAGROLI,,RINKU,,,,REKHA,,,,17100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "80,80,VANSHIKA,,8 th,MARS,sheoranshagun47@gmail.com,9812331171,,,Female,2013-01-25,GEN,,,,2019-04-10,,47,152,Himalaya,40,27,,HANSAWAS KALAN,,SATISH,,,,MEENU DEVI,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "81,81,HITESH,,8 th,MARS,,9991238198,,,Male,2013-02-20,GEN,,,,2019-04-01,,45,143,Nilgiri,72,61,,SHISWALA,,SURESH,,,,SONIKA,,,,11900,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "82,82,KOMAL,,8 th,MARS,dakshvijarniya@gmail.com,9467002404,,,Female,2012-07-16,GEN,,,,2018-10-21,,43,158,Arawali,31,18,,DHANI KHUBI,,PAWAN,,,,NIDHI,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "83,83,VIDHI,,8 th,MARS,sonisheora5466@gmail.com,8053815466,,,Female,2013-07-14,GEN,,,,2019-04-01,,38,140,Himalaya,57,45,,MANDHI HARIYA,,SUKHVINDER,,,,MONIKA,,,,18300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "84,84,SIDDHARTH,,8 th,MARS,sajjansinghkadma1982@gmail.com,8708075409,,,Male,2012-11-05,GEN,,,,2019-04-01,,49,164,Himalaya,49,36,,KADMA,,SAJJAN SINGH,,,,POONAM,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "87,87,SADVIK,,8 th,MARS,nareshnareshkalirawana@gmail.com,9812826309,,,Male,2013-02-03,GEN,,,,2019-04-01,,40,146,Arawali,34,15,,DAGROLI,,NARESH,,,,MUKESH,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "90,90,MEERA BAI KATEHA,,8 th,MARS,Dayasankarji0@ail.com,7898895218,,,Female,2013-04-08,GEN,,,,2019-04-01,,38,147,Arawali,,,,BILHA (MP),,DYASANKAR KATEHA,,,,RANI KATEHA,,,,17000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "91,91,CHANCHAL,,8 th,MARS,gouravsheoran120@gmail.com,8816804750,,,Female,2013-04-11,GEN,,,,2019-04-01,,59,154,Nilgiri,82,72,,BERLA,,RAKESH,,,,URMILA,,,,14500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "96,96,HITESH,,8 th,MARS,rakeshsheoran99054@gmail.com,9813899054,,,Male,2013-08-04,GEN,,,,2019-04-01,,37,147,Arawali,84,76,,BERLA,,RAKESH KUMAR,,,,POONAM,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "97,97,PARV,,8 th,MARS,,9416564501,,,Male,2013-07-16,,,,,2019-04-01,,45,163,Arawali,58,46,,M.HARIYA,,DHARMENDER,,,,SARITA,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "98,98,PRINCE,,8 th,MARS,,8708075409,,,Male,2013-10-06,GEN,,,,2019-04-01,,45,166,Himalaya,49,36,,KADMA,,SAJJAN SINGH,,,,POONAM,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "99,99,POOJA,,8 th,MARS,,8059553252,,,Female,2013-03-28,GEN,,,,2019-04-01,,42,160,Nilgiri,16,8,,BADRAI,,RANVIR,,,,MONIKA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "100,100,DEEPIKA,,8 th,MARS,dalbirsheorano@gmail.com,8130523852,,,Female,2014-03-02,GEN,,,,2019-04-01,,36,151,Arawali,,,,KANHRA,,DALBIR SINGH,,,,ANJU,,,,177600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "102,102,NAX,,8 th,MARS,,9991612350,,,Male,2013-11-20,GEN,,,,2021-10-05,,29,145,Himalaya,,,,RUDROL,,BRHAM PARKASH,,,,MUKESH KUMARI,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "108,108,MANISH KUMAR,,8 th,MARS,sandeepthalor687@gmail.com,9350157604,,,Male,2013-02-25,GEN,,,,2019-04-01,,46,161,Himalaya,21,17,,DHANASRI,,SANDEEP,,,,RAJNESH,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "328,328,PALAK,,8 th,MARS,,9812202847,,,Female,2014-11-19,STSC,,,,2022-05-28,,38,151,Shivalik,,,,JAGRAMBASS,,RAMESH KUMAR,,,,MONU,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "356,366,KHUSHANT,,8 th,MARS,sehrawatjyoti338@gmail.com,9992479117,,,Male,2014-04-22,GEN,,,,2022-07-02,,39,147,Nilgiri,68,57,,RAMBASS,,CHANDERVESH,,,,MONIKA,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "367,367,TANVI,,8 th,MARS,Sudesh11195@gmail.com,8053838806,,,Female,2013-09-10,GEN,,,,,,51,166,Shivalik,82,72,,KANHRA,,VIJENDER SINGH,,,,SUDESH,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "3750,375A,KESHAV SHEORAN,,8 th,MARS,,9991011475,,,Male,2012-08-11,GEN,,,,2022-07-26,,54,170,Shivalik,42,29,,HUI,,SANJEET KUMAR,,,,RINKU,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "382,382,TARUN,,8 th,MARS,,8683983287,,,Male,2014-02-10,BC-A,,,,2022-08-02,,51,151,Nilgiri,,,,KADMA,,ROSHAN,,,,SUSHMA,,,,18300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "543,543,NIKHIL,,8 th,MARS,,8930516248,,,Male,2013-09-16,GEN,,,,2023-10-27,,32,146,Arawali,69,58,,RUDROL,,SANDEEP,,,,KAVITA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "667,667,KHUSHI KUMARI,,8 th,MARS,,8816998066,,,Female,2013-11-10,GEN,,,,2024-10-19,,33,144,Shivalik,54,42,,KUBJA NAGAR,,PARDEEP,,,,MONIKA,,,,11900,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "780,780,VISHESH,,8 th,MARS,,8708477539,,,Male,2014-03-08,OBC,,,,2025-07-14,,44,143,Shivalik,33,11,,BERLA,,KRISHAN KUMAR,,,,DEVIKA SONI,,,,17100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "781,781,RAJ NANDINI,,8 th,MARS,,8708477539,,,Female,2013-09-10,OBC,,,,2025-07-14,,34,141,Shivalik,33,11,,BERLA,,KRISHAN KUMAR,,,,VERSHA VERMA,,,,17100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "833,833,KHUSHI,,8 th,MARS,,9991772201,,,Female,2012-04-15,GEN,,,,2026-04-03,,39,159,Nilgiri,16,8,,BADRAI,,HANSRAJ,,,,SUSHEELA,,,,15300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "835,835,LUCKY,,8 th,MARS,,8000789184,,,Male,2013-12-14,GEN,,,,2026-04-04,,30,144,Himalaya,83,71,,DALAWAS,,AJAY KUMAR,,,,MONIKA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "842,842,SNEHA,,8 th,MARS,,9812270393,,,Female,2013-08-26,GEN,,,,2026-04-18,,36,147,Arawali,14,6,,BANDWA,,SURENDER SINGH,,,,SONIKA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "843,843,LAKSHAY,,8 th,MARS,,9910483992,,,Male,2014-04-01,GEN,,,,2026-04-18,,31,146,Himalaya,14,6,,BANDWA,,RAJ SINGH,,,,MONIKA KUMARI,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25801,25801,ISHITA,,8 th,MARS,,9992179527,,,Female,2012-11-24,,,,,,,49,168,Arawali,49,36,,KADMA,,SANDEEP,,,,SARITA,,,,18300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25802,25802,Amit,,8 th,MARS,,8053843200,,,Male,2014-09-14,GEN,,Hindu,,,2026-08-14,30,140,Himalaya,,,,MAI KALAN,,VIJENDER,,,,MEENA,,,,69600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25803,25803,DEEPIKA,,8 th,MARS,,7056927484,,,Female,2013-01-18,GEN,,,,,,37,150,Nilgiri,,,,RAMBASS,,DHARMBIR,,,,MONIKA,,,,19400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25804,25804,KANAK,,8 th,MARS,,8813003016,,,Female,2013-08-07,GEN,,,,,,32,136.99,Himalaya,51,38,,KALALI,,RAJPAL,,,,PARMILA,,,,14400,,,,,No,No,No,No,No,No,No,Non-RTE,",
];

const headerCols = [
  "Adm No", "Roll No", "First Name", "Last Name", "Class", "Section", "Email", "Mobile",
  "Aadhar Number", "PEN Number", "Gender", "DOB", "Caste", "Category", "Religion", "Blood Group",
  "Admission Date", "Measurement Date", "Weight", "Height", "House", "Route List", "Pickup Point",
  "Hostel", "Address", "Room No", "Father Name", "Father Phone", "Father Email", "Father Occupation",
  "Mother Name", "Mother Phone", "Mother Email", "Mother Occupation", "Discount Amt",
  "Bank Account No", "Bank Account Holder", "Bank IFSC", "Bank Name", "Aadhaar (Doc)",
  "Birth Cert (Doc)", "Bank Passbook (Doc)", "SSSMID (Doc)", "Marksheet (Doc)",
  "Transfer Certificate (TC)", "Other Documents", "RTE Status", "RTE App No"
];

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

async function main() {
  const parsedStudents = [];

  for (let i = 0; i < rawRows.length; i++) {
    const cols = parseCsvLine(rawRows[i]);
    const rowObj = {};
    headerCols.forEach((h, idx) => {
      rowObj[h] = cols[idx] ?? "";
    });

    const admNo = rowObj["Adm No"];
    const rollNo = rowObj["Roll No"] || admNo;
    const firstName = rowObj["First Name"];
    const lastName = rowObj["Last Name"];
    const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

    let section = (rowObj["Section"] || "").toUpperCase();
    if (section === "MARS") section = "Mars";
    else if (section === "VENUS") section = "Venus";

    let house = rowObj["House"] || "";
    if (house.toLowerCase() === "arawali") house = "Aravali";

    const dob = rowObj["DOB"] || "";
    let admissionDate = rowObj["Admission Date"] || "";
    if (admissionDate.startsWith("0026-")) {
      admissionDate = "2026-" + admissionDate.slice(5);
    }

    let category = (rowObj["Category"] || rowObj["Caste"] || "General").trim();
    if (category === "GEN") category = "General";
    else if (category === "STSC" || category === "SC") category = "SC";
    else if (category === "BC-A" || category === "BC-B" || category === "BC- B" || category === "OBC") category = "OBC";

    const address = (rowObj["Address"] || "").trim();
    let email = (rowObj["Email"] || rowObj["Father Email"] || "").toLowerCase().trim();
    email = email.replace(/@gmai\.com$/, "@gmail.com").replace(/@gamil\.com$/, "@gmail.com");

    const student = {
      admissionNo: admNo,
      rollNo,
      name: fullName,
      className: "8",
      section,
      house,
      gender: rowObj["Gender"] || "",
      category,
      motherName: rowObj["Mother Name"] || "",
      fatherName: rowObj["Father Name"] || "",
      dob,
      address,
      mobile: rowObj["Mobile"] || "",
      email,
      admissionDate,
      active: true,
    };

    const errs = validateStudent(student);
    if (student.email && !/^[^\s@]{1,100}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(student.email)) {
      errs.push("Invalid email: " + student.email);
    }
    if (errs.length > 0) {
      console.error(`Validation error on row ${i + 1} (${admNo} - ${fullName}):`, errs);
      process.exit(1);
    }
    parsedStudents.push(student);
  }

  console.log(`Validated ${parsedStudents.length} students for Class 8 Mars.`);

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not found in environment.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  let insertedCount = 0;
  let updatedCount = 0;

  for (const stu of parsedStudents) {
    const existing = await Student.findOne({ admissionNo: stu.admissionNo });
    if (existing) {
      await Student.updateOne({ admissionNo: stu.admissionNo }, { $set: stu });
      updatedCount++;
    } else {
      await Student.create(stu);
      insertedCount++;
    }
  }

  console.log(`Import finished: ${insertedCount} inserted, ${updatedCount} updated.`);

  const marsCount = await Student.countDocuments({ className: "8", section: "Mars", active: true });
  const totalClass8 = await Student.countDocuments({ className: "8", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Class 8 Mars active: ${marsCount}, Total Class 8 active: ${totalClass8}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-class8-students",
    target: "Class 8 (Mars)",
    details: `Imported ${parsedStudents.length} students into Class 8 Mars (inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Class 8 Mars Students");
  ws.columns = [
    { header: "Admission No", key: "admissionNo", width: 15 },
    { header: "Roll No", key: "rollNo", width: 12 },
    { header: "Student Name", key: "name", width: 24 },
    { header: "Class", key: "className", width: 10 },
    { header: "Section", key: "section", width: 12 },
    { header: "Gender", key: "gender", width: 12 },
    { header: "DOB", key: "dob", width: 14 },
    { header: "House", key: "house", width: 15 },
    { header: "Category", key: "category", width: 14 },
    { header: "Father Name", key: "fatherName", width: 24 },
    { header: "Mother Name", key: "motherName", width: 24 },
    { header: "Mobile", key: "mobile", width: 16 },
    { header: "Email", key: "email", width: 28 },
    { header: "Address", key: "address", width: 25 },
    { header: "Admission Date", key: "admissionDate", width: 16 },
  ];
  parsedStudents.forEach((stu) => ws.addRow(stu));

  const exportDir = path.resolve("./server/uploads");
  if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir, { recursive: true });
  await wb.xlsx.writeFile(path.join(exportDir, "Class_8_Mars_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
