import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "115,115,AYASHA,,9 th,VENUS,kuldeepkumar3280@gmail.com,9812321266,,,Female,2012-11-01,GEN,,,,2018-04-01,,51,165,Nilgiri,16,8,,BADRAI,,KULDEEP KUMAR,,,,ARCHANA,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "116,116,ANJALI,,9 th,MARS,,9711884630,,,Female,2010-08-10,GEN,,,,2019-05-13,,37,150,Shivalik,69,58,,RUDROL,,MANOJ KUMAR,,,,ASHA DEVI,,,,25700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "117,117,YASHU,,9 th,MARS,,7015456517,,,Male,2011-07-14,GEN,,,,2018-05-10,,53,151,Nilgiri,34,15,,DAGROLI,,PARDEEP KUMAR,,,,ASHA,,,,17750,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "118,118,LALITA,,9 th,MARS,,9813409636,,,Female,2012-09-06,GEN,,,,2018-04-01,,45,165,Shivalik,34,15,,DAGROLI,,SURESH,,,,PARMILA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "121,121,PRIYA,,9 th,VENUS,harenderluhach8@gmail.com,8396027303,,,Female,2011-08-24,GEN,,,,2018-04-01,,45,153,,60,49,,NANDHA,,HARENDER,,,,SUNITA,,,,18800,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "126,126,LOKESH,,9 th,MARS,mahender1585@gmail.com,9991023743,,,Male,2011-11-23,,,,,2018-04-01,,38,156,Shivalik,10,20,,NIHALGARH,,MAHENDER KUMAR,,,,SHEELA DEVI,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "127,127,KHUSHI,,9 th,VENUS,ronakkumar80594@gmail.com,8059439172,,,Female,2011-06-01,STSC,,,,2018-04-01,,38,153,Arawali,,,,NANDHA,,VIKRAM,,,,REKHA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "128,128,USHA,,9 th,MARS,,9992346946,,,Female,2012-06-17,GEN,,Hindu,,2018-04-01,,41,153,Arawali,33,11,,BERLA,,JASWANT SINGH,,,,RAJBALA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "129,129,HIMANSHU,,9 th,VENUS,jagvirsingh13rr@gmail.com,9813774813,,,Male,2012-04-01,,,,,2018-04-01,,43,166,Himalaya,34,,,DAGROLI,,JAGVIR SINGH,,,,MAMTA,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "135,135,KHUSHI,,9 th,VENUS,anu30091988@gmail.com,9910420670,,,Female,2013-02-09,BC-A,,,,2021-09-25,,51,151,Shivalik,,,,BADHRA,,VIKASH,,,,ANITA,,,,20800,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "137,137,MANSU,,9 th,MARS,,9812312009,,,Female,2012-06-26,GEN,,,,2018-04-01,,36,152,Shivalik,82,72,,KANHRA,,MUKESH KUMAR,,,,VIJETA,,,,25700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "138,138,TANNU,,9 th,VENUS,surender2644@gmail.com,9643582644,,,Female,2011-12-22,GEN,,,,2019-05-13,,46,156,Nilgiri,34,15,,DAGROLI,,SURENDER,,,,KAVITA,,,,20800,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "140,140,KANIKA,,9 th,VENUS,jitendersheoran@gmail.com,9813582206,,,Female,2012-12-01,GEN,,,,2018-04-01,,51,150,Nilgiri,45,32,,JEWALI,,JITENDER,,,,KIRAN,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "142,142,SUBHAM,,9 th,MARS,,9812331071,,,Male,2011-11-23,GEN,,,,2018-04-01,,40,157,Himalaya,40,27,,HANSAWAS KALAN,,SUNIL,,,,MANJEETA,,,,18800,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "143,143,BHUMIKA,,9 th,VENUS,,7027553652,,,Female,2012-08-26,GEN,,,,2021-12-21,,55,161,Shivalik,35,22,,BERLA,,NARESH KUMAR,,,,MUKESH,,,,25700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "144,144,PULKIT,,9 th,MARS,,7027727003,,,Male,2012-09-17,GEN,,,,2018-04-01,,55,174,Arawali,84,76,,BERLA,,KULDEEP,,,,MUKESH,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "145,145,ROHIT ASSIWAL,,9 th,MARS,,9992334175,,,Male,2012-06-02,GEN,,,,2018-04-01,,68,166,Shivalik,33,11,,BERLA,,HEMANT,,,,SUMITRA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "146,146,NAVYA,,9 th,MARS,,9813912845,,,Female,2012-02-17,BC- B,,,,2018-04-01,,68,165,Arawali,58,46,,M.HARIYA,,DHARMENDER,,,,SARITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "148,148,SONI,,9 th,MARS,,8053815466,,,Female,2012-05-24,GEN,,,,2018-08-21,,41,157,Nilgiri,57,45,,M.HARIYA,,SUKHVENDER,,,,MONIKA,,,,21500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "149,149,PAYAL,,9 th,VENUS,,9817075476,,,Female,2011-05-01,STSC,,,,2018-08-21,,46,157,Nilgiri,60,49,,NANDHA,,CHIMANLAL,,,,MANJU,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "173,173,SONASKHI,,9 th,MARS,,8397863481,,,Female,2011-01-21,GEN,,,,2011-09-28,,45,158,Shivalik,33,11,,BERLA,,SUKHBIR,,,,KAVITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "357,357,SAKINA,,9 th,MARS,,9992479117,,,Female,2011-11-10,GEN,,,,2022-07-02,,54,159,Shivalik,68,57,,RAMBASS,,CHANDERVESH,,,,MONIKA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "409,409,PRIYANSHU KUMAR,,9 th,MARS,,8708385013,,,Male,2012-11-10,GEN,,,,2022-09-23,,42,156,Arawali,84,76,,BERLA,,DEVENDER SINGH,,,,ANITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "503,503,GARIMA,,9 th,MARS,,9306017074,,,Female,2013-04-06,GEN,,,,2023-07-04,,45,157,Himalaya,54,42,,KUBJA NAGAR,,SUNIL KUMAR,,,,ASMITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "528,528,DIPANSHU,,9 th,VENUS,,8814845200,,,Male,2012-11-23,GEN,,,,2023-07-31,,37,156,Himalaya,,,,SARANGPUR,,SOMBIR SINGH,,,,PRIYANKA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "590,590,PRIYANSHU,,9 th,VENUS,pnkjkr071@gmail.com,9797214811,,,Male,2011-11-23,STSC,,,,2024-04-01,,46,170,Arawali,34,15,,DAGROLI,,PANKAJ KUMAR,,,,POONAM,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "642,642,MADHU,,9 th,MARS,,8130523852,,,Female,2012-09-21,GEN,,,,2024-08-03,,36,155,Arawali,82,72,,KANHRA,,DALBIR SINGH,,,,ANJU DEVI,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "643,643,BHUMI,,9 th,VENUS,bhumii280812@gmail.com,9416891378,,,Female,2012-08-28,,,,,2026-08-01,,51,160.91,Arawali,19,13,,CHANDWAS,,SATISH KUMAR,,,,SAROJ KUMARI,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "732,732,DAVIN,,9 th,MARS,,9728296800,,,Male,2012-08-17,GEN,,,,2025-04-24,,54,170,Nilgiri,49,36,,BADRAI,,ANIL KUMAR,,,,MANJU,,,,17750,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "734,734,RIYA,,9 th,MARS,,9813245869,,,Female,2011-05-15,GEN,,,,2025-04-30,,32,150,Shivalik,84,76,,BERLA,,RAVINDER KUMAR,,,,MEHAR DEVI,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "741,741,KARTIK,,9 th,VENUS,,9350670934,,,Male,2011-10-18,GEN,,,,2025-05-09,,59,170,Himalaya,51,38,,KALALI,,SOMBIR,,,,SONIYA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "742,742,KAPIL,,9 th,VENUS,vk7186825@gmail.com,9350670934,,,Male,2011-10-18,GEN,,,,2025-05-09,,42,150.6,Himalaya,51,38,,KALALI,,SOMBIR,,,,SONIYA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "748,748,HARSH,,9 th,MARS,,9717084076,,,Male,2012-08-15,GEN,,,,2025-05-20,,48,162,Himalaya,82,72,,KANHRA,,VIKASH KUMAR,,,,SUREKHA DEVI,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "749,749,MINAKSHI,,9 th,MARS,,9306855824,,,Female,2012-02-08,GEN,,,,2025-05-20,,41,163,Himalaya,82,72,,KANHRA,,ARVIND,,,,REKHA KUMARI,,,,13700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "760,760,DIPESH,,9 th,MARS,,8816806136,,,Male,2011-01-21,GEN,,,,2025-05-22,,37,152,Nilgiri,,,,DAGROLI,,ANIL,,,,BABITA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "770,770,HARDIK,,9 th,MARS,,7404633989,,,Male,2011-12-14,GEN,,,,2025-06-02,,68,167,Arawali,,,,ADAMPUR,,ANIL,,,,MONI RANI,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "786,786,TAMANNA,,9 th,MARS,,8053843200,,,Female,2011-07-11,GEN,,,,2025-07-22,,50,163,Himalaya,56,44,,MAI KALAN,,VIJENDER KUMAR,,,,MEENA DEVI,,,,20200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "836,836,KRISH,,9 th,VENUS,Krish4701@gmail.com,8689078382,,,Male,2012-09-09,GEN,,,,0026-04-01,,48,165,Arawali,49,36,,KADMA,,MANJEET KUMAR,,,,MEENAKSHI,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "839,839,NIKHIL,,9 th,MARS,,9728272651,,,Male,2013-01-17,GEN,,,,2026-04-07,,35,159,Arawali,19,13,,CHANDWAS,,FATE SINGH,,,,POOJA,,,,23000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "851,851,AJAY KUMAR,,9 th,MARS,Sonikasagwan007@gmail.com,9050553759,,,Male,2012-02-01,GEN,,,,0026-04-22,,52,164,Arawali,65,54,,PICHOPA KHURD,,VIJAY KUMAR,,,,KRISHNA,,,,9600,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "855,855,VIVEK,,9 th,MARS,,9813571775,,,Male,2012-03-29,BC-A,,,,0026-05-01,,50,157,Arawali,33,11,,BERLA,,JAYPAL,,,,GEETA DEVI,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "878,878,NEERAJ KUMAR,,9 th,MARS,,9812061981,,,Male,2013-01-24,GEN,,,,0026-06-01,,36,154,Arawali,33,11,,BERLA,,RAJESH KUMAR,,,,SUSHILA DEVI,,,,700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "26901,26901,SAMIKSHA,,9 th,VENUS,nkdhindhwal2000@gmail.com,9053912522,,,Female,2011-11-05,GEN,,,,,,43,151,Nilgiri,16,8,,BADRAI,,SUDESH KUMAR,,,,SUMAN KUMARI,,,,20350,,,,,No,No,No,No,No,No,No,Non-RTE,",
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
      className: "9",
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

  console.log(`Validated ${parsedStudents.length} students for Class 9 (Mars & Venus).`);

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

  const marsCount = await Student.countDocuments({ className: "9", section: "Mars", active: true });
  const venusCount = await Student.countDocuments({ className: "9", section: "Venus", active: true });
  const totalClass9 = await Student.countDocuments({ className: "9", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Class 9 Mars active: ${marsCount}, Venus active: ${venusCount}, Total Class 9 active: ${totalClass9}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-class9-students",
    target: "Class 9 (Mars & Venus)",
    details: `Imported ${parsedStudents.length} students into Class 9 (Mars: ${marsCount}, Venus: ${venusCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Class 9 Students");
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
  await wb.xlsx.writeFile(path.join(exportDir, "Class_9_Mars_Venus_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
